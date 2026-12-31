import type { InputHTMLAttributes } from 'react'

import { cn } from '../../lib/utils'

export function Input({ className, type, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        'input w-full bg-base-100 text-base-content placeholder:text-base-content/45',
        className,
      )}
      {...props}
    />
  )
}
