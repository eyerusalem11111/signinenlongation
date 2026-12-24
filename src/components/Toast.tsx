import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { getLocalizedToastMessage, getLocalizedToastTitle } from '../data/dashboardLocalization';
import { SupportedLanguage } from '../types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  title?: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  language?: SupportedLanguage | string;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss, language = 'en' }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 left-2 right-2 sm:left-auto sm:right-5 z-50 flex flex-col gap-2.5 w-auto sm:w-full max-w-[calc(100vw-1rem)] sm:max-w-md pointer-events-none px-1 sm:px-0">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isRoyalSolid =
          toast.message === 'Section link copied' ||
          toast.title === 'Section Link Copied' ||
          toast.message === 'Desk link copied' ||
          toast.title === 'Desk Link Copied' ||
          toast.message === 'Deleted permanently' ||
          toast.title === 'Deleted Permanently';
        const localizedMsg = getLocalizedToastMessage(toast.message, language);
        const localizedTitle = getLocalizedToastTitle(toast.title, language);

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3.5 p-4 rounded-2xl shadow-xl border-2 transition-all transform translate-y-0 ${
              isRoyalSolid
                ? 'bg-[#004AAD] border-white text-white'
                : 'bg-white border-[#004AAD] text-[#004AAD]'
            }`}
          >
            <div
              className={`mt-0.5 shrink-0 p-1.5 rounded-xl shadow-xs ${
                isRoyalSolid ? 'bg-white text-[#004AAD]' : 'bg-[#004AAD] text-white'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-current" />
              ) : isError ? (
                <AlertCircle className="w-4 h-4 text-current" />
              ) : (
                <Info className="w-4 h-4 text-current" />
              )}
            </div>

            <div className="flex-1">
              {localizedTitle && (
                <h4
                  className={`text-xs font-black uppercase tracking-wider mb-0.5 ${
                    isRoyalSolid ? 'text-white' : 'text-[#004AAD]'
                  }`}
                >
                  {localizedTitle}
                </h4>
              )}
              <p
                className={`text-xs font-semibold leading-relaxed ${
                  isRoyalSolid ? 'text-white' : 'text-[#004AAD]'
                }`}
              >
                {localizedMsg}
              </p>
            </div>

            <button
              onClick={() => onDismiss(toast.id)}
              className={`p-1 rounded-lg transition-colors cursor-pointer ${
                isRoyalSolid
                  ? 'bg-[#004AAD] text-white hover:bg-white hover:text-[#004AAD]'
                  : 'hover:bg-white text-[#004AAD] hover:text-[#004AAD]'
              }`}
              title="Close notification"
            >
              <X className="w-4 h-4 text-current" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
