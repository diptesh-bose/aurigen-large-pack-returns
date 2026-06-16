import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base is set for GitHub Pages project-site hosting (https://<user>.github.io/<repo>/)
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES ? '/aurigen-large-pack-returns/' : '/',
})
