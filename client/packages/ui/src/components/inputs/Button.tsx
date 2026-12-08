import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'group/button inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus data-disabled:pointer-events-none data-disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-on-accent hover:bg-accent-hover',
        outline: '',
        ghost: '',
        inverse: '',
        tonal: '',
        danger: ''
      },
      size: {
        small: 'h-9 px-4 rounded-full text-button-sm',
        medium: 'h-11 px-5.5 rounded-full text-button',
        large: 'h-11.5 px-6 rounded-3xl text-button'
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'small'
    }
  }
);

function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
