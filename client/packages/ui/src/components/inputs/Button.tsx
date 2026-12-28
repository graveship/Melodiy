import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { ProgressActivity } from '@material-symbols-svg/react/rounded';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '#/lib/utils.ts';

const buttonVariants = cva(
  'group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-5',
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
      },
      // Loading is disabled, but keeps full contrast and an 18px spinner.
      loading: {
        true: 'data-disabled:opacity-100 [&_svg]:size-4.5',
        false: ''
      }
    },
    compoundVariants: [
      { variant: 'primary', loading: true, className: 'bg-accent-busy' },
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
  Omit<VariantProps<typeof buttonVariants>, 'loading'> & {
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
    /**
     * Shows a spinning icon in place of `leadingIcon` and blocks clicks while an action runs.
     * The button keeps its focus, so a submit button doesn't lose it mid-submit.
     */
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  leadingIcon,
  trailingIcon,
  loading = false,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, loading, className }))}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled ?? loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <ProgressActivity className="animate-spin" /> : leadingIcon}
      {children}
      {trailingIcon}
    </ButtonPrimitive>
  );
}

export { Button, type ButtonProps, buttonVariants };
