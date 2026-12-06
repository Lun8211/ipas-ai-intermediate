import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/');
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(norm)) {
            return 'react-vendor';
          }
          if (norm.includes('@firebase/firestore') || norm.includes('/firebase/firestore')) {
            return 'firebase-firestore';
          }
          if (norm.includes('@firebase/auth') || norm.includes('/firebase/auth')) {
            return 'firebase-auth';
          }
          if (norm.includes('@firebase/app-check') || norm.includes('/firebase/app-check')) {
            return 'firebase-app-check';
          }
          if (norm.includes('@firebase/') || norm.includes('/node_modules/firebase/')) {
            return 'firebase-core';
          }
          if (norm.includes('/node_modules/lucide-react/')) {
            return 'icons-vendor';
          }
          if (
            norm.includes('/src/data/l21Questions') ||
            norm.includes('/src/data/l22Questions') ||
            norm.includes('/src/data/l23Questions')
          ) {
            return 'data-questions';
          }
          if (
            norm.includes('/src/data/studyGuide') ||
            norm.includes('/src/data/flashcards') ||
            norm.includes('/src/data/quests')
          ) {
            return 'data-study';
          }
          return undefined;
        }
      }
    }
  }
});
