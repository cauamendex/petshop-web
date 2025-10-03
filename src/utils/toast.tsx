// utils/toast.tsx
import { toast } from 'sonner';
import { CheckCircle, XCircle } from 'lucide-react';

export const showSuccessToast = (message: string) => {
  toast.custom(() => (
    <div className="bg-green-600 text-white px-6 py-3 rounded-md shadow-md flex items-center gap-3 font-semibold">
      <CheckCircle className="h-5 w-5 text-white" />
      {message}
    </div>
  ), {
    duration: 3000,
    position: 'top-center',
  });
};

export const showErrorToast = (message: string) => {
  toast.custom(() => (
    <div className="bg-red-600 text-white px-6 py-3 rounded-md shadow-md flex items-center gap-3 font-semibold">
      <XCircle className="h-5 w-5 text-white" />
      {message}
    </div>
  ), {
    duration: 4000,
    position: 'top-center',
  });
};
