"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import AnimatedCounter from "../aceternity/animated-counter";

interface StatCardProps {
  title: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  className?: string;
  format?: "number" | "currency" | "percent";
}

const StatCard = ({
  title,
  value,
  suffix,
  icon: Icon,
  trend,
  trendUp,
  className,
  format = "number",
}: StatCardProps) => {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-all hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="mt-2 flex items-baseline gap-1 min-w-0">
            <AnimatedCounter
              value={value}
              format={format}
              className="text-xl font-bold text-foreground sm:text-2xl truncate"
            />
            {suffix && (
              <span className="shrink-0 text-xs text-muted-foreground sm:text-sm">
                {suffix}
              </span>
            )}
          </div>
          {trend && (
            <p
              className={cn(
                "mt-1 text-xs font-medium",
                trendUp ? "text-emerald-600" : "text-red-500",
              )}
            >
              {trend}
            </p>
          )}
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-primary to-accent opacity-0 transition-opacity group-hover:opacity-100" />
    </div>
  );
};

export default StatCard;
