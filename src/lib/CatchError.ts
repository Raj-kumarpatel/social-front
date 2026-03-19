import axios from 'axios';
import { toast, type ToastPosition } from 'react-toastify';

const CatchError = (err: unknown, position: ToastPosition = 'top-center') => {
  if (axios.isAxiosError(err)) {
    const message =
      err.response?.data?.message  || err.message || 'Request Failed';
     return toast.error(message, { position });
  }
  if (err instanceof Error) return toast.error(err.message, { position });

  return toast.error('Network error', { position });
};

export default CatchError;
