/**
 * Client-side only — safe to import in browser components.
 * Builds the `deposit` transaction that the buyer's Phantom/Solflare wallet
 * needs to sign. The transaction is built here, handed to the wallet adapter
 * for signing, then submitted to the cluster.
 */
import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { PROGRAM_ID, ORDER_SEED, codeToBytes, deriveOrderPda } from "./connection";

function discriminator(name: string): Buffer {
  // We can't use Node's `crypto` in the browser, so we inline the
  // SHA-256 discriminator bytes for the two instructions we need client-side.
  // These are pre-computed: first 8 bytes of sha256("global:<name>").
  // Run `node -e "const c=require('crypto');console.log([...c.createHash('sha256').update('global:deposit').digest().slice(0,8)])"` to verify.
  const TABLE: Record<string, number[]> = {
    deposit: [242, 35, 198, 137, 82, 225, 242, 182],
  };
  if (!TABLE[name]) throw new Error(`Unknown instruction: ${name}`);
  return Buffer.from(TABLE[name]);
}

/**
 * Build the `deposit` instruction for the buyer.
 * The buyer signs this in their wallet (Phantom / Solflare).
 */
export function buildDepositIx(
  buyerPubkey: PublicKey,
  orderCode: string
): TransactionInstruction {
  const orderPda = deriveOrderPda(orderCode);
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: buyerPubkey, isSigner: true, isWritable: true },
      { pubkey: orderPda, isSigner: false, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data: discriminator("deposit"),
  });
}

/**
 * Build a complete, ready-to-sign deposit Transaction.
 * Pass this to `wallet.signAndSendTransaction()` or equivalent.
 */
export async function buildDepositTx(
  connection: Connection,
  buyerPubkey: PublicKey,
  orderCode: string
): Promise<Transaction> {
  const ix = buildDepositIx(buyerPubkey, orderCode);
  const tx = new Transaction().add(ix);
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  tx.recentBlockhash = blockhash;
  tx.lastValidBlockHeight = lastValidBlockHeight;
  tx.feePayer = buyerPubkey;
  return tx;
}
