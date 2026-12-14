import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '#/lib/utils.ts';

const logoVariants = cva('font-display text-primary', {
  variants: {
    size: {
      small: 'text-logo-sm',
      medium: 'text-logo',
      large: 'text-logo-lg'
    }
  },
  defaultVariants: {
    size: 'medium'
  }
});

type LogoProps = useRender.ComponentProps<'span'> & VariantProps<typeof logoVariants>;

/**
 * The melodiy wordmark. Renders a `<span>`; pass `render` to make it something else,
 * such as a router link: `<Logo render={<Link to="/" />} />`.
 */
function Logo({ className, size, render, children = 'melodiy', ...props }: LogoProps) {
  return useRender({
    defaultTagName: 'span',
    render,
    props: mergeProps<'span'>({ className: cn(logoVariants({ size }), className), children }, props)
  });
}

export { Logo, type LogoProps, logoVariants };
