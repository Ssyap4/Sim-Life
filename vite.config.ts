import { defineConfig } from 'vite';

export default defineConfig({
  // Keep the installed Android shell compatible with older Chromium WebView.
  build: { target: ['chrome100', 'safari16.4', 'firefox114'], cssCodeSplit: false, modulePreload: false, manifest: true },
  server: {
    host: '0.0.0.0',
    port: 5175,
    strictPort: true,
    proxy: {
      '/sync': {
        target: 'ws://127.0.0.1:' + Number(process.env.PORT || 3111),
        ws: true,
        changeOrigin: false,
      },
    },
  },
});
