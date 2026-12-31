import { Toaster as SonnerToaster, type ToasterProps } from 'sonner'

export function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      closeButton
      position="top-right"
      richColors
      toastOptions={{
        classNames: {
          toast: 'font-sans rounded-box border-base-300 bg-base-100 text-base-content shadow-lg',
          title: 'text-sm font-semibold',
          description: 'text-sm text-base-content/70',
          closeButton: 'border-base-300 bg-base-100 text-base-content/70 hover:text-base-content',
        },
      }}
      {...props}
    />
  )
}
