// Here we export some useful types and functions for interacting with the Anchor program.
import { Account, address, getBase58Decoder, SolanaClient } from 'gill'
import { SolanaClusterId } from '@wallet-ui/react'
import { getProgramAccountsDecoded } from './helpers/get-program-accounts-decoded'
import { Coinflip, COINFLIP_DISCRIMINATOR, COINFLIP_PROGRAM_ADDRESS, getCoinflipDecoder } from './client/js'
import CoinflipIDL from '../target/idl/coinflip.json'

export type CoinflipAccount = Account<Coinflip, string>

// Re-export the generated IDL and type
export { CoinflipIDL }

// This is a helper function to get the program ID for the Coinflip program depending on the cluster.
export function getCoinflipProgramId(cluster: SolanaClusterId) {
  switch (cluster) {
    case 'solana:devnet':
    case 'solana:testnet':
      // This is the program ID for the Coinflip program on devnet and testnet.
      return address('6z68wfurCMYkZG51s1Et9BJEd9nJGUusjHXNt4dGbNNF')
    case 'solana:mainnet':
    default:
      return COINFLIP_PROGRAM_ADDRESS
  }
}

export * from './client/js'

export function getCoinflipProgramAccounts(rpc: SolanaClient['rpc']) {
  return getProgramAccountsDecoded(rpc, {
    decoder: getCoinflipDecoder(),
    filter: getBase58Decoder().decode(COINFLIP_DISCRIMINATOR),
    programAddress: COINFLIP_PROGRAM_ADDRESS,
  })
}
