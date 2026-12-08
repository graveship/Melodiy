import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/*
 * tailwind-merge only knows Tailwind's default scale. Extended the custom classes
 * created in styles.css so tailwind merge doesn't conflict between text size and text colour
 */

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        // Display / headings / brand
        'display-collection',
        'display-hero',
        'display-artist',
        'display-avatar-lg',
        'display-marketing',
        'display-collection-long',
        'display-avatar',
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'section',
        'logo-lg',
        'logo',
        'logo-sm',
        // Body
        'title',
        'body-strong',
        'body-long',
        'body',
        'body-sm',
        'tabular',
        'caption-lg',
        'caption',
        // Labels & buttons
        'button-lg',
        'button',
        'button-sm',
        'label-lg',
        'menu',
        'label',
        'label-sm',
        'label-xs',
        'label-xs-semi',
        // Overlines, tags, icons
        'overline',
        'overline-table',
        'tag',
        'tag-sm',
        'icon'
      ],
      shadow: [
        'artwork',
        'now-playing',
        'modal',
        'menu',
        'toast',
        'avatar',
        'profile',
        'popover',
        'app-frame'
      ],
      blur: ['backdrop']
    }
  }
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
