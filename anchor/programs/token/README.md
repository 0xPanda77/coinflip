# Solana Token Program

This is a Solana token program built with Anchor framework that provides basic token functionality including minting, transferring, burning, and account initialization.

## Features

- **Initialize Mint**: Create a new token mint with specified decimals
- **Mint Tokens**: Mint new tokens to a specified account
- **Transfer Tokens**: Transfer tokens between accounts
- **Burn Tokens**: Burn tokens from an account
- **Initialize Account**: Create a new token account for a specific mint

## Program ID

```
TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA
```

## Instructions

### 1. Initialize Mint

Creates a new token mint with the specified number of decimals.

**Accounts:**
- `mint`: The mint account to initialize
- `rent`: Rent sysvar
- `authority`: The mint authority
- `token_program`: SPL Token program

**Parameters:**
- `decimals`: Number of decimal places for the token (u8)

### 2. Mint To

Mints new tokens to a specified account.

**Accounts:**
- `mint`: The mint account
- `to`: The destination token account
- `authority`: The mint authority
- `token_program`: SPL Token program

**Parameters:**
- `amount`: Amount of tokens to mint (u64)

### 3. Transfer

Transfers tokens from one account to another.

**Accounts:**
- `from`: The source token account
- `to`: The destination token account
- `authority`: The authority of the source account
- `token_program`: SPL Token program

**Parameters:**
- `amount`: Amount of tokens to transfer (u64)

### 4. Burn

Burns tokens from an account.

**Accounts:**
- `mint`: The mint account
- `from`: The token account to burn from
- `authority`: The authority of the account
- `token_program`: SPL Token program

**Parameters:**
- `amount`: Amount of tokens to burn (u64)

### 5. Initialize Account

Creates a new token account for a specific mint.

**Accounts:**
- `account`: The token account to initialize
- `mint`: The mint account
- `authority`: The account authority
- `rent`: Rent sysvar
- `token_program`: SPL Token program

## Testing

Run the tests using:

```bash
anchor test
```

The test suite includes:
- Mint initialization
- Token minting
- Token transfers
- Token burning
- Account initialization
- Error handling for unauthorized operations

## Dependencies

- `anchor-lang`: Anchor framework
- `anchor-spl`: Anchor SPL integration
- `spl-token`: Solana Program Library token implementation

## Usage Example

```typescript
// Initialize a new mint
await program.methods
  .initializeMint(9) // 9 decimals
  .accounts({
    mint: mintKeypair.publicKey,
    rent: SYSVAR_RENT_PUBKEY,
    authority: authority.publicKey,
    tokenProgram: TOKEN_PROGRAM_ID,
  })
  .signers([mintKeypair, authority])
  .rpc();

// Mint tokens
await program.methods
  .mintTo(new anchor.BN(1000000000)) // 1 token
  .accounts({
    mint: mint.publicKey,
    to: tokenAccount.publicKey,
    authority: authority.publicKey,
    tokenProgram: TOKEN_PROGRAM_ID,
  })
  .signers([authority])
  .rpc();
```

