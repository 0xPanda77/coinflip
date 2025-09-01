# Enhanced Coinflip Program

This is an enhanced Solana coinflip program built with Anchor framework that provides a complete gambling platform with VRF (Verifiable Random Function) integration, treasury management, and escrow-based betting.

## Features

### Core Functionality
- **Initialize**: Set up the coinflip game configuration with admin controls
- **Commit Flip**: Players commit to a flip with wager and VRF commitment
- **Settle Flip**: Settle flips using VRF randomness and payout winners
- **Cancel Flip**: Safety mechanism for timeouts and refunds

### Advanced Features
- **VRF Integration**: Verifiable randomness for fair coin flips
- **Treasury Management**: PDA-based treasury with fee collection
- **Escrow System**: Secure wager locking for each flip
- **Bankroll Management**: Configurable betting limits
- **Timeout Protection**: Automatic refunds for stalled VRF

## Program ID

```
JAVuBXeBZqXNtS73azhBDAoYaaAFfo4gWXoZe2e7Jf8H
```

## Instructions

### 1. Initialize

Sets up the coinflip game configuration with admin controls and treasury.

**Accounts:**
- `admin`: The admin authority (signer)
- `config`: Configuration PDA account
- `treasury`: Treasury PDA account
- `system_program`: System program

**Parameters:**
- `fee_bps`: Fee in basis points (e.g., 250 = 2.5%)
- `max_bet_bps`: Maximum bet as percentage of treasury (e.g., 1000 = 10%)
- `settle_timeout_slots`: Timeout for settling flips

### 2. Commit Flip

Player commits to a flip by locking their wager in an escrow PDA.

**Accounts:**
- `player`: The player making the bet (signer)
- `config`: Configuration account
- `treasury`: Treasury account
- `flip_state`: Flip state PDA
- `escrow`: Escrow PDA for the wager
- `system_program`: System program

**Parameters:**
- `randomness_account`: VRF account for randomness
- `guess_heads`: Player's guess (true for heads, false for tails)
- `wager`: Bet amount in lamports
- `seed_slot`: Slot bound to VRF commitment

### 3. Settle Flip

Settles the flip using VRF randomness and pays out winners.

**Accounts:**
- `player`: Player account (doesn't need to sign)
- `config`: Configuration account
- `treasury`: Treasury account
- `flip_state`: Flip state account
- `escrow`: Escrow account
- `vrf_account`: VRF account providing randomness
- `system_program`: System program

### 4. Cancel Flip

Safety mechanism to cancel flips if VRF times out.

**Accounts:**
- `player`: Player account
- `config`: Configuration account
- `flip_state`: Flip state account
- `escrow`: Escrow account
- `system_program`: System program

## Account Structures

### Config Account
```rust
pub struct Config {
    pub admin: Pubkey,           // Admin authority
    pub treasury: Pubkey,        // Treasury PDA
    pub fee_bps: u16,           // Fee in basis points
    pub max_bet_bps: u16,       // Max bet as % of treasury
    pub settle_timeout_slots: u64, // Timeout for settling
    pub bump: u8,               // PDA bump
}
```

### FlipState Account
```rust
pub struct FlipState {
    pub player: Pubkey,         // Player address
    pub randomness_account: Pubkey, // VRF account
    pub wager: u64,            // Bet amount
    pub guess_heads: bool,     // Player guess
    pub seed_slot: u64,        // VRF seed slot
    pub settled: bool,         // Whether flip is settled
    pub bump: u8,              // PDA bump
}
```

## Error Codes

- `BadWager`: Invalid wager amount (must be > 0)
- `WagerTooLarge`: Wager exceeds bankroll cap
- `AlreadySettled`: Flip already settled
- `TooEarlyToCancel`: Too early to cancel flip

## VRF Integration

The program includes a placeholder VRF integration that can be extended with:
- **Switchboard VRF**: Popular VRF solution
- **ORAO VRF**: Alternative VRF provider
- **Custom VRF**: Your own VRF implementation

### Current VRF Function
```rust
fn read_vrf_randomness(
    vrf_ai: &AccountInfo,
    expected_seed_slot: u64,
    expected_randomness_account: Pubkey,
) -> Result<u128>
```

## Treasury Management

### Fee Structure
- **Fee Calculation**: `fee = wager * fee_bps / 10000`
- **Payout Logic**: Winner gets `2 * wager - fee`
- **House Edge**: House keeps fee even on wins

### Bankroll Management
- **Max Bet**: `max_bet = treasury_balance * max_bet_bps / 10000`
- **Escrow System**: Each flip has its own escrow PDA
- **Treasury Security**: Treasury is a PDA with admin control

## Safety Features

1. **Bankroll Cap**: Prevents over-betting
2. **Escrow Locking**: Secure wager handling
3. **Timeout Protection**: Automatic refunds
4. **VRF Verification**: Ensures fair randomness
5. **Admin Controls**: Configurable parameters
6. **PDA Security**: Treasury and escrow as PDAs

## Legacy Compatibility

The program maintains backward compatibility with the original coinflip functionality:
- `close`: Close coinflip account
- `decrement`: Decrement counter
- `increment`: Increment counter
- `set`: Set counter value

## Testing

Run the tests using:

```bash
anchor test
```

The test suite includes:
- Legacy functionality tests
- Enhanced coinflip structure validation
- Account structure verification
- Error handling demonstration
- VRF integration overview
- Treasury management features
- Safety feature validation

## Usage Example

```typescript
// Initialize the coinflip game
await program.methods
  .initialize(250, 1000, 1000) // 2.5% fee, 10% max bet, 1000 slot timeout
  .accounts({
    admin: admin.publicKey,
    config: configPda,
    treasury: treasuryPda,
    systemProgram: SystemProgram.programId,
  })
  .signers([admin])
  .rpc();

// Commit to a flip
await program.methods
  .commitFlip(
    vrfAccount,
    true, // guess heads
    1000000, // 0.001 SOL wager
    currentSlot
  )
  .accounts({
    player: player.publicKey,
    config: configPda,
    treasury: treasuryPda,
    flipState: flipStatePda,
    escrow: escrowPda,
    systemProgram: SystemProgram.programId,
  })
  .signers([player])
  .rpc();
```

## Dependencies

- `anchor-lang`: Anchor framework
- `anchor-lang::system_program`: System program integration

## Security Considerations

1. **VRF Integration**: Replace placeholder with real VRF solution
2. **Admin Controls**: Secure admin key management
3. **Treasury Funding**: Ensure adequate treasury funding
4. **Timeout Configuration**: Set appropriate timeout values
5. **Fee Structure**: Balance house edge with player experience
