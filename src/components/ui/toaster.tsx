import { useToast } from "@/hooks/use-toast";
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(({ id, title, description, action, ...props }) => (
        <Toast
          key={id}
          className="relative bg-transparent border-none text-white shadow-none pointer-events-auto mx-auto flex justify-center"
        >
          <div className="grid gap-2 text-center w-full max-w-[90vw] sm:max-w-[400px] md:max-w-[600px] lg:max-w-[800px]">
            {title && (
              <ToastTitle className="text-white text-xl sm:text-2xl md:text-3xl font-semibold tracking-wide drop-shadow-md break-words">
                {title}
              </ToastTitle>
            )}
            {description && (
              <ToastDescription className="text-white/90 text-sm sm:text-base md:text-lg drop-shadow-sm break-words">
                {description}
              </ToastDescription>
            )}
          </div>
          {action}
          <ToastClose className="hidden" />
        </Toast>
      ))}

      <ToastViewport
        className="fixed left-1/2 top-[15%] -translate-x-1/2 flex flex-col items-center space-y-3 p-4 z-[100] w-full sm:w-auto pointer-events-none"
      />
    </ToastProvider>
  );
}
