"use client";

import { ArrowRight, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  SDLC_STAGE_META,
  formatProjectDateTime,
} from "../utils/project-helpers";

/**
 * Displays reverse-chronological SDLC stage change history for a project.
 * @param {{ history: object[], isLoading?: boolean }} props
 */
export function StageHistoryList({ history = [], isLoading = false }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4 text-muted-foreground" />
          Stage History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading history…</p>
        ) : history.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No stage changes recorded yet.
          </p>
        ) : (
          <ol className="space-y-3">
            {history.map((entry) => {
              const fromMeta = SDLC_STAGE_META[entry.fromStage] ?? {
                label: entry.fromStage,
              };
              const toMeta = SDLC_STAGE_META[entry.toStage] ?? {
                label: entry.toStage,
              };
              return (
                <li
                  key={entry.id}
                  className="flex flex-col gap-1 rounded-md border border-border/70 bg-muted/30 p-3 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="text-xs">
                      {fromMeta.label}
                    </Badge>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <Badge variant="secondary" className="text-xs">
                      {toMeta.label}
                    </Badge>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {formatProjectDateTime(entry.changedAt)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Changed by{" "}
                    <span className="font-medium text-foreground">
                      {entry.changedBy}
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
