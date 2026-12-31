import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef, type ButtonHTMLAttributes } from 'react'

import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'btn font-semibold',
  {
    variants: {
      variant: {
        default: 'btn-primary',
        secondary: 'btn-outline border-base-300 bg-base-100 text-base-content hover:bg-base-200 hover:border-base-300',
        destructive: 'btn-error',
        ghost: 'btn-ghost text-base-content/75 hover:text-base-content',
      },
      size: {
        default: 'btn-md',
        icon: 'btn-square btn-md',
        sm: 'btn-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  unstyled?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, unstyled, ...props }, ref) => (
    <button
      ref={ref}
      className={unstyled ? className : cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
)
Button.displayName = 'Button'

export { buttonVariants }
