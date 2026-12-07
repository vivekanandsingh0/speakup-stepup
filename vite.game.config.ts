import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

/**
 * Dedicated Vite config for building the standalone offline Stage B game
 * into public/game.html + public/game-assets/ and running Vitest unit tests.
 */
export default defineConfig({
  base: './',
  publicDir: false,
  build: {
    outDir: 'public',
    emptyOutDir: false,
    assetsDir: 'game-assets',
    rollupOptions: {
      input: {
        game: resolve(__dirname, 'game.html')
      }
    }
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts']
  }
});
