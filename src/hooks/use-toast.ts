import { toast as sonnerToast } from "sonner";

export const useToast = () => {
  return {
    toast: ({
      title,
      description,
      variant = "default",
      ...props
    }: {
      title?: string;
      description?: string;
      variant?: "default" | "destructive";
      action?: React.ReactNode;
    }) => {
      if (variant === "destructive") {
        sonnerToast.error(title, {
          description,
          ...props,
        });
      } else {
        sonnerToast(title, {
          description,
          ...props,
        });
      }
    },
  };
};

export { sonnerToast as toast };
