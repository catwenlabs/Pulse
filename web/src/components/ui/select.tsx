import type { SelectHTMLAttributes } from 'react'

import { cn } from '../../lib/utils'

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'select w-full bg-base-100 text-base-content',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}
