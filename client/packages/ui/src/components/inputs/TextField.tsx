import { Field } from '@base-ui/react/field';
import { cva } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Input, type InputProps } from './Input';

const labelVariants = cva('text-primary', {
  variants: {
    size: {
      large: 'text-label',
      medium: 'text-label-sm'
    }
  },
  defaultVariants: {
    size: 'large'
  }
});

type TextFieldProps = InputProps & {
  label: ReactNode;
  /** Class names for the wrapper that holds the label and the input. */
  rootClassName?: string;
};

/** A labelled input; the label is linked to the input. */
function TextField({ label, size, rootClassName, ...props }: TextFieldProps) {
  return (
    <Field.Root
      data-slot="text-field"
      disabled={props.disabled}
      className={cn('flex w-full flex-col gap-1.5', rootClassName)}
    >
      <Field.Label className={labelVariants({ size })}>{label}</Field.Label>
      <Input size={size} {...props} />
    </Field.Root>
  );
}

export { TextField, type TextFieldProps };
