import { useState } from 'react'
import { installedWallets, NETWORK, type useWallet } from './useWallet'

export function WalletPanel({ state, connect, disconnect }: ReturnType<typeof useWallet>) {
  const [wallets, setWallets] = useState<ReturnType<typeof installedWallets> | null>(null)

  if (state.status === 'connected') {
    return (
      <section className="card">
        <h2>Wallet</h2>
        <p className="muted">Connected with {state.name}</p>
        <code className="address">{state.address}</code>
        <button onClick={disconnect}>Disconnect</button>
      </section>
    )
  }

  const connecting = state.status === 'connecting'
  return (
    <section className="card">
      <h2>Wallet</h2>
      {state.status === 'disconnected' && state.error && <p className="error" role="alert">{state.error}</p>}
      {!wallets?.length && (
        <button className="primary" onClick={() => setWallets(installedWallets())}>Connect wallet</button>
      )}
      {wallets?.length === 0 && (
        <p className="muted">
          No Cardano wallet found. Install a browser wallet such as Eternl or Lace, set it to {NETWORK}, then reload this page.
        </p>
      )}
      {wallets?.map(({ id, name, icon }) => (
        <button key={id} disabled={connecting} onClick={() => connect(id, name)}>
          <img src={icon} alt="" width="20" height="20" /> {name}
        </button>
      ))}
      {connecting && <p className="muted" role="status">Waiting for your wallet…</p>}
    </section>
  )
}
