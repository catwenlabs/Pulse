import type { TextareaHTMLAttributes } from 'react'

import { cn } from '../../lib/utils'

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'textarea min-h-24 w-full resize-y bg-base-100 text-base-content placeholder:text-base-content/45',
        className,
      )}
      {...props}
    />
  )
}
