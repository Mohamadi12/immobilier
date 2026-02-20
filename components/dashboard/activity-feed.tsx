"use client";

import {
  Building2,
  Users,
  ShoppingBag,
  Eye,
  Wallet,
  AlertTriangle,
} from "lucide-react";
import type { ActivityItem } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const iconMap: Record<string, { icon: typeof Building2; color: string }> = {
  vente: { icon: ShoppingBag, color: "bg-emerald-100 text-emerald-600" },
  nouveau_bien: { icon: Building2, color: "bg-blue-100 text-blue-600" },
  nouveau_client: { icon: Users, color: "bg-cyan-100 text-cyan-600" },
  commission: { icon: Wallet, color: "bg-amber-100 text-amber-600" },
  alerte: { icon: AlertTriangle, color: "bg-red-100 text-red-600" },
  visite: { icon: Eye, color: "bg-purple-100 text-purple-600" },
};

const ActivityFeed = ({ activities }: { activities: ActivityItem[] }) => {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-base font-semibold text-foreground mb-4">
        {"Activites recentes"}
      </h3>
      <div className="flex flex-col gap-3">
        {activities.map((activity) => {
          const config = iconMap[activity.type] || iconMap.nouveau_bien;
          const Icon = config.icon;
          return (
            <div
              key={activity.id}
              className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted/50"
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  config.color,
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  {activity.titre}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {activity.description}
                </p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatDate(activity.date)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ActivityFeed;
