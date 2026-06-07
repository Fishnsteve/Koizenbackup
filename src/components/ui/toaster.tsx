import { useToast } from "@/hooks/use-toast";
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";
export function Toaster() {
  const {
    toasts
  } = useToast();
  return <ToastProvider>
      {toasts.map(({
      id,
      title,
      description,
      action,
      ...props
    }) => <Toast key={id} className="relative max-w-[900vw] sm:max-w-[480px] bg-transparent border-none text-white shadow-none items-center justify-center mx-auto">
          <div className="grid gap-2 text-center w-max">
            {title && <ToastTitle className="text-white text-2xl sm:text-3xl font-semibold tracking-wide drop-shadow-md">
                {title}
              </ToastTitle>}
            {description && <ToastDescription className="text-white/90 text-base sm:text-lg drop-shadow-sm">
                {description}
              </ToastDescription>}
          </div>
          {action}
          <ToastClose className="hidden" />
        </Toast>)}

      <ToastViewport className="fixed left-1/2 top-[75%] -translate-x-1/2 -translate-y-1/2 z-[100] w-full flex flex-col items-center space-y-2 p-4 pointer-events-none" />
    </ToastProvider>;
}