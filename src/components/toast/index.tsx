import { Toaster } from "sonner";
import styles from "./toaster.module.css"

import { Iconify } from "../icon";
export default function Toast() {

  return (
    <div className={styles['sonner-toast']}>
      <Toaster
        // position="top-right"
        position="top-center"
        theme='light'
        toastOptions={{
          duration: 3000,
          style: {
            backgroundColor: 'var(--colors-background-paper)',
          },
          classNames: {
            toast: "rounded-lg border-0",
            description: "text-xs text-current/45",
            content: "flex-1 ml-2",
            icon: "flex items-center justify-center px-4 rounded-lg",
            success: "bg-success/10",
            error: "bg-error/10",
            warning: "bg-warning/10",
            info: "bg-info/10",
          },
        }}
        icons={{
          success: (
            <div className="p-2 bg-success/10 rounded-lg">
              <Iconify icon="ix:success-filled" size={24} color="var(--colors-palette-success-default)" />
            </div>
          ),
          error: (
            <div className="p-2 bg-error/10 rounded-lg">
              <Iconify icon="ix:error-filled" size={24} color="var(--colors-palette-error-default)" />
            </div>
          ),
          warning: (
            <div className="p-2 bg-warning/10 rounded-lg">
              <Iconify icon="ix:alarm-filled" size={24} color="var(--colors-palette-warning-default)" />
            </div>
          ),
          info: (
            <div className="p-2 bg-info/10 rounded-lg">
              <Iconify icon="ix:info-filled" size={24} color="var(--colors-palette-info-default)" />
            </div>
          ),
          loading: (
            <div className="p-2 bg-gray-400/10 text-gray-400 rounded-lg">
              <Iconify icon="svg-spinners:6-dots-scale-middle" size={24} speed={3} />
            </div>
          ),
        }}
        expand
      />
    </div>
  );
}
