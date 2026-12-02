import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.png'],
      manifest: {
        name: 'Sunday School Game Vault',
        short_name: 'GameVault',
        description: 'Organise, search and select Sunday School games.',
        theme_color: '#0e9a8a',
        background_color: '#f5faf8',
        display: 'standalone', // This makes it full-screen, no Safari address bar!
        icons: [
          {
            src: 'logo.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'logo.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
})