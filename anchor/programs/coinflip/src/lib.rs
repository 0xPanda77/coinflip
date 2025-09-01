#![allow(clippy::result_large_err)]

use anchor_lang::prelude::*;
use anchor_lang::system_program;

declare_id!("JAVuBXeBZqXNtS73azhBDAoYaaAFfo4gWXoZe2e7Jf8H");

#[program]
pub mod coinflip {
    use super::*;

    pub fn initialize(
        ctx: Context<Initialize>,
        fee_bps: u16,
        max_bet_bps: u16,
        settle_timeout_slots: u64,
    ) -> Result<()> {
        let cfg = &mut ctx.accounts.config;
        cfg.admin = ctx.accounts.admin.key();
        cfg.treasury = ctx.accounts.treasury.key();
        cfg.fee_bps = fee_bps;
        cfg.max_bet_bps = max_bet_bps;
        cfg.settle_timeout_slots = settle_timeout_slots;
        cfg.bump = ctx.bumps.config;
        Ok(())
    }

    /// Player commits a flip: locks wager in an escrow PDA and stores the VRF account & seed slot.
    pub fn commit_flip(
        ctx: Context<CommitFlip>,
        randomness_account: Pubkey,
        guess_heads: bool,
        wager: u64,
        seed_slot: u64, // slot bound to the VRF commitment
    ) -> Result<()> {
        require!(wager > 0, ErrorCode::BadWager);

        // Simple bankroll cap
        let treas_bal = **ctx.accounts.treasury.to_account_info().lamports.borrow();
        let max_bet = (treas_bal as u128 * ctx.accounts.config.max_bet_bps as u128 / 10_000) as u64;
        require!(wager <= max_bet, ErrorCode::WagerTooLarge);

        // Transfer player's stake into the escrow PDA
        system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: ctx.accounts.player.to_account_info(),
                    to: ctx.accounts.escrow.to_account_info(),
                },
            ),
            wager,
        )?;

        // Record flip state
        let st = &mut ctx.accounts.flip_state;
        st.player = ctx.accounts.player.key();
        st.randomness_account = randomness_account;
        st.wager = wager;
        st.guess_heads = guess_heads;
        st.seed_slot = seed_slot;
        st.settled = false;
        st.bump = ctx.bumps.flip_state;
        Ok(())
    }

    /// Reveal must have been executed on the VRF account before this.
    /// We read randomness, decide the coin, and pay out.
    pub fn settle_flip(ctx: Context<SettleFlip>) -> Result<()> {
        let st = &mut ctx.accounts.flip_state;
        require!(!st.settled, ErrorCode::AlreadySettled);

        // 1) Read & verify VRF result for st.randomness_account and seed_slot.
        // Replace with your VRF integration (e.g., Switchboard):
        let r = read_vrf_randomness(
            &ctx.accounts.vrf_account,  // AccountInfo
            st.seed_slot,
            st.randomness_account,
        )?; // returns u128 or bytes
        let heads = (r & 1) == 1;

        // 2) Compute fee and payout
        let fee = (st.wager as u128 * ctx.accounts.config.fee_bps as u128 / 10_000) as u64;

        if heads == st.guess_heads {
            let payout = st.wager * 2 - fee;

            // Pay winner from treasury PDA -> player
            // Treasury is a PDA, so sign with seeds
            let seeds: &[&[u8]] = &[b"treasury", &[ctx.bumps.treasury]];
            system_program::transfer(
                CpiContext::new_with_signer(
                    ctx.accounts.system_program.to_account_info(),
                    system_program::Transfer {
                        from: ctx.accounts.treasury.to_account_info(),
                        to: ctx.accounts.player.to_account_info(),
                    },
                    &[seeds],
                ),
                payout,
            )?;

            // Move the fee from escrow to treasury (house keeps fee even on win)
            system_program::transfer(
                CpiContext::new(
                    ctx.accounts.system_program.to_account_info(),
                    system_program::Transfer {
                        from: ctx.accounts.escrow.to_account_info(),
                        to: ctx.accounts.treasury.to_account_info(),
                    },
                ),
                fee,
            )?;
        } else {
            // Player lost: move whole escrow -> treasury
            system_program::transfer(
                CpiContext::new(
                    ctx.accounts.system_program.to_account_info(),
                    system_program::Transfer {
                        from: ctx.accounts.escrow.to_account_info(),
                        to: ctx.accounts.treasury.to_account_info(),
                    },
                ),
                st.wager,
            )?;
        }

        st.settled = true;

        // Close the escrow & flip state to reclaim rent (Anchor handles with `close = ...`)
        Ok(())
    }

    /// Safety valve: if VRF stalls past the timeout, allow user to get a refund (minus tiny fee if desired).
    pub fn cancel_flip(ctx: Context<CancelFlip>) -> Result<()> {
        let clock = Clock::get()?;
        require!(
            clock.slot > ctx.accounts.flip_state.seed_slot + ctx.accounts.config.settle_timeout_slots,
            ErrorCode::TooEarlyToCancel
        );
        require!(!ctx.accounts.flip_state.settled, ErrorCode::AlreadySettled);

        // Refund wager back to player from escrow
        system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: ctx.accounts.escrow.to_account_info(),
                    to: ctx.accounts.player.to_account_info(),
                },
            ),
            ctx.accounts.flip_state.wager,
        )?;

        // Mark settled and close
        ctx.accounts.flip_state.settled = true;
        Ok(())
    }

    // Legacy functions for backward compatibility
    pub fn close(_ctx: Context<CloseCoinflip>) -> Result<()> {
        Ok(())
    }

    pub fn decrement(ctx: Context<Update>) -> Result<()> {
        ctx.accounts.coinflip.count = ctx.accounts.coinflip.count.checked_sub(1).unwrap();
        Ok(())
    }

    pub fn increment(ctx: Context<Update>) -> Result<()> {
        ctx.accounts.coinflip.count = ctx.accounts.coinflip.count.checked_add(1).unwrap();
        Ok(())
    }

    pub fn set(ctx: Context<Update>, value: u8) -> Result<()> {
        ctx.accounts.coinflip.count = value.clone();
        Ok(())
    }
}

