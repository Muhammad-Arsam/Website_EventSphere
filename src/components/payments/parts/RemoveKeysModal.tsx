'use client';

import { Loader2, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { BUTTON_DANGER, BUTTON_OUTLINE } from '../paymentTheme';

interface Props {
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// "Are you sure?" window (replaces the plain browser confirm box).
export default function RemoveKeysModal({ loading, onConfirm, onClose }: Props) {
  // Do not close the window while the request is running
  const close = () => {
    if (!loading) onClose();
  };

  return (
    <Modal isOpen onClose={close} className="m-4 max-w-[460px] p-6 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
          <Trash2 className="h-7 w-7" />
        </span>
        <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">Remove Safepay keys?</h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Buyers will not be able to pay for your paid events until you add new keys.
        </p>

        <div className="mt-6 flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <button type="button" onClick={close} disabled={loading} className={`${BUTTON_OUTLINE} sm:min-w-32`}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={loading} className={`${BUTTON_DANGER} sm:min-w-40`}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Removing…' : 'Remove keys'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
