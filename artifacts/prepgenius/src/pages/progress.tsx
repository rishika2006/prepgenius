import { 
  usePredictPerformance, 
  useGetDashboardSummary, 
  getPredictPerformanceQueryKey, 
  getGetDashboardSummaryQueryKey 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Target, TrendingUp, CheckCircle, Clock, CircleDashed, Award } from "lucide-react";

export default function ProgressTracker() {
  const { data: prediction, isLoading: loadingPred } = usePredictPerformance({ query: { queryKey: getPredictPerformanceQueryKey() } });
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({ query: { queryKey: getGetDashboardSummaryQueryKey() } });

  const completionPercent = summary ? Math.round(summary.completionRate) : 0;
  
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both max-w-5xl mx-auto">
      <div className="pb-2 border-b border-border/40">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Progress & Trajectory</h1>
        <p className="text-muted-foreground mt-2 font-medium">Analyze your journey towards mastery.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-primary/10 shadow-sm md:col-span-2 overflow-hidden bg-gradient-to-br from-card to-card/50 relative z-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 -mr-20 -mt-20"></div>
          <CardHeader className="pb-8">
            <CardTitle className="flex items-center gap-2 text-xl">
              <TrendingUp className="w-5 h-5 text-primary" /> Overall Completion
            </CardTitle>
            <CardDescription className="text-base">Your mastery journey across all enrolled subjects</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {loadingSummary ? (
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-24" />
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-muted-foreground uppercase tracking-wider">Milestone Progress</span>
                    <span className="text-primary text-base">{completionPercent}%</span>
                  </div>
                  <Progress value={completionPercent} className="h-4 bg-muted/50" />
                </div>
                
                <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border/40">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4 text-center sm:text-left">
                    <div className="p-3 bg-emerald-100 dark:bg-emerald-950/40 rounded-xl shadow-sm">
                      <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-3xl font-bold font-mono tracking-tighter text-foreground/90">{summary?.completedPlans}</div>
                      <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-1">Mastered</div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4 text-center sm:text-left border-t sm:border-t-0 sm:border-l border-border/40 sm:pl-6">
                    <div className="p-3 bg-blue-100 dark:bg-blue-950/40 rounded-xl shadow-sm">
                      <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="text-3xl font-bold font-mono tracking-tighter text-foreground/90">{summary?.inProgressPlans}</div>
                      <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-1">Active</div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4 text-center sm:text-left border-t sm:border-t-0 sm:border-l border-border/40 sm:pl-6">
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-sm">
                      <CircleDashed className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                    </div>
                    <div>
                      <div className="text-3xl font-bold font-mono tracking-tighter text-foreground/90">{summary?.pendingPlans}</div>
                      <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-1">Queued</div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/10 shadow-sm relative overflow-hidden bg-gradient-to-b from-indigo-50/50 to-transparent dark:from-indigo-950/20">
          <div className="absolute -right-8 -bottom-8 opacity-[0.03] dark:opacity-5">
            <Target className="w-64 h-64" />
          </div>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Award className="w-5 h-5 text-indigo-500" /> Predicted Score
            </CardTitle>
            <CardDescription>AI forecast based on completion rate and difficulty</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 flex flex-col justify-center h-[calc(100%-80px)]">
            {loadingPred ? <Skeleton className="h-20 w-32" /> : (
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-7xl font-black tracking-tighter text-indigo-600 dark:text-indigo-400">
                  {Math.round(prediction?.predictedScore || 0)}
                </span>
                <span className="text-2xl text-muted-foreground font-medium">/ 100</span>
              </div>
            )}
            <div className="bg-background/60 backdrop-blur-sm p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
              <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                Complete more high-priority study plans to increase your forecast. Consistent effort translates directly into measurable results.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
