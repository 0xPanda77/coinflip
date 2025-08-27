#![allow(clippy::result_large_err)]

use anchor_lang::prelude::*;

declare_id!("JAVuBXeBZqXNtS73azhBDAoYaaAFfo4gWXoZe2e7Jf8H");

#[program]
pub mod coinflip {
    use super::*;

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

    pub fn initialize(_ctx: Context<InitializeCoinflip>) -> Result<()> {
        Ok(())
    }

    pub fn set(ctx: Context<Update>, value: u8) -> Result<()> {
        ctx.accounts.coinflip.count = value.clone();
        Ok(())
    }
}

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
