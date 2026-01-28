import React from 'react';
import { CheckCircle, Trash2, Send, X } from 'lucide-react';

const ToastNotification = ({ type, title, message }) => {
  // Configurare stiluri în funcție de tip
  const styles = {
    create: {
      border: "border-l-emerald-500",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-500",
      Icon: CheckCircle,
    },
    delete: {
      border: "border-l-rose-500",
      iconBg: "bg-rose-500/10",
      iconColor: "text-rose-500",
      Icon: Trash2,
    },
    send: {
      border: "border-l-indigo-500",
      iconBg: "bg-indigo-500/10",
      iconColor: "text-indigo-500",
      Icon: Send,
    }
  };

  const currentStyle = styles[type] || styles.create;
  const { Icon } = currentStyle;

  return (
    <div className={`relative flex items-start gap-4 pt-4 pb-4 pl-4  ${currentStyle.border} border-l-4 rounded-r-lg h-full`}>
      {/* Iconița cu fundal subtil */}
      <div className={`p-2 rounded-full ${currentStyle.iconBg} ${currentStyle.iconColor} flex-shrink-0 mt-0.5`}>
        <Icon size={18} />
      </div>

      {/* Textul */}
      <div className="flex-1 mr-2">
        <h4 className="text-sm font-semibold text-foreground leading-tight mb-1">
          {title}
        </h4>
        <p className="text-xs text-muted-foreground leading-snug">
          {message}
        </p>
      </div>
    </div>
  );
};

export default ToastNotification;