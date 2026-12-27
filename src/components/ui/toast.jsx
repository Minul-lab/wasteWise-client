"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const MAX_VISIBLE_TOASTS = 4;
const DEFAULT_DURATION_MS = 4500;
const MIN_DURATION_MS = 1500;

const TOAST_VARIANTS = {
  success: {
    icon: CheckCircle2,
    role: "status",
    containerClass: "border-[#b7deb1] bg-[#f4fbf3]",
    iconClass: "text-[#064B32]",
    titleClass: "text-[#064B32]",
  },
  error: {
    icon: AlertCircle,
    role: "alert",
    containerClass: "border-red-200 bg-red-50",
    iconClass: "text-red-600",
    titleClass: "text-red-800",
  },
  info: {
    icon: Info,
    role: "status",
    containerClass: "border-[#cfe0d2] bg-white",
    iconClass: "text-[#064B32]",
    titleClass: "text-[#14251C]",
  },
};

let toastSequence = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((input) => {
    const toast = typeof input === "string" ? { message: input } : input || {};
    const message = String(toast.message || "").trim();
    if (!message) return null;

    toastSequence += 1;
    const id = toastSequence;
    const variant = ["success", "error", "info"].includes(toast.variant)
      ? toast.variant
      : "info";
    const title = String(toast.title || "").trim();
    const duration = Number.isFinite(toast.duration)
      ? Math.max(MIN_DURATION_MS, toast.duration)
      : DEFAULT_DURATION_MS;

    setToasts((prev) => [
      ...prev.slice(-(MAX_VISIBLE_TOASTS - 1)),
      { id, variant, title, message },
    ]);

    const timer = window.setTimeout(() => {
      timersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, duration);
    timersRef.current.set(id, timer);
    return id;
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const toast = useMemo(() => {
    const create = (variant) => (input, options = {}) =>
      showToast({
        ...(typeof input === "string" ? { message: input } : input || {}),
        ...options,
        variant,
      });

    return {
      show: showToast,
      success: create("success"),
      error: create("error"),
      info: create("info"),
    };
  }, [showToast]);

  const value = useMemo(
    () => ({ toast, dismissToast }),
    [toast, dismissToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[100] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:items-start sm:px-0"
      >
        {toasts.map((item) => {
          const variant = TOAST_VARIANTS[item.variant] || TOAST_VARIANTS.info;
          const Icon = variant.icon;

          return (
            <div
              key={item.id}
              role={variant.role}
              className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border p-3.5 shadow-lg shadow-[#064B32]/10 sm:w-88 sm:max-w-[24rem] ${variant.containerClass}`}
            >
              <Icon
                size={18}
                aria-hidden="true"
                className={`mt-0.5 shrink-0 ${variant.iconClass}`}
              />
              <div className="min-w-0 flex-1">
                {item.title && (
                  <p className={`text-sm font-bold ${variant.titleClass}`}>
                    {item.title}
                  </p>
                )}
                <p
                  className={`text-sm leading-relaxed break-words ${
                    item.title ? "mt-0.5 text-[#42584a]" : "text-[#14251C]"
                  }`}
                >
                  {item.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Dismiss notification"
                className="-mt-0.5 -mr-0.5 shrink-0 rounded-lg p-1 text-[#53665a] transition hover:bg-black/5 hover:text-[#14251C]"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside a ToastProvider.");
  }
  return context;
}
