use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{self, Mint, Token, TokenAccount, Transfer},
};

// Replace this with your real program ID after `anchor build` + `anchor keys list`
declare_id!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");

const ORDER_SEED: &[u8] = b"order";
const VAULT_SEED: &[u8] = b"vault";

// ─── State ────────────────────────────────────────────────────────────────────

#[account]
pub struct EscrowOrder {
    /// Off-chain order code (matches PaymentRequest.code in Postgres).
    pub order_code: [u8; 32],   // 32 bytes
    /// Seller's Solana wallet — USDC releases here on confirm delivery.
    pub seller: Pubkey,          // 32 bytes
    /// Amount in USDC units (6 decimal places: 1 USDC = 1_000_000 units).
    pub amount_usdc: u64,        // 8 bytes
    pub state: EscrowState,      // 1 byte
    pub bump: u8,                // 1 byte — order PDA bump
    pub vault_bump: u8,          // 1 byte — vault token account bump
}

impl EscrowOrder {
    // 8 (discriminator) + 32 + 32 + 8 + 1 + 1 + 1 = 83
    pub const LEN: usize = 83;
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum EscrowState {
    AwaitingDeposit, // Order created on-chain, waiting for Paystack + USDC deposit
    FundsLocked,     // USDC deposited by admin after Paystack payment confirmed
    Released,        // USDC sent to seller (buyer confirmed delivery)
    Refunded,        // USDC returned to admin (Paystack refund to buyer done off-chain)
}

// ─── Program ──────────────────────────────────────────────────────────────────

#[program]
pub mod pactpay_escrow {
    use super::*;

    /// Admin creates the escrow account and vault (token account) for this order.
    /// No funds move here — this just stakes out the on-chain accounts.
    /// Called when seller generates a payment link.
    pub fn initialize_order(
        ctx: Context<InitializeOrder>,
        order_code: [u8; 32],
        amount_usdc: u64,
    ) -> Result<()> {
        require!(amount_usdc > 0, EscrowError::ZeroAmount);

        let order = &mut ctx.accounts.order;
        order.order_code = order_code;
        order.seller = ctx.accounts.seller_wallet.key();
        order.amount_usdc = amount_usdc;
        order.state = EscrowState::AwaitingDeposit;
        order.bump = ctx.bumps.order;
        order.vault_bump = ctx.bumps.vault;

        emit!(OrderInitialised {
            order_code,
            seller: ctx.accounts.seller_wallet.key(),
            amount_usdc,
        });

        Ok(())
    }

    /// Admin deposits USDC from their ATA into the vault.
    /// Called after Paystack confirms the buyer's Naira payment.
    /// The admin USDC pool bridges the fiat and on-chain worlds.
    pub fn deposit(ctx: Context<Deposit>) -> Result<()> {
        let order = &ctx.accounts.order;
        require!(
            order.state == EscrowState::AwaitingDeposit,
            EscrowError::InvalidState
        );

        let amount = order.amount_usdc;

        // Move USDC from admin's ATA → vault (PDA-controlled token account)
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.admin_usdc.to_account_info(),
                    to: ctx.accounts.vault.to_account_info(),
                    authority: ctx.accounts.admin.to_account_info(),
                },
            ),
            amount,
        )?;

        let order = &mut ctx.accounts.order;
        order.state = EscrowState::FundsLocked;

        emit!(FundsDeposited {
            order_code: order.order_code,
            amount_usdc: amount,
        });

        Ok(())
    }

    /// Admin releases USDC from the vault to the seller's USDC ATA.
    /// Called when the buyer confirms delivery (or admin decides in seller's favour).
    pub fn release(ctx: Context<AdminTokenAction>) -> Result<()> {
        let order = &ctx.accounts.order;
        require!(
            order.state == EscrowState::FundsLocked,
            EscrowError::InvalidState
        );

        let amount = order.amount_usdc;
        let order_code = order.order_code;
        let bump = order.bump;

        // The ORDER PDA is the vault's authority — sign with its seeds
        let seeds = &[ORDER_SEED, &order_code, &[bump]];
        let signer_seeds = &[&seeds[..]];

        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.vault.to_account_info(),
                    to: ctx.accounts.recipient_usdc.to_account_info(),
                    authority: ctx.accounts.order.to_account_info(),
                },
                signer_seeds,
            ),
            amount,
        )?;

        let order = &mut ctx.accounts.order;
        order.state = EscrowState::Released;

        emit!(FundsReleased {
            order_code,
            recipient: ctx.accounts.recipient_usdc.owner,
            amount_usdc: amount,
        });

        Ok(())
    }

    /// Admin refunds USDC from vault back to the admin pool.
    /// The admin then triggers a Paystack refund to the buyer's card/bank (off-chain).
    pub fn refund(ctx: Context<AdminTokenAction>) -> Result<()> {
        let order = &ctx.accounts.order;
        require!(
            order.state == EscrowState::FundsLocked,
            EscrowError::InvalidState
        );

        let amount = order.amount_usdc;
        let order_code = order.order_code;
        let bump = order.bump;

        let seeds = &[ORDER_SEED, &order_code, &[bump]];
        let signer_seeds = &[&seeds[..]];

        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.vault.to_account_info(),
                    to: ctx.accounts.recipient_usdc.to_account_info(),
                    authority: ctx.accounts.order.to_account_info(),
                },
                signer_seeds,
            ),
            amount,
        )?;

        let order = &mut ctx.accounts.order;
        order.state = EscrowState::Refunded;

        emit!(FundsRefunded {
            order_code,
            amount_usdc: amount,
        });

        Ok(())
    }
}

