import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import type { ComponentProps } from 'react'

import { cn } from '../../lib/utils'

export const DropdownMenu = DropdownMenuPrimitive.Root
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger

export function DropdownMenuContent({
  className,
  sideOffset = 4,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        className={cn(
          'menu z-50 min-w-48 overflow-hidden rounded-box border border-base-300 bg-base-100 p-1.5 text-base-content shadow-xl outline-none',
          className,
        )}
        sideOffset={sideOffset}
        align="end"
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

export function DropdownMenuItem({
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Item>) {
  return (
    <DropdownMenuPrimitive.Item
      className={cn(
        'relative flex min-h-10 cursor-pointer select-none items-center rounded-field px-3 py-2 text-sm leading-5 outline-none transition-colors data-[disabled]:pointer-events-none data-[highlighted]:bg-base-200 data-[highlighted]:text-base-content data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    />
  )
}
