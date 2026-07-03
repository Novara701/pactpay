import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { PactpayEscrow } from "../target/types/pactpay_escrow";
import { PublicKey, SystemProgram, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { assert } from "chai";

const ORDER_SEED = Buffer.from("order");

function codeToBytes(code: string): Buffer {
  const buf = Buffer.alloc(32, 0);
  Buffer.from(code, "utf8").copy(buf);
  return buf;
}

function deriveOrderPda(
  programId: PublicKey,
  codeBytes: Buffer
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync([ORDER_SEED, codeBytes], programId);
}

describe("pactpay_escrow", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.PactpayEscrow as Program<PactpayEscrow>;

  const seller = anchor.web3.Keypair.generate();
  const buyer = anchor.web3.Keypair.generate();
  const admin = (provider.wallet as anchor.Wallet).payer;

  // Airdrop SOL to buyer and seller before tests start
  before(async () => {
    await provider.connection.confirmTransaction(
      await provider.connection.requestAirdrop(seller.publicKey, 2 * LAMPORTS_PER_SOL)
    );
    await provider.connection.confirmTransaction(
      await provider.connection.requestAirdrop(buyer.publicKey, 2 * LAMPORTS_PER_SOL)
    );
  });

  // ─── Happy path ─────────────────────────────────────────────────────────────

  it("initialises an escrow order", async () => {
    const code = "TestCode01";
    const codeBytes = codeToBytes(code);
    const [orderPda] = deriveOrderPda(program.programId, codeBytes);
    const amountLamports = new anchor.BN(0.1 * LAMPORTS_PER_SOL);

    await program.methods
      .initializeOrder([...codeBytes], amountLamports)
      .accounts({
        seller: seller.publicKey,
        buyer: buyer.publicKey,
        order: orderPda,
        systemProgram: SystemProgram.programId,
      })
      .signers([seller])
      .rpc();

    const order = await program.account.escrowOrder.fetch(orderPda);
    assert.equal(order.state.awaitingDeposit !== undefined, true, "State should be AwaitingDeposit");
    assert.equal(order.amount.toString(), amountLamports.toString());
    assert.equal(order.seller.toBase58(), seller.publicKey.toBase58());
    assert.equal(order.buyer.toBase58(), buyer.publicKey.toBase58());
  });

  it("buyer deposits and funds are locked", async () => {
    const code = "TestCode01";
    const codeBytes = codeToBytes(code);
    const [orderPda] = deriveOrderPda(program.programId, codeBytes);

    const buyerBalanceBefore = await provider.connection.getBalance(buyer.publicKey);

    await program.methods
      .deposit()
      .accounts({
        buyer: buyer.publicKey,
        order: orderPda,
        systemProgram: SystemProgram.programId,
      })
      .signers([buyer])
      .rpc();

    const order = await program.account.escrowOrder.fetch(orderPda);
    assert.equal(order.state.fundsLocked !== undefined, true, "State should be FundsLocked");

    const pdaBalance = await provider.connection.getBalance(orderPda);
    // PDA lamports should include the deposited amount (plus some for rent)
    assert.isAbove(pdaBalance, Number(order.amount));

    const buyerBalanceAfter = await provider.connection.getBalance(buyer.publicKey);
    // Buyer's balance should be less than before (deducted amount + tx fee)
    assert.isBelow(buyerBalanceAfter, buyerBalanceBefore);
  });

  it("admin releases funds to seller", async () => {
    const code = "TestCode01";
    const codeBytes = codeToBytes(code);
    const [orderPda] = deriveOrderPda(program.programId, codeBytes);

    const sellerBalanceBefore = await provider.connection.getBalance(seller.publicKey);

    await program.methods
      .release()
      .accounts({
        admin: admin.publicKey,
        order: orderPda,
        recipient: seller.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([admin])
      .rpc();

    const order = await program.account.escrowOrder.fetch(orderPda);
    assert.equal(order.state.released !== undefined, true, "State should be Released");

    const sellerBalanceAfter = await provider.connection.getBalance(seller.publicKey);
    assert.isAbove(sellerBalanceAfter, sellerBalanceBefore, "Seller should have received funds");
  });

  // ─── Refund / dispute path ───────────────────────────────────────────────────

  it("admin refunds buyer in a dispute", async () => {
    const code = "TestCode02";
    const codeBytes = codeToBytes(code);
    const [orderPda] = deriveOrderPda(program.programId, codeBytes);
    const amountLamports = new anchor.BN(0.05 * LAMPORTS_PER_SOL);

    // Initialise
    await program.methods
      .initializeOrder([...codeBytes], amountLamports)
      .accounts({
        seller: seller.publicKey,
        buyer: buyer.publicKey,
        order: orderPda,
        systemProgram: SystemProgram.programId,
      })
      .signers([seller])
      .rpc();

    // Deposit
    await program.methods
      .deposit()
      .accounts({
        buyer: buyer.publicKey,
        order: orderPda,
        systemProgram: SystemProgram.programId,
      })
      .signers([buyer])
      .rpc();

    const buyerBalanceBefore = await provider.connection.getBalance(buyer.publicKey);

    // Refund
    await program.methods
      .refund()
      .accounts({
        admin: admin.publicKey,
        order: orderPda,
        recipient: buyer.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([admin])
      .rpc();

    const order = await program.account.escrowOrder.fetch(orderPda);
    assert.equal(order.state.refunded !== undefined, true, "State should be Refunded");

    const buyerBalanceAfter = await provider.connection.getBalance(buyer.publicKey);
    assert.isAbove(buyerBalanceAfter, buyerBalanceBefore, "Buyer should have received refund");
  });

  // ─── Guard checks ────────────────────────────────────────────────────────────

  it("rejects a second deposit on a resolved order", async () => {
    const code = "TestCode02"; // already Refunded above
    const codeBytes = codeToBytes(code);
    const [orderPda] = deriveOrderPda(program.programId, codeBytes);

    try {
      await program.methods
        .deposit()
        .accounts({
          buyer: buyer.publicKey,
          order: orderPda,
          systemProgram: SystemProgram.programId,
        })
        .signers([buyer])
        .rpc();
      assert.fail("Should have thrown InvalidState");
    } catch (e: any) {
      assert.include(e.message, "InvalidState");
    }
  });
});