/* ----------------------------- Accounts & Data ----------------------------- */

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    #[account(
        init,
        payer = admin,
        space = 8 + Config::SIZE,
        seeds=[b"config"],
        bump
    )]
    pub config: Account<'info, Config>,

    // Treasury is a PDA SystemAccount funded by admin initially
    #[account(
        init,
        payer = admin,
        space = 0,
        seeds=[b"treasury"],
        bump
    )]
    /// CHECK: Treasury PDA, validated by seeds
    pub treasury: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CommitFlip<'info> {
    #[account(mut)]
    pub player: Signer<'info>,

    #[account(mut, seeds=[b"config"], bump=config.bump)]
    pub config: Account<'info, Config>,

    #[account(mut, seeds=[b"treasury"], bump)]
    /// CHECK: Treasury PDA, validated by seeds
    pub treasury: AccountInfo<'info>,

    // Per-flip state PDA
    #[account(
        init,
        payer = player,
        space = 8 + FlipState::SIZE,
        seeds=[b"flip", player.key().as_ref(), randomness_account.key().as_ref()],
        bump
    )]
    pub flip_state: Account<'info, FlipState>,

    /// CHECK: Randomness account for seed derivation
    pub randomness_account: AccountInfo<'info>,

    // Per-flip escrow for the player's wager
    #[account(
        init,
        payer = player,
        space = 0,
        seeds=[b"escrow", flip_state.key().as_ref()],
        bump
    )]
    /// CHECK: Escrow PDA, validated by seeds
    pub escrow: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
    // randomness_account is passed as an argument for seed derivation; the actual account
    // for VRF will come in later at settle time.
}

