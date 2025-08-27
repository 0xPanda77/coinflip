import { WalletButton } from '../solana/solana-provider'
import { CoinflipButtonInitialize, CoinflipList, CoinflipProgramExplorerLink, CoinflipProgramGuard } from './coinflip-ui'
import { AppHero } from '../app-hero'
import { useWalletUi } from '@wallet-ui/react'

export default function CoinflipFeature() {
  const { account } = useWalletUi()

  return (
    <CoinflipProgramGuard>
      <AppHero
        title="Coinflip"
        subtitle={
          account
            ? "Initialize a new coinflip onchain by clicking the button. Use the program's methods (increment, decrement, set, and close) to change the state of the account."
            : 'Select a wallet to run the program.'
        }
      >
        <p className="mb-6">
          <CoinflipProgramExplorerLink />
        </p>
        {account ? (
          <CoinflipButtonInitialize />
        ) : (
          <div style={{ display: 'inline-block' }}>
            <WalletButton />
          </div>
        )}
      </AppHero>
      {account ? <CoinflipList /> : null}
    </CoinflipProgramGuard>
  )
}
