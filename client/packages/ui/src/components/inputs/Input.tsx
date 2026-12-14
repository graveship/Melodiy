import { Input as InputPrimitive } from '@base-ui/react/input';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '#/lib/utils.ts';

const inputVariants = cva(
  'w-full min-w-0 border border-input bg-surface-muted text-body text-primary transition-colors outline-none placeholder:text-placeholder focus:not-data-invalid:border-focus data-invalid:border-error data-invalid:bg-surface-error data-disabled:pointer-events-none data-disabled:opacity-50',
  {
    variants: {
      size: {
        large: 'h-11.5 px-3.5 rounded-3xl',
        medium: 'h-10.5 px-3 rounded-2xl'
      }
    },
    defaultVariants: {
      size: 'large'
    }
  }
);

type InputProps = Omit<InputPrimitive.Props, 'size'> & VariantProps<typeof inputVariants>;

/** A bare text input. Use `TextField` when it needs a visible label. */
function Input({ className, size, ...props }: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(inputVariants({ size, className }))}
      {...props}
    />
  );
}

export { Input, type InputProps, inputVariants };
