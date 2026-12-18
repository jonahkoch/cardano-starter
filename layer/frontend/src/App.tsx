import { NETWORK, useWallet } from './wallet/useWallet'
import { WalletPanel } from './wallet/WalletPanel'

export function App() {
  const wallet = useWallet()

  return (
    <>
      <header>
        {/* The app's name is the <title> in index.html. */}
        <h1>{document.title}</h1>
        <span className="badge">{NETWORK}</span>
      </header>
      <main>
        <WalletPanel {...wallet} />
      </main>
    </>
  )
}