// ─── Accounts ─────────────────────────────────────────────────────────────────

#[derive(Accounts)]
#[instruction(order_code: [u8; 32], amount_usdc: u64)]
pub struct InitializeOrder<'info> {
    /// The admin pays rent for the new accounts and signs the transaction.
    #[account(mut)]
    pub admin: Signer<'info>,

    /// The seller's Solana wallet — stored on the order so release knows where to send.
    /// CHECK: We only record this pubkey; it is not a signer here.
    pub seller_wallet: UncheckedAccount<'info>,

    /// The escrow state account (PDA).
    #[account(
        init,
        payer = admin,
        space = EscrowOrder::LEN,
        seeds = [ORDER_SEED, &order_code],
        bump
    )]
    pub order: Account<'info, EscrowOrder>,

    /// The USDC mint (devnet or mainnet address configured via env).
    pub usdc_mint: Account<'info, Mint>,

    /// The vault: a USDC token account owned by the ORDER PDA.
    /// Seeded so it is deterministically derivable from the order code.
    #[account(
        init,
        payer = admin,
        token::mint = usdc_mint,
        token::authority = order,
        seeds = [VAULT_SEED, &order_code],
        bump
    )]
    pub vault: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct Deposit<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    #[account(
        mut,
        seeds = [ORDER_SEED, &order.order_code],
        bump = order.bump
    )]
    pub order: Account<'info, EscrowOrder>,

    /// Admin's USDC ATA — source of the deposited funds.
    #[account(
        mut,
        associated_token::mint = usdc_mint,
        associated_token::authority = admin
    )]
    pub admin_usdc: Account<'info, TokenAccount>,

    /// The vault receives the USDC.
    #[account(
        mut,
        seeds = [VAULT_SEED, &order.order_code],
        bump = order.vault_bump
    )]
    pub vault: Account<'info, TokenAccount>,

    pub usdc_mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct AdminTokenAction<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    /// The order PDA — acts as authority for vault transfers via signer seeds.
    #[account(
        mut,
        seeds = [ORDER_SEED, &order.order_code],
        bump = order.bump
    )]
    pub order: Account<'info, EscrowOrder>,

    /// The vault sends USDC to the recipient.
    #[account(
        mut,
        seeds = [VAULT_SEED, &order.order_code],
        bump = order.vault_bump
    )]
    pub vault: Account<'info, TokenAccount>,

    /// For release: seller's USDC ATA. For refund: admin's USDC ATA.
    #[account(mut)]
    pub recipient_usdc: Account<'info, TokenAccount>,

    pub usdc_mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

// ─── Events ───────────────────────────────────────────────────────────────────

#[event]
pub struct OrderInitialised {
    pub order_code: [u8; 32],
    pub seller: Pubkey,
    pub amount_usdc: u64,
}

#[event]
pub struct FundsDeposited {
    pub order_code: [u8; 32],
    pub amount_usdc: u64,
}

#[event]
pub struct FundsReleased {
    pub order_code: [u8; 32],
    pub recipient: Pubkey,
    pub amount_usdc: u64,
}

#[event]
pub struct FundsRefunded {
    pub order_code: [u8; 32],
    pub amount_usdc: u64,
}

// ─── Errors ───────────────────────────────────────────────────────────────────

#[error_code]
pub enum EscrowError {
    #[msg("Amount must be greater than zero.")]
    ZeroAmount,
    #[msg("This instruction is not valid for the order's current state.")]
    InvalidState,
    #[msg("The recipient address does not match what is registered on this order.")]
    WrongRecipient,
}
