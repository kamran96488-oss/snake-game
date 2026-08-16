import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// IMPORTANT: replace REPO_NAME below with your actual GitHub repository
// name (the part after github.com/username/ in your repo URL).
// Example: if your repo is github.com/kamran/snake-game -> base: '/snake-game/'
// Exception: if your repo is named "yourusername.github.io", use base: '/'
export default defineConfig({
  plugins: [react()],
  base: '/REPO_NAME/',
});
