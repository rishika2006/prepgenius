import { useState } from "react";
import {
  useGetTimetable,
  useGenerateTimetable,
  useUpdateTimetableEntry,
  useClearTimetable,
  getGetTimetableQueryKey,
  getGetDashboardSummaryQueryKey,
  getGetStreakQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar, CheckCircle2, Circle, Trash2, RefreshCw, Zap } from "lucide-react";
import { toast } from "sonner";

interface TimetableEntry {
  id: number;
  dayNumber: number;
  subject: string;
  topic: string;
  allocatedHours: number;
  isCompleted: boolean;
  isAdaptiveBump: boolean;
}

export default function Timetable() {
  const queryClient = useQueryClient();
  const [hoursPerDay, setHoursPerDay] = useState(6);
  const [generating, setGenerating] = useState(false);

  const { data: entries, isLoading } = useGetTimetable({
    query: { queryKey: getGetTimetableQueryKey() },
  });

  const generateMutation = useGenerateTimetable();
  const updateMutation = useUpdateTimetableEntry();
  const clearMutation = useClearTimetable();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getGetTimetableQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetStreakQueryKey() });
  };

  const handleGenerate = () => {
    setGenerating(true);
    generateMutation.mutate(
      { data: { hoursPerDay } },
      {
        onSuccess: (data) => {
          if (!data || data.length === 0) {
            toast.info("No active plans found. Add topics to your curriculum first.");
          } else {
            toast.success("Timetable generated successfully");
          }
          invalidate();
          setGenerating(false);
        },
        onError: () => {
          toast.error("Failed to generate timetable");
          setGenerating(false);
        },
      }
    );
  };

  const handleToggle = (entry: TimetableEntry) => {
    updateMutation.mutate(
      { id: entry.id, data: { isCompleted: !entry.isCompleted } },
      {
        onSuccess: () => {
          toast.success(entry.isCompleted ? "Marked as pending" : "Session completed — streak updated");
          invalidate();
        },
        onError: () => toast.error("Failed to update entry"),
      }
    );
  };

  const handleClear = () => {
    clearMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("Timetable cleared");
        invalidate();
      },
      onError: () => toast.error("Failed to clear timetable"),
    });
  };

  const grouped = (entries ?? []).reduce<Record<number, TimetableEntry[]>>((acc, entry) => {
    if (!acc[entry.dayNumber]) acc[entry.dayNumber] = [];
    acc[entry.dayNumber].push(entry);
    return acc;
  }, {});

  const days = Object.keys(grouped).map(Number).sort((a, b) => a - b);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-2 border-b border-border/40">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Timetable</h1>
          <p className="text-muted-foreground mt-2 font-medium">
            Day-wise study schedule with adaptive priority adjustments.
          </p>
        </div>
        <div className="flex items-end gap-3 flex-wrap">
          <div className="space-y-1.5">
            <Label htmlFor="hours" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Hours / day
            </Label>
            <Input
              id="hours"
              type="number"
              min={1}
              max={16}
              value={hoursPerDay}
              onChange={(e) => setHoursPerDay(Math.max(1, Math.min(16, Number(e.target.value))))}
              className="w-24 bg-muted/40 font-mono text-center"
            />
          </div>
          <Button
            onClick={handleGenerate}
            disabled={generating || generateMutation.isPending}
            className="gap-2 shadow-sm"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            {entries && entries.length > 0 ? "Regenerate" : "Generate"}
          </Button>
          {entries && entries.length > 0 && (
            <Button
              variant="outline"
              onClick={handleClear}
              disabled={clearMutation.isPending}
              className="gap-2 text-muted-foreground"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((d) => (
            <div key={d} className="space-y-3">
              <div className="h-6 w-20 bg-muted rounded-full animate-pulse" />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2].map((i) => (
                  <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : days.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-xl bg-muted/10 text-center">
          <Calendar className="w-12 h-12 text-muted-foreground opacity-30 mb-4" />
          <h3 className="text-xl font-semibold mb-2">No timetable yet</h3>
          <p className="text-muted-foreground max-w-[320px] mb-6">
            Set your daily study hours and generate a personalized day-wise schedule from your curriculum.
          </p>
          <Button onClick={handleGenerate} disabled={generating} className="gap-2 shadow-sm">
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
            Generate Timetable
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {days.map((day) => {
            const dayEntries = grouped[day];
            const allDone = dayEntries.every((e) => e.isCompleted);
            const totalHours = dayEntries.reduce((s, e) => s + e.allocatedHours, 0);

            return (
              <div key={day} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${
                    allDone
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                      : "bg-primary/10 text-primary"
                  }`}>
                    <Calendar className="w-3.5 h-3.5" />
                    Day {day}
                  </div>
                  <span className="text-xs text-muted-foreground font-medium">
                    {totalHours.toFixed(1)}h total
                  </span>
                  {allDone && (
                    <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                    </span>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {dayEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className={`group relative rounded-xl border p-4 transition-all duration-200 cursor-pointer hover:shadow-md ${
                        entry.isCompleted
                          ? "bg-emerald-50/50 border-emerald-200/70 dark:bg-emerald-950/20 dark:border-emerald-900/50 opacity-80"
                          : entry.isAdaptiveBump
                          ? "bg-amber-50/50 border-amber-200/70 dark:bg-amber-950/20 dark:border-amber-900/50 hover:border-amber-300"
                          : "bg-card border-border/50 hover:border-primary/30"
                      }`}
                      onClick={() => handleToggle(entry)}
                    >
                      {entry.isAdaptiveBump && !entry.isCompleted && (
                        <div className="absolute top-2 right-2">
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800 gap-1">
                            <Zap className="w-2.5 h-2.5" /> Priority
                          </Badge>
                        </div>
                      )}
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 shrink-0">
                          {entry.isCompleted ? (
                            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" />
                          ) : (
                            <Circle className="w-4.5 h-4.5 text-muted-foreground/50 group-hover:text-primary/60 transition-colors" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className={`font-semibold text-sm leading-tight truncate ${entry.isCompleted ? "line-through text-muted-foreground" : ""}`}>
                            {entry.subject}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5 truncate">{entry.topic}</div>
                          <div className="text-xs font-mono font-medium text-blue-600 dark:text-blue-400 mt-2">
                            {entry.allocatedHours.toFixed(2)}h
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
