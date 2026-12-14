import { Field } from '@base-ui/react/field';
import { ErrorFill } from '@material-symbols-svg/react/rounded';
import { cva } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '#/lib/utils.ts';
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
  /**
   * Defaults to true when `error` is set.
   * leave `error` on sibling fields that share one message blank.
   */
  invalid?: boolean;
  /** The error message under the input. */
  error?: ReactNode;
  /** Class names for the wrapper that holds the label and the input. */
  rootClassName?: string;
};

/** A labelled input; the label is linked to the input. */
function TextField({
  label,
  size,
  error,
  invalid = Boolean(error),
  rootClassName,
  className,
  ...props
}: TextFieldProps) {
  const isMedium = size === 'medium';

  return (
    <Field.Root
      data-slot="text-field"
      disabled={props.disabled}
      invalid={invalid}
      className={cn('flex w-full flex-col gap-1.5', rootClassName)}
    >
      <Field.Label className={labelVariants({ size })}>{label}</Field.Label>
      <div className="relative">
        <Input
          size={size}
          // Leaves room for the error icon: its size plus an 8px gap.
          className={cn(invalid && (isMedium ? 'pr-9.5' : 'pr-10'), className)}
          {...props}
        />
        {invalid && (
          <ErrorFill
            aria-hidden
            className={cn(
              'pointer-events-none absolute top-1/2 size-4.5 -translate-y-1/2 text-error',
              isMedium ? 'right-3' : 'right-3.5'
            )}
          />
        )}
      </div>
      {invalid && error && (
        // TODO: see if this matches tanstack forms error handling
        <Field.Error match className="text-caption-lg text-error">
          {error}
        </Field.Error>
      )}
    </Field.Root>
  );
}

export { TextField, type TextFieldProps };
