import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import { appNetwork } from './src/wallet/network.ts'

// Env values come from the project root, so one CARDANO_NETWORK line in ../.env
// picks the network for every component. Only these prefixes reach the browser.
const envDir = '..'
const envPrefix = ['VITE_', 'CARDANO_NETWORK']

export default defineConfig(({ mode }) => {
  // Stop here on a bad value, instead of showing a blank page.
  appNetwork(loadEnv(mode, envDir, envPrefix).CARDANO_NETWORK)
  return {
    envDir,
    envPrefix,
    // MeshJS uses Node built-ins in the browser.
    plugins: [react(), nodePolyfills({ include: ['buffer', 'crypto', 'stream', 'util', 'vm'], globals: { Buffer: true } })],
  }
})
