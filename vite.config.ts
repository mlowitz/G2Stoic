import { defineConfig } from 'vite';

// The Even app loads the package from its own root, so assets need relative paths.
export default defineConfig({ base: './' });
