# PactPay — Full Setup Guide

Work through these five sections in order. Do not skip ahead.

---

## 1. Register Paystack (do this first — can take a day to approve)

1. Go to paystack.com and sign up with your Nigerian business details.
2. While waiting for approval, go to **Settings → API Keys & Webhooks**.
3. Copy your **Test Secret Key** (starts with `sk_test_`) and **Test Public Key** (starts with `pk_test_`).
   Test keys work immediately — you don't need approval to test.
4. Under **Webhooks**, add: `https://YOUR_VERCEL_URL/api/webhook/paystack`
   (You'll get the Vercel URL in step 5. Come back and add it after deployment.)

---

## 2. Get a free Postgres database

1. Go to neon.tech, sign up, create a project called `pactpay`.
2. Copy the **connection string** — it starts with `postgresql://`.

---

## 3. Install Solana tools

Run these commands in your terminal:

```bash
# Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/v1.18.4/install)"

# Anchor CLI
npm install -g @coral-xyz/anchor-cli@0.29.0

# Verify
solana --version
anchor --version
```

---

## 4. Create your admin wallet and get devnet USDC

This wallet signs every on-chain transaction on behalf of PactPay.

```bash
# Create the admin wallet
solana-keygen new --outfile ~/.config/solana/pactpay-admin.json
# Press Enter twice when asked for a passphrase

# Use this wallet and switch to devnet
solana config set --keypair ~/.config/solana/pactpay-admin.json
solana config set --url devnet

# Get free devnet SOL (to pay for transaction fees)
solana airdrop 2
solana balance  # should show 2 SOL

# Print the keypair — you need this for ADMIN_KEYPAIR env var
cat ~/.config/solana/pactpay-admin.json
# Copy the full [1,2,3,...] array
```

**Get devnet USDC** (the admin wallet needs USDC to fund escrows):
1. Find your admin wallet address: `solana address`
2. Go to: https://spl-token-faucet.com/?token-name=USDC-Dev
3. Paste your admin address and request 100 USDC
4. Verify it arrived: `spl-token accounts`

---

## 5. Build and deploy the Anchor program

```bash
cd program
npm install
anchor build                # takes 3–5 minutes first time

# Get your real program ID
anchor keys list
# Example output: pactpay_escrow: 7xKXtKmR...

# Paste that ID into TWO files:
# 1. programs/pactpay_escrow/src/lib.rs  → replace the declare_id!("...") value
# 2. Anchor.toml → replace both occurrences of the placeholder ID

# Rebuild with the real ID
anchor build

# Deploy to devnet
anchor deploy --provider.cluster devnet

# Run tests to confirm all instructions work
anchor test
```

---

## 6. Configure environment and start the app

```bash
cd ..   # back to the pactpay root folder

# Copy the template
cp .env.example .env

# Open .env in any text editor and fill in:
# DATABASE_URL      → from step 2
# ADMIN_SECRET      → any random string you make up
# PAYSTACK_SECRET_KEY        → from step 1 (sk_test_...)
# NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY → from step 1 (pk_test_...)
# NEXT_PUBLIC_PROGRAM_ID     → from anchor keys list in step 5
# ADMIN_KEYPAIR     → the [1,2,3,...] array from step 4

npm install
npx prisma db push    # creates database tables
npm run dev           # opens on http://localhost:3000
```

---

## 7. Test the full buyer flow

**Paystack test card numbers:**
- Card: `4084 0840 8408 4081`  CVV: `408`  Expiry: any future date
- Or use: `5060 6666 6666 6666 6666`  PIN: `1234`  OTP: `123456`

**Full test walkthrough:**
1. Go to `/create`, fill in product name, price (e.g. ₦50,000), your Solana address.
2. You'll see the live USDC preview update as you type the price.
3. Click Generate — the escrow account is created on Solana devnet.
4. Open the payment link. Enter a test email. Click **Pay ₦50,000 securely**.
5. You'll be redirected to Paystack. Use the test card above.
6. After paying, Paystack redirects you back to `/pay/[code]/callback`.
7. The page verifies with Paystack, deposits USDC into the escrow vault on-chain.
8. You land on "Funds Secured" — check Solana Explorer (devnet) to see the real transaction.
9. Go to the seller manage link — enter shipping details, advance to delivered.
10. As the buyer, click **Confirm Delivery** — USDC is released to the seller's wallet.
11. Test a dispute: on a second order, click **Open Dispute** instead of confirming.
    Submit evidence. Go to `/admin`, enter your ADMIN_SECRET, resolve the dispute.

---

## 8. Deploy to Vercel (Day 3)

1. Push the project to a GitHub repo.
2. Go to vercel.com → Import → select your repo. Next.js is auto-detected.
3. Add all your `.env` variables in the Vercel project settings.
4. Set `NEXT_PUBLIC_BASE_URL` to your Vercel URL (e.g. `https://pactpay.vercel.app`).
5. Deploy. 
6. Go back to Paystack → Settings → Webhooks and add your live Vercel webhook URL.

---

## 9. What's on-chain vs off-chain

| Action | Solana (on-chain) | Postgres (off-chain) |
|---|---|---|
| Create payment request | `initialize_order` — creates order + vault accounts | PaymentRequest row |
| Buyer pays in Naira | Paystack collects NGN | — |
| Funds locked in escrow | `deposit` — admin transfers USDC to vault | status → FUNDS_LOCKED |
| Seller ships | — | courier/tracking info stored |
| Buyer confirms delivery | `release` — vault → seller USDC ATA | status → CONFIRMED |
| Admin releases (dispute) | `release` — vault → seller USDC ATA | status → RESOLVED_RELEASE |
| Admin refunds (dispute) | `refund` — vault → admin USDC ATA | status → RESOLVED_REFUND |
| Buyer gets Naira refund | — | Paystack refund API called |
