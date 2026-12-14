import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '#/lib/utils.ts';

const buttonVariants = cva(
  'group/button inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-5',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-on-accent hover:bg-accent-hover',
        outline: 'border border-control text-primary hover:bg-surface-hover',
        ghost: 'text-secondary hover:bg-surface-hover hover:text-primary',
        inverse: 'bg-surface-inverse text-inverse hover:bg-surface-inverse/90',
        tonal: 'bg-surface-hover text-primary hover:bg-surface-hover-strong',
        danger: 'border border-focus text-accent hover:bg-accent-wash'
      },
      size: {
        small: 'h-9 px-4 rounded-full text-button-sm [&_svg]:size-4.5',
        medium: 'h-11 px-5.5 rounded-full text-button',
        large: 'h-11.5 px-6 rounded-3xl text-button'
      }
    },
    compoundVariants: [
      // Small secondary styles use the lighter Label/Strong 13 text style.
      {
        size: 'small',
        variant: ['outline', 'ghost', 'tonal', 'danger'],
        className: 'text-label'
      }
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'small'
    }
  }
);

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
  };

function Button({
  className,
  variant,
  size,
  leadingIcon,
  trailingIcon,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </ButtonPrimitive>
  );
}

export { Button, type ButtonProps, buttonVariants };
