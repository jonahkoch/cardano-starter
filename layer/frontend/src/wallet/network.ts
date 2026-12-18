// A CIP-30 wallet only reports network id 1 (mainnet) or 0 (any testnet), so
// the app can't tell a preview wallet from a preprod one.

export type Network = 'preview' | 'preprod' | 'mainnet'

const NETWORKS: readonly string[] = ['preview', 'preprod', 'mainnet'] satisfies Network[]

/** The network named by CARDANO_NETWORK. Throws on anything else, so a typo can't pick a chain. */
export function appNetwork(value: string | undefined): Network {
  if (value === undefined || !NETWORKS.includes(value)) {
    throw new Error(`CARDANO_NETWORK in .env must be preview, preprod or mainnet, not "${value ?? ''}".`)
  }
  return value as Network
}

/** What to tell the user when their wallet is on the wrong network, or null when it is fine. */
export function networkMismatch(walletNetworkId: number, network: Network): string | null {
  if (walletNetworkId === (network === 'mainnet' ? 1 : 0)) return null
  const walletSide = walletNetworkId === 1 ? 'mainnet' : 'a testnet'
  return `Your wallet is on ${walletSide}, but this app uses ${network}. Switch your wallet to ${network}, then connect again.`
}
