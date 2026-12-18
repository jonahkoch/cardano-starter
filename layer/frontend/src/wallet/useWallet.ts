import { BrowserWallet } from '@meshsdk/core'
import { useState } from 'react'
import { appNetwork, networkMismatch } from './network'

export const NETWORK = appNetwork(import.meta.env.CARDANO_NETWORK)

export type WalletState =
  | { status: 'disconnected'; error?: string }
  | { status: 'connecting' }
  | { status: 'connected'; name: string; address: string; wallet: BrowserWallet }

/** Wallet extensions found in this browser. They load late, so ask when the user clicks. */
export const installedWallets = () => BrowserWallet.getInstalledWallets()

/** Connects a CIP-30 wallet, and refuses one on the wrong network. */
export function useWallet() {
  const [state, setState] = useState<WalletState>({ status: 'disconnected' })

  async function connect(id: string, name: string) {
    setState({ status: 'connecting' })
    try {
      const wallet = await BrowserWallet.enable(id)
      const mismatch = networkMismatch(await wallet.getNetworkId(), NETWORK)
      if (mismatch) return setState({ status: 'disconnected', error: mismatch })
      setState({ status: 'connected', name, address: await wallet.getChangeAddress(), wallet })
    } catch (error) {
      const details = error instanceof Error ? error.message : String(error)
      setState({
        status: 'disconnected',
        error: `Could not connect to ${name}. Unlock it, allow this site, then try again. Details: ${details}`,
      })
    }
  }

  return { state, connect, disconnect: () => setState({ status: 'disconnected' }) }
}
