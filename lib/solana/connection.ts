import { Connection, PublicKey } from '@solana/web3.js';

export const PROGRAM_ID = new PublicKey(
  process.env.NEXT_PUBLIC_PROGRAM_ID ||
    'Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS'
);

export const SOLANA_RPC =
  process.env.NEXT_PUBLIC_SOLANA_RPC || 'https://api.devnet.solana.com';

// USDC mint addresses
// Devnet:  4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU
// Mainnet: EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v
export const USDC_MINT = new PublicKey(
  process.env.USDC_MINT_ADDRESS ||
    '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU' // devnet default
);

export const ORDER_SEED  = Buffer.from('order');
export const VAULT_SEED  = Buffer.from('vault');

let _connection: Connection | null = null;
export function getSolanaConnection(): Connection {
  if (!_connection) _connection = new Connection(SOLANA_RPC, 'confirmed');
  return _connection;
}

/** Convert an order code string to a fixed 32-byte array. */
export function codeToBytes(code: string): Uint8Array {
  const buf = Buffer.alloc(32, 0);
  Buffer.from(code, 'utf8').copy(buf);
  return buf;
}

/** Derive the order PDA for a given order code. */
export function deriveOrderPda(code: string): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [ORDER_SEED, codeToBytes(code)],
    PROGRAM_ID
  );
  return pda;
}

/** Derive the vault token account PDA for a given order code. */
export function deriveVaultPda(code: string): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [VAULT_SEED, codeToBytes(code)],
    PROGRAM_ID
  );
  return pda;
}
