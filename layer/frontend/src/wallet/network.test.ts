import { describe, expect, it } from 'vitest'
import { appNetwork, networkMismatch } from './network'

describe('appNetwork', () => {
  it('accepts the three public networks', () => {
    for (const network of ['preview', 'preprod', 'mainnet']) expect(appNetwork(network)).toBe(network)
  })
  it('refuses a missing or misspelled network', () => {
    for (const value of [undefined, '', 'preprd', 'Mainnet']) expect(() => appNetwork(value)).toThrow(/CARDANO_NETWORK/)
  })
})

describe('networkMismatch', () => {
  it('accepts a wallet on the right side', () => {
    expect(networkMismatch(0, 'preprod')).toBeNull()
    expect(networkMismatch(0, 'preview')).toBeNull()
    expect(networkMismatch(1, 'mainnet')).toBeNull()
  })
  it('refuses a mainnet wallet on a testnet', () => {
    expect(networkMismatch(1, 'preprod')).toMatch(/wallet is on mainnet.*Switch your wallet to preprod/)
  })
  it('refuses a testnet wallet on mainnet', () => {
    expect(networkMismatch(0, 'mainnet')).toMatch(/wallet is on a testnet.*Switch your wallet to mainnet/)
  })
})
