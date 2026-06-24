import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',   // necessário para expor fora do container
    port: 5173,
    watch: {
      // Obrigatório no Windows + Docker: o inotify não funciona
      // em volumes montados via WSL/Hyper-V, então usamos polling.
      usePolling: true,
      interval: 300,    // ms — aumente se o CPU subir demais
    },
  },
})
