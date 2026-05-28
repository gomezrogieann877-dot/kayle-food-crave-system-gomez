import { useEffect } from "react";
import { CheckCircle, AlertTriangle, Info, X } from "lucide-react";
import { useApp } from "../context/AppContext";

export function Toast() {
  const { toast, hideToast } = useApp();

  useEffect(() => {
    if (!toast) return;
  }, [toast]);

  if (!toast) return null;

  const bgStyles = {
    success: "bg-emerald-50 border-emerald-500 text-emerald-800",
    error: "bg-rose-50 border-rose-500 text-rose-800",
    info: "bg-amber-50 border-amber-500 text-amber-800",
  };

  const Icon = {
    success: CheckCircle,
    error: AlertTriangle,
    info: Info,
  }[toast.type];

  return (
    <div
      id="global-toast"
      className="fixed bottom-6 right-6 z-50 flex items-center p-4 min-w-[300px] border-l-4 shadow-xl rounded-r-lg bg-white/95 backdrop-blur-md animate-fade-in transition-all gap-3"
    >
      <div className={`p-1.5 rounded-full ${bgStyles[toast.type]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 text-sm font-medium pr-4">
        {toast.message}
      </div>
      <button
        id="toast-close"
        onClick={hideToast}
        className="text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
