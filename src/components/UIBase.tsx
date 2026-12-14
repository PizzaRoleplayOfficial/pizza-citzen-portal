import React from "react";
import { CheckCircle2, Clock, XCircle, AlertTriangle } from "lucide-react";
import { VehicleStatus } from "../types";
import { parseUTCDate } from "../utils/helpers";
import { PortalGlassSelect } from "./PortalGlass";

export const StatusBadge = ({
  status,
  reason,
  tempExpiresAt,
}: {
  status: VehicleStatus;
  reason?: string;
  tempExpiresAt?: string;
}) => {
  let resolvedStatus: string = status;
  if (status === "temp_approved" && tempExpiresAt && parseUTCDate(tempExpiresAt) < new Date()) {
    resolvedStatus = "temp_expired";
  }

  const configs: Record<string, { icon: React.ComponentType<{ size?: number }>; color: string; bg: string; border: string; text: string }> = {
    approved: {
      icon: CheckCircle2,
      color: "var(--success)",
      bg: "var(--success-bg)",
      border: "rgba(45, 106, 79, 0.25)",
      text: "承認済",
    },
    approved_warning: {
      icon: AlertTriangle,
      color: "#d97706",
      bg: "rgba(245, 158, 11, 0.14)",
      border: "rgba(245, 158, 11, 0.3)",
      text: "非推奨承認",
    },
    pending: {
      icon: Clock,
      color: "var(--pending)",
      bg: "var(--pending-bg)",
      border: "rgba(251, 191, 36, 0.25)",
      text: "審査中",
    },
    rejected: {
      icon: XCircle,
      color: "var(--error)",
      bg: "var(--error-bg)",
      border: "rgba(239, 68, 68, 0.28)",
      text: "却下",
    },
    temp_approved: {
      icon: Clock,
      color: "#d97706",
      bg: "rgba(245, 158, 11, 0.14)",
      border: "rgba(245, 158, 11, 0.3)",
      text: "仮承認",
    },
    temp_expired: {
      icon: XCircle,
      color: "var(--error)",
      bg: "var(--error-bg)",
      border: "rgba(239, 68, 68, 0.28)",
      text: "期限切れ",
    },
  };

  const config = configs[resolvedStatus] || configs.pending;
  const { icon: Icon, color, bg, border, text } = config;

  let remainingText = "";
  if (resolvedStatus === "temp_approved" && tempExpiresAt) {
    const diffMs = parseUTCDate(tempExpiresAt).getTime() - new Date().getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    remainingText = diffDays > 0 ? ` 残${diffDays}日` : " 今日まで";
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <span
        className="portal-tabular"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          color,
          background: bg,
          border: `1px solid ${border}`,
          borderRadius: "999px",
          padding: "3px 10px",
          fontSize: "0.75rem",
          fontWeight: 700,
          width: "fit-content",
          whiteSpace: "nowrap",
        }}
      >
        <Icon size={13} />
        {text}{remainingText}
      </span>
      {(resolvedStatus === "rejected" || resolvedStatus === "approved_warning") && reason && (
        <span
          style={{
            fontSize: "0.75rem",
            color: resolvedStatus === "rejected" ? "var(--error)" : "#d97706",
            paddingLeft: "6px",
          }}
        >
          {resolvedStatus === "rejected" ? "理由:" : "非推奨理由:"} {reason}
        </span>
      )}
    </div>
  );
};

export const parseImages = (data?: string | null): any[] => {
  if (!data) return [];
  if (data.startsWith("[")) {
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }
  return [data];
};

export const getImageUrl = (img: any): string => {
  if (!img) return "";
  if (typeof img === "string") return img;
  return img.high || img.low || img.highUrl || "";
};

export const CustomSortDropdown = ({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (val: string) => void;
  options: { id: string; label: string }[];
}) => {
  return (
    <PortalGlassSelect
      ariaLabel="並び替え"
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
      options={options.map((o) => ({ value: o.id, label: o.label }))}
      className="!w-auto min-w-[148px] [&_button]:!h-10 [&_button]:!text-[13px]"
    />
  );
};
