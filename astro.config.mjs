// @ts-check
import { defineConfig } from 'astro/config'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import sitemap from '@astrojs/sitemap'
import vercel from '@astrojs/vercel'

export default defineConfig({
  devToolbar: {
    enabled: false
  },

  image: {
    domains: ['']
  },

  output: 'server',

  vite: {
    // @ts-ignore
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve('./src')
      }
    },
    build: {
      sourcemap: 'hidden'
    }
  },

  integrations: [sitemap()],
  site: 'https://temp-vodka.vercel.app',
  security: {
    allowedDomains: [
      {
        hostname: 'temp-vodka.vercel.app',
        protocol: 'https'
      }
    ]
  },
  adapter: vercel()
})
