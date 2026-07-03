/**
 * Server-side only — builds and sends all admin-signed Solana transactions.
 * The admin keypair is the bridge between Paystack (fiat) and Solana (USDC).
 */
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
} from '@solana/web3.js';
import {
  getAssociatedTokenAddressSync,
  createAssociatedTokenAccountInstruction,
  getAccount,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import { createHash } from 'crypto';
import {
  getSolanaConnection,
  PROGRAM_ID,
  USDC_MINT,
  ORDER_SEED,
  VAULT_SEED,
  codeToBytes,
  deriveOrderPda,
  deriveVaultPda,
} from './connection';

// ─── Admin keypair ────────────────────────────────────────────────────────────

export function getAdminKeypair(): Keypair {
  const raw = process.env.ADMIN_KEYPAIR;
  if (!raw) throw new Error('ADMIN_KEYPAIR env var is not set.');
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(raw)));
}

// ─── Instruction discriminators ───────────────────────────────────────────────
// Anchor discriminator = first 8 bytes of SHA-256("global:<instruction_name>")

function disc(name: string): Buffer {
  return createHash('sha256')
    .update(`global:${name}`)
    .digest()
    .slice(0, 8);
}

// ─── initialize_order ─────────────────────────────────────────────────────────

export async function sendInitializeOrder(
  sellerPubkey: PublicKey,
  orderCode: string,
  amountUsdc: bigint   // in USDC units (6 decimal places)
): Promise<string> {
  const connection = getSolanaConnection();
  const admin      = getAdminKeypair();
  const codeBytes  = codeToBytes(orderCode);
  const orderPda   = deriveOrderPda(orderCode);
  const vaultPda   = deriveVaultPda(orderCode);

  // Instruction data: discriminator (8) + order_code [u8;32] + amount_usdc u64 (LE)
  const data = Buffer.alloc(8 + 32 + 8);
  disc('initialize_order').copy(data, 0);
  Buffer.from(codeBytes).copy(data, 8);
  const view = new DataView(data.buffer);
  view.setBigUint64(40, amountUsdc, true); // little-endian

  const ix = new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: admin.publicKey,        isSigner: true,  isWritable: true  },
      { pubkey: sellerPubkey,           isSigner: false, isWritable: false },
      { pubkey: orderPda,               isSigner: false, isWritable: true  },
      { pubkey: USDC_MINT,              isSigner: false, isWritable: false },
      { pubkey: vaultPda,               isSigner: false, isWritable: true  },
      { pubkey: TOKEN_PROGRAM_ID,       isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId,isSigner: false, isWritable: false },
      { pubkey: new PublicKey('SysvarRent111111111111111111111111111111111'), isSigner: false, isWritable: false },
    ],
    data,
  });

  const tx  = new Transaction().add(ix);
  return sendAndConfirmTransaction(connection, tx, [admin], { commitment: 'confirmed' });
}

// ─── deposit ─────────────────────────────────────────────────────────────────

export async function sendDeposit(orderCode: string): Promise<string> {
  const connection  = getSolanaConnection();
  const admin       = getAdminKeypair();
  const orderPda    = deriveOrderPda(orderCode);
  const vaultPda    = deriveVaultPda(orderCode);
  const adminUsdc   = getAssociatedTokenAddressSync(USDC_MINT, admin.publicKey);

  const ix = new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: admin.publicKey,               isSigner: true,  isWritable: true  },
      { pubkey: orderPda,                      isSigner: false, isWritable: true  },
      { pubkey: adminUsdc,                     isSigner: false, isWritable: true  },
      { pubkey: vaultPda,                      isSigner: false, isWritable: true  },
      { pubkey: USDC_MINT,                     isSigner: false, isWritable: false },
      { pubkey: TOKEN_PROGRAM_ID,              isSigner: false, isWritable: false },
      { pubkey: ASSOCIATED_TOKEN_PROGRAM_ID,   isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId,       isSigner: false, isWritable: false },
    ],
    data: disc('deposit'),
  });

  const tx = new Transaction().add(ix);
  return sendAndConfirmTransaction(connection, tx, [admin], { commitment: 'confirmed' });
}

// ─── release ─────────────────────────────────────────────────────────────────

export async function sendRelease(
  orderCode: string,
  sellerPubkey: PublicKey
): Promise<string> {
  const connection = getSolanaConnection();
  const admin      = getAdminKeypair();
  const orderPda   = deriveOrderPda(orderCode);
  const vaultPda   = deriveVaultPda(orderCode);

  // Ensure the seller's USDC ATA exists; create it if not
  const sellerUsdc = getAssociatedTokenAddressSync(USDC_MINT, sellerPubkey);
  const tx = new Transaction();

  try {
    await getAccount(connection, sellerUsdc);
  } catch {
    // ATA doesn't exist — create it first (admin pays rent)
    tx.add(
      createAssociatedTokenAccountInstruction(
        admin.publicKey,
        sellerUsdc,
        sellerPubkey,
        USDC_MINT
      )
    );
  }

  tx.add(
    new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: admin.publicKey,        isSigner: true,  isWritable: true  },
        { pubkey: orderPda,               isSigner: false, isWritable: true  },
        { pubkey: vaultPda,               isSigner: false, isWritable: true  },
        { pubkey: sellerUsdc,             isSigner: false, isWritable: true  },
        { pubkey: USDC_MINT,              isSigner: false, isWritable: false },
        { pubkey: TOKEN_PROGRAM_ID,       isSigner: false, isWritable: false },
        { pubkey: SystemProgram.programId,isSigner: false, isWritable: false },
      ],
      data: disc('release'),
    })
  );

  return sendAndConfirmTransaction(connection, tx, [admin], { commitment: 'confirmed' });
}

// ─── refund ──────────────────────────────────────────────────────────────────

export async function sendRefund(orderCode: string): Promise<string> {
  const connection = getSolanaConnection();
  const admin      = getAdminKeypair();
  const orderPda   = deriveOrderPda(orderCode);
  const vaultPda   = deriveVaultPda(orderCode);
  const adminUsdc  = getAssociatedTokenAddressSync(USDC_MINT, admin.publicKey);

  const ix = new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: admin.publicKey,        isSigner: true,  isWritable: true  },
      { pubkey: orderPda,               isSigner: false, isWritable: true  },
      { pubkey: vaultPda,               isSigner: false, isWritable: true  },
      { pubkey: adminUsdc,              isSigner: false, isWritable: true  },
      { pubkey: USDC_MINT,              isSigner: false, isWritable: false },
      { pubkey: TOKEN_PROGRAM_ID,       isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId,isSigner: false, isWritable: false },
    ],
    data: disc('refund'),
  });

  const tx = new Transaction().add(ix);
  return sendAndConfirmTransaction(connection, tx, [admin], { commitment: 'confirmed' });
}
