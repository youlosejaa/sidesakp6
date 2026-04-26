"use client";

import { Badge } from "@/components/ui/badge";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  FileCheck,
  PackageCheck,
} from "lucide-react";

type Status =
  | "submitted"
  | "verified"
  | "rejected"
  | "in_process"
  | "completed"
  | "collected";

const statusConfig: Record<
  Status,
  { label: string; color: string; icon: React.ReactNode }
> = {
  submitted: {
    label: "Diajukan",
    color: "bg-amber-100 text-amber-700 hover:bg-amber-100",
    icon: <Clock className="h-3 w-3" />,
  },
  verified: {
    label: "Diverifikasi",
    color: "bg-blue-100 text-blue-700 hover:bg-blue-100",
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  rejected: {
    label: "Ditolak",
    color: "bg-red-100 text-red-700 hover:bg-red-100",
    icon: <XCircle className="h-3 w-3" />,
  },
  in_process: {
    label: "Diproses",
    color: "bg-orange-100 text-orange-700 hover:bg-orange-100",
    icon: <AlertCircle className="h-3 w-3" />,
  },
  completed: {
    label: "Selesai",
    color: "bg-green-100 text-green-700 hover:bg-green-100",
    icon: <FileCheck className="h-3 w-3" />,
  },
  collected: {
    label: "Diambil",
    color: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
    icon: <PackageCheck className="h-3 w-3" />,
  },
};

interface StatusBadgeProps {
  status: string;
  showIcon?: boolean;
}

export function StatusBadge({ status, showIcon = true }: StatusBadgeProps) {
  const config = statusConfig[status as Status] || {
    label: status,
    color: "bg-gray-100 text-gray-700",
    icon: <Loader2 className="h-3 w-3" />,
  };

  return (
    <Badge className={`${config.color} font-medium gap-1`}>
      {showIcon && config.icon}
      {config.label}
    </Badge>
  );
}