#[derive(Accounts)]
pub struct SettleFlip<'info> {
    /// Player does not have to sign; anyone can help settle
    #[account(mut)]
    /// CHECK: Player account, validated by has_one constraint
    pub player: AccountInfo<'info>,

    #[account(mut, seeds=[b"config"], bump=config.bump)]
    pub config: Account<'info, Config>,

    #[account(mut, seeds=[b"treasury"], bump)]
    /// CHECK: Treasury PDA, validated by seeds
    pub treasury: AccountInfo<'info>,

    #[account(
        mut,
        seeds=[b"flip", flip_state.player.as_ref(), flip_state.randomness_account.as_ref()],
        bump=flip_state.bump,
        has_one = player
    )]
    pub flip_state: Account<'info, FlipState>,

    #[account(
        mut,
        seeds=[b"escrow", flip_state.key().as_ref()],
        bump
    )]
    /// CHECK: Escrow PDA, validated by seeds
    pub escrow: AccountInfo<'info>,

    /// VRF account providing randomness/proof. Your program only *reads* it.
    /// Anchor passes it via `remaining_accounts[0]` or add a typed account wrapper for your VRF.
    /// For simplicity, we call it generically:
    /// CHECK: validated inside program logic
    pub vrf_account: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CancelFlip<'info> {
    #[account(mut)]
    pub player: Signer<'info>,

    #[account(seeds=[b"config"], bump=config.bump)]
    pub config: Account<'info, Config>,

    #[account(
        mut,
        seeds=[b"flip", flip_state.player.as_ref(), flip_state.randomness_account.as_ref()],
        bump=flip_state.bump,
        has_one = player
    )]
    pub flip_state: Account<'info, FlipState>,

    #[account(
        mut,
        seeds=[b"escrow", flip_state.key().as_ref()],
        bump
    )]
    /// CHECK: Escrow PDA, validated by seeds
    pub escrow: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}

// Legacy account structures for backward compatibility
#[derive(Accounts)]
pub struct InitializeCoinflip<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(
        init,
        space = 8 + Coinflip::INIT_SPACE,
        payer = payer
    )]
    pub coinflip: Account<'info, Coinflip>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CloseCoinflip<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(
        mut,
        close = payer, // close account and return lamports to payer
    )]
    pub coinflip: Account<'info, Coinflip>,
}

#[derive(Accounts)]
pub struct Update<'info> {
    #[account(mut)]
    pub coinflip: Account<'info, Coinflip>,
}

#[account]
#[derive(InitSpace)]
pub struct Coinflip {
    count: u8,
}

#[account]
pub struct Config {
    pub admin: Pubkey,
    pub treasury: Pubkey,
    pub fee_bps: u16,
    pub max_bet_bps: u16,
    pub settle_timeout_slots: u64,
    pub bump: u8,
}
impl Config { pub const SIZE: usize = 32+32+2+2+8+1; }

#[account]
pub struct FlipState {
    pub player: Pubkey,
    pub randomness_account: Pubkey,
    pub wager: u64,
    pub guess_heads: bool,
    pub seed_slot: u64,
    pub settled: bool,
    pub bump: u8,
}
impl FlipState { pub const SIZE: usize = 32+32+8+1+8+1+1; }

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid wager")] BadWager,
    #[msg("Wager exceeds bankroll cap")] WagerTooLarge,
    #[msg("Flip already settled")] AlreadySettled,
    #[msg("Too early to cancel")] TooEarlyToCancel,
}

/* ----------------------------- VRF adapter stub ---------------------------- */

fn read_vrf_randomness(
    vrf_ai: &AccountInfo,
    _expected_seed_slot: u64,
    expected_randomness_account: Pubkey,
) -> Result<u128> {
    // Here you parse & verify your VRF account's data and proof,
    // make sure the *committed seed slot* and the *account pubkey* match,
    // and return the revealed randomness as a u128/bytes.
    // On failure, return an Anchor error.
    // In production, this is where you integrate Switchboard/ORAO VRF SDK types.
    require!(vrf_ai.key() == expected_randomness_account, ErrorCode::AlreadySettled); // replace with a real error
    Ok(0xDEADBEEF) // placeholder
}
