import { ellipsify } from '@wallet-ui/react'
import {
  useCoinflipAccountsQuery,
  useCoinflipCloseMutation,
  useCoinflipDecrementMutation,
  useCoinflipIncrementMutation,
  useCoinflipInitializeMutation,
  useCoinflipProgram,
  useCoinflipProgramId,
  useCoinflipSetMutation,
} from './coinflip-data-access'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ExplorerLink } from '../cluster/cluster-ui'
import { CoinflipAccount } from '@project/anchor'
import { ReactNode } from 'react'

export function CoinflipProgramExplorerLink() {
  const programId = useCoinflipProgramId()

  return <ExplorerLink address={programId.toString()} label={ellipsify(programId.toString())} />
}

export function CoinflipList() {
  const coinflipAccountsQuery = useCoinflipAccountsQuery()

  if (coinflipAccountsQuery.isLoading) {
    return <span className="loading loading-spinner loading-lg"></span>
  }

  if (!coinflipAccountsQuery.data?.length) {
    return (
      <div className="text-center">
        <h2 className={'text-2xl'}>No accounts</h2>
        No accounts found. Initialize one to get started.
      </div>
    )
  }

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      {coinflipAccountsQuery.data?.map((coinflip) => (
        <CoinflipCard key={coinflip.address} coinflip={coinflip} />
      ))}
    </div>
  )
}

export function CoinflipProgramGuard({ children }: { children: ReactNode }) {
  const programAccountQuery = useCoinflipProgram()

  if (programAccountQuery.isLoading) {
    return <span className="loading loading-spinner loading-lg"></span>
  }

  if (!programAccountQuery.data?.value) {
    return (
      <div className="alert alert-info flex justify-center">
        <span>Program account not found. Make sure you have deployed the program and are on the correct cluster.</span>
      </div>
    )
  }

  return children
}

function CoinflipCard({ coinflip }: { coinflip: CoinflipAccount }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Coinflip: {coinflip.data.count}</CardTitle>
        <CardDescription>
          Account: <ExplorerLink address={coinflip.address} label={ellipsify(coinflip.address)} />
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 justify-evenly">
          <CoinflipButtonIncrement coinflip={coinflip} />
          <CoinflipButtonSet coinflip={coinflip} />
          <CoinflipButtonDecrement coinflip={coinflip} />
          <CoinflipButtonClose coinflip={coinflip} />
        </div>
      </CardContent>
    </Card>
  )
}

export function CoinflipButtonInitialize() {
  const mutationInitialize = useCoinflipInitializeMutation()

  return (
    <Button onClick={() => mutationInitialize.mutateAsync()} disabled={mutationInitialize.isPending}>
      Initialize Coinflip {mutationInitialize.isPending && '...'}
    </Button>
  )
}

export function CoinflipButtonIncrement({ coinflip }: { coinflip: CoinflipAccount }) {
  const incrementMutation = useCoinflipIncrementMutation({ coinflip })

  return (
    <Button variant="outline" onClick={() => incrementMutation.mutateAsync()} disabled={incrementMutation.isPending}>
      Increment
    </Button>
  )
}

export function CoinflipButtonSet({ coinflip }: { coinflip: CoinflipAccount }) {
  const setMutation = useCoinflipSetMutation({ coinflip })

  return (
    <Button
      variant="outline"
      onClick={() => {
        const value = window.prompt('Set value to:', coinflip.data.count.toString() ?? '0')
        if (!value || parseInt(value) === coinflip.data.count || isNaN(parseInt(value))) {
          return
        }
        return setMutation.mutateAsync(parseInt(value))
      }}
      disabled={setMutation.isPending}
    >
      Set
    </Button>
  )
}

export function CoinflipButtonDecrement({ coinflip }: { coinflip: CoinflipAccount }) {
  const decrementMutation = useCoinflipDecrementMutation({ coinflip })

  return (
    <Button variant="outline" onClick={() => decrementMutation.mutateAsync()} disabled={decrementMutation.isPending}>
      Decrement
    </Button>
  )
}

export function CoinflipButtonClose({ coinflip }: { coinflip: CoinflipAccount }) {
  const closeMutation = useCoinflipCloseMutation({ coinflip })

  return (
    <Button
      variant="destructive"
      onClick={() => {
        if (!window.confirm('Are you sure you want to close this account?')) {
          return
        }
        return closeMutation.mutateAsync()
      }}
      disabled={closeMutation.isPending}
    >
      Close
    </Button>
  )
}
