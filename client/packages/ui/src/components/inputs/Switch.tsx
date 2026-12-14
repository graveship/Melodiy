import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import { cn } from '#/lib/utils.ts';

type SwitchProps = SwitchPrimitive.Root.Props;

function Switch({ className, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'inline-flex h-6.5 w-11 shrink-0 cursor-pointer items-center rounded-full bg-track-off p-0.75 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus data-checked:bg-track-on data-disabled:pointer-events-none data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="size-5 rounded-full bg-knob transition-transform data-checked:translate-x-4.5"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch, type SwitchProps };
