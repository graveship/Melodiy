// Brings Vite's types (the './styles.css' import) into every package whose stories import this file
/// <reference types="vite/client" />
/*
 * Shared Storybook preview (CSF Factories).
 *
 * Prevents Cirular Dependency Reference
 */
// Exposed as "@melodiy/storybook-preview/preview": Storybook only accepts a CSF Factories import
// whose path ends in "/preview".
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
import './styles.css';

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    layout: 'centered',
    controls: {
      expanded: true,
      matchers: { color: /(background|color)$/i, date: /Date$/i }
    },
    backgrounds: {
      options: {
        app: { name: 'App', value: '#0c0c10' }, // --neutral-950
        card: { name: 'Card', value: '#15151b' } // --neutral-900
      }
    }
  },
  initialGlobals: {
    backgrounds: { value: 'app' }
  }
});
