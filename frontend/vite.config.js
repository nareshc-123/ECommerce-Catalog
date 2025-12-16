import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Auth Service
      '/auth': {
        target: 'http://localhost:9090',
        changeOrigin: true,
        secure: false,
      },
      // Product Service (ADD THIS)
      '/products': {
        target: 'http://localhost:9090', // Ensure this port is correct for Products
        changeOrigin: true,
        secure: false,
      },
      // Order Service (ADD THIS)
      '/orders': {
        target: 'http://localhost:9090', // Ensure this port is correct for Orders
        changeOrigin: true,
        secure: false,
      },
    },
  },
})