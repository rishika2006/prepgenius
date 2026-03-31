import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Coffee, Brain } from "lucide-react";

type Phase = "study" | "break";

const PHASES: Record<Phase, { label: string; duration: number; color: string; bg: string }> = {
  study: {
    label: "Focus Session",
    duration: 25 * 60,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  break: {
    label: "Break",
    duration: 5 * 60,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
  },
};

export default function Timer() {
  const [phase, setPhase] = useState<Phase>("study");
  const [timeLeft, setTimeLeft] = useState(PHASES.study.duration);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const tick = useCallback(() => {
    setTimeLeft((prev) => {
      if (prev <= 1) {
        stop();
        setPhase((currentPhase) => {
          const nextPhase: Phase = currentPhase === "study" ? "break" : "study";
          if (currentPhase === "study") {
            setSessionsCompleted((s) => s + 1);
          }
          setTimeLeft(PHASES[nextPhase].duration);
          return nextPhase;
        });
        return 0;
      }
      return prev - 1;
    });
  }, [stop]);

  const start = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    intervalRef.current = setInterval(tick, 1000);
  }, [isRunning, tick]);

  const pause = useCallback(() => {
    stop();
  }, [stop]);

  const reset = useCallback(() => {
    stop();
    setPhase("study");
    setTimeLeft(PHASES.study.duration);
  }, [stop]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const total = PHASES[phase].duration;
  const progress = ((total - timeLeft) / total) * 100;

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const config = PHASES[phase];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
      <div className="pb-2 border-b border-border/40">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Focus Timer</h1>
        <p className="text-muted-foreground mt-2 font-medium">
          Pomodoro technique — 25 min focus, 5 min break.
        </p>
      </div>

      <div className="flex flex-col items-center gap-8 py-4">
        <div className={`w-full max-w-sm rounded-2xl p-8 ${config.bg} transition-colors duration-500`}>
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              {phase === "study" ? <Brain className="w-4 h-4" /> : <Coffee className="w-4 h-4" />}
              {config.label}
            </div>

            <div className="relative">
              <svg width="200" height="200" className="-rotate-90">
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-border/30"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className={`${config.color} transition-all duration-1000 ease-linear`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-mono font-bold tabular-nums tracking-tight ${config.color}`}>
                  {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              {isRunning ? (
                <Button onClick={pause} size="lg" variant="outline" className="gap-2 w-32 shadow-sm">
                  <Pause className="w-4 h-4" /> Pause
                </Button>
              ) : (
                <Button onClick={start} size="lg" className="gap-2 w-32 shadow-sm">
                  <Play className="w-4 h-4" /> {timeLeft < total ? "Resume" : "Start"}
                </Button>
              )}
              <Button onClick={reset} size="lg" variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground">
                <RotateCcw className="w-4 h-4" /> Reset
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
          <Card className="shadow-sm border-border/40">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold font-mono text-primary">{sessionsCompleted}</div>
              <div className="text-xs text-muted-foreground mt-1">Sessions done</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-border/40">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold font-mono">{sessionsCompleted * 25}</div>
              <div className="text-xs text-muted-foreground mt-1">Minutes studied</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-border/40">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                {Math.floor(sessionsCompleted * 25 / 60)}h {(sessionsCompleted * 25) % 60}m
              </div>
              <div className="text-xs text-muted-foreground mt-1">Total time</div>
            </CardContent>
          </Card>
        </div>

        <Card className="w-full max-w-sm shadow-sm border-border/40">
          <CardHeader className="pb-3 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              How it works
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <span className="font-mono text-primary font-bold w-5 shrink-0">1.</span>
              <span>Start a 25-minute focus session and work on one topic.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-mono text-primary font-bold w-5 shrink-0">2.</span>
              <span>When the timer ends, take a 5-minute break.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-mono text-primary font-bold w-5 shrink-0">3.</span>
              <span>Repeat. After 4 sessions, take a longer 15–30 min break.</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
