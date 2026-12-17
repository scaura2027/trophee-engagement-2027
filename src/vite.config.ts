import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { softr } from '#/vendor/softr/vite.js'

const config = defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      importProtection: { client: { files: ['src/server/sdk-server.ts'] } },
      // The router fills any route file it reads as empty with a "Hello" stub. An edit empties a file for
      // a moment before it writes the new text, so the stub can land over a finished page. An empty
      // template makes the router skip that write.
      router: { customScaffolding: { routeTemplate: '' } },
    }),
    nitro(),
    softr(),
    viteReact(),
  ],
})

export default config
