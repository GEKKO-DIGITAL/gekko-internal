"use client";

import { ArrowRight, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PROJECT_STATUS_META,
  SDLC_STAGE_META,
  formatProjectDateTime,
} from "../utils/project-helpers";

/**
 * Resolves a human-readable label for a stage or status history value.
 * @param {string} eventType
 * @param {string | null | undefined} value
 * @returns {string}
 */
function formatHistoryValue(eventType, value) {
  if (!value) return "—";
  if (eventType === "status_changed") {
    return PROJECT_STATUS_META[value]?.label ?? value;
  }
  return SDLC_STAGE_META[value]?.label ?? value;
}

/**
 * Displays chronological audit history of SDLC stage and project status changes.
 * @param {{ history: object[], isLoading?: boolean }} props
 */
export function StageHistoryList({ history = [], isLoading = false }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4 text-muted-foreground" />
          Project Activity &amp; Audit History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading activity…</p>
        ) : history.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No stage or status changes recorded yet.
          </p>
        ) : (
          <ol className="space-y-3">
            {history.map((entry) => {
              const eventType = entry.eventType ?? "stage_changed";
              const isStatusEvent = eventType === "status_changed";
              const fromVal = entry.fromValue ?? entry.fromStage;
              const toVal = entry.toValue ?? entry.toStage;

              return (
                <li
                  key={entry.id}
                  data-testid={`activity-entry-${entry.id}`}
                  className="flex flex-col gap-1.5 rounded-md border border-border/70 bg-muted/30 p-3 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={isStatusEvent ? "default" : "secondary"}
                      className="text-[11px]"
                    >
                      {isStatusEvent ? "Status Changed" : "SDLC Stage Changed"}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {formatHistoryValue(eventType, fromVal)}
                    </Badge>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Badge variant="outline" className="text-xs font-semibold">
                      {formatHistoryValue(eventType, toVal)}
                    </Badge>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {formatProjectDateTime(entry.changedAt)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    By{" "}
                    <span className="font-medium text-foreground">
                      {entry.changedByName ?? entry.changedBy ?? "Unknown"}
                    </span>
                  </p>
                  {entry.note && (
                    <p className="text-xs text-foreground">{entry.note}</p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
