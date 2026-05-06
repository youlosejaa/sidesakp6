"use client";

import { Badge } from "@/components/ui/badge";
import {
  Clock,
  CheckCircle2,
  Loader2,
  FileCheck2,
  PackageCheck,
  XCircle,
} from "lucide-react";

const statusConfig = {
  submitted: {
    label: "Diajukan",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    icon: Clock,
  },
  verified: {
    label: "Terverifikasi",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: CheckCircle2,
  },
  "in_process": {
    label: "Diproses",
    color: "bg-orange-100 text-orange-800 border-orange-200",
    icon: Loader2,
  },
  completed: {
    label: "Selesai",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: FileCheck2,
  },
  collected: {
    label: "Diambil",
    color: "bg-emerald-100 text-emerald-800 border-emerald-200",
    icon: PackageCheck,
  },
  rejected: {
    label: "Ditolak",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: XCircle,
  },
} as const;

interface StatusBadgeProps {
  status: keyof typeof statusConfig;
  showIcon?: boolean;
  className?: string;
}

export function StatusBadge({ status, showIcon = true, className = "" }: StatusBadgeProps) {
  const config = statusConfig[status];
  if (!config) {
    return <Badge variant="secondary" className="bg-gray-100 text-gray-800">Unknown</Badge>;
  }

  const Icon = config.icon;
  
  return (
    <Badge className={`font-medium ${config.color} ${className}`}>
      {showIcon && <Icon className="h-3 w-3 mr-1 shrink-0" />}
      {config.label}
    </Badge>
  );
}

