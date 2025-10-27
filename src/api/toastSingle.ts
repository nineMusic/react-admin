// httpToast.ts
import { toast } from 'sonner';

type ToastOpts = Parameters<typeof toast.error>[1];

export const toastHttpError = {
  error(msg: string, opts?: ToastOpts) {
    return toast.error(msg, { id: 'http-error', duration: 3000, ...opts });
  },
  // 需要的话还能加 success/loading 等
  // success(...) { ... }
};
