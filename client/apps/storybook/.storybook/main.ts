import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineMain } from '@storybook/react-vite/node';
import tailwindcss from '@tailwindcss/vite';
import { mergeConfig } from 'vite';

// Needed in monorepos so Storybook resolves addons from this package's node_modules
function getAbsolutePath(value: string) {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

export default defineMain({
  framework: getAbsolutePath('@storybook/react-vite'),
  stories: ['../../../packages/*/src/**/*.mdx', '../../../packages/*/src/**/*.stories.@(ts|tsx)'],
  // The web app's artwork, so stories can show real covers at the same URLs (/collage/…)
  staticDirs: [{ from: '../../web/public/collage', to: '/collage' }],
  addons: [
    getAbsolutePath('@storybook/addon-a11y'),
    getAbsolutePath('@storybook/addon-docs'),
    getAbsolutePath('@storybook/addon-vitest')
  ],
  async viteFinal(config) {
    return mergeConfig(config, {
      plugins: [tailwindcss()]
    });
  }
});
