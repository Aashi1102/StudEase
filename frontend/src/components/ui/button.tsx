import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-white shadow-soft hover:bg-accent-dark',
        outline: 'border border-line bg-white/80 text-ink hover:border-accent/50 hover:bg-sand',
        ghost: 'text-ink-600 hover:bg-sand hover:text-ink',
        danger: 'bg-clay text-white hover:bg-[#7E2E20]',
        quiet: 'text-accent hover:bg-accent-soft',
        pill: 'bg-leaf text-white hover:bg-[#266A3B]',
      },
      size: {
        sm: 'h-9 px-4 text-[13px]',
        md: 'h-11 px-5',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles>;

export function Button({ className, variant, size, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}
