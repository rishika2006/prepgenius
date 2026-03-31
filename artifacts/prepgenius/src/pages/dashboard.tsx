import { 
  useGetDashboardSummary, 
  useGetStreak, 
  useGetRecommendations, 
  useGetPlans, 
  useGetQuestions, 
  useHealthCheck,
  getGetDashboardSummaryQueryKey, 
  getGetStreakQueryKey, 
  getGetRecommendationsQueryKey, 
  getGetPlansQueryKey, 
  getGetQuestionsQueryKey,
  getHealthCheckQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Brain, Trophy, Target, Sparkles, BookOpen, AlertCircle, Server } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: health } = useHealthCheck({ query: { queryKey: getHealthCheckQueryKey() } });
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({ query: { queryKey: getGetDashboardSummaryQueryKey() } });
  const { data: streak, isLoading: loadingStreak } = useGetStreak({ query: { queryKey: getGetStreakQueryKey() } });
  const { data: recommendations, isLoading: loadingRecs } = useGetRecommendations({ query: { queryKey: getGetRecommendationsQueryKey() } });
  const { data: plans } = useGetPlans({ query: { queryKey: getGetPlansQueryKey() } });

  const latestTopic = plans?.[0]?.topic || "General Study";
  const { data: questions, isLoading: loadingQuestions } = useGetQuestions(
    { topic: latestTopic },
    { query: { enabled: !!latestTopic, queryKey: getGetQuestionsQueryKey({ topic: latestTopic }) } }
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-border/40">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-2 font-medium">Your study metrics at a glance.</p>
        </div>
        {health?.status === 'ok' && (
          <div className="flex items-center text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400 px-3 py-1.5 rounded-full font-medium mb-1">
            <Server className="w-3 h-3 mr-1.5" /> Core Systems Online
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-primary/10 shadow-sm hover:border-primary/20 transition-all hover:shadow-md duration-300 bg-gradient-to-br from-card to-card/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <div className="p-2 bg-orange-100 dark:bg-orange-950/30 rounded-md">
              <Trophy className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            {loadingStreak ? <Skeleton className="h-8 w-[100px]" /> : (
              <>
                <div className="text-3xl font-bold font-mono tracking-tighter">{streak?.currentStreak || 0} <span className="text-lg text-muted-foreground font-sans tracking-normal">Days</span></div>
                <p className="text-xs text-muted-foreground mt-2 font-medium">
                  {streak?.isStreakActive ? "You're on fire! Keep it up." : "Start studying to build your streak"}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/10 shadow-sm hover:border-primary/20 transition-all hover:shadow-md duration-300 bg-gradient-to-br from-card to-card/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <div className="p-2 bg-blue-100 dark:bg-blue-950/30 rounded-md">
              <Target className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-[100px]" /> : (
              <>
                <div className="text-3xl font-bold font-mono tracking-tighter">{Math.round(summary?.completionRate || 0)}<span className="text-lg text-muted-foreground font-sans tracking-normal">%</span></div>
                <p className="text-xs text-muted-foreground mt-2 font-medium">
                  {summary?.completedPlans} of {summary?.totalPlans} plans completed
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/10 shadow-sm hover:border-primary/20 transition-all hover:shadow-md duration-300 bg-gradient-to-br from-card to-card/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Predicted Score</CardTitle>
            <div className="p-2 bg-indigo-100 dark:bg-indigo-950/30 rounded-md">
              <Brain className="h-4 w-4 text-indigo-500" />
            </div>
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-[100px]" /> : (
              <>
                <div className="text-3xl font-bold font-mono tracking-tighter">{Math.round(summary?.predictedScore || 0)} <span className="text-lg text-muted-foreground font-sans tracking-normal">/ 100</span></div>
                <p className="text-xs text-muted-foreground mt-2 font-medium">Based on recent performance</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/10 shadow-sm hover:border-primary/20 transition-all hover:shadow-md duration-300 bg-gradient-to-br from-card to-card/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Weakness</CardTitle>
            <div className="p-2 bg-purple-100 dark:bg-purple-950/30 rounded-md">
              <Sparkles className="h-4 w-4 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-[100px]" /> : (
              <>
                <div className="text-3xl font-bold font-mono tracking-tighter">{summary?.avgWeakness?.toFixed(1) || 0} <span className="text-lg text-muted-foreground font-sans tracking-normal">/ 5</span></div>
                <p className="text-xs text-muted-foreground mt-2 font-medium">Across all active plans</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 md:grid-cols-2 pt-4">
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight">Smart Recommendations</h2>
            <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 transition-colors">AI Driven</Badge>
          </div>
          {loadingRecs ? (
            <div className="space-y-3">
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
            </div>
          ) : recommendations?.length === 0 ? (
            <Card className="bg-muted/30 border-dashed shadow-none">
              <CardContent className="flex flex-col items-center justify-center p-10 text-center">
                <div className="bg-muted p-4 rounded-full mb-4">
                  <Brain className="h-8 w-8 text-muted-foreground opacity-50" />
                </div>
                <h3 className="font-medium text-lg mb-1">Looking Good</h3>
                <p className="text-sm text-muted-foreground max-w-[250px]">You are doing great! Keep up the consistent study habits to get more tailored recommendations.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {recommendations?.map((rec, i) => (
                <Alert key={i} className="border-indigo-100 bg-gradient-to-r from-indigo-50 to-indigo-50/30 dark:from-indigo-950/40 dark:to-indigo-950/10 dark:border-indigo-900/50 shadow-sm transition-all hover:shadow-md">
                  <AlertCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                  <div className="ml-2">
                    <AlertTitle className="text-indigo-900 dark:text-indigo-200 font-semibold text-base mb-1">Focus Area: {rec.subject}</AlertTitle>
                    <AlertDescription className="text-indigo-700/90 dark:text-indigo-300/90 leading-relaxed text-sm">
                      <span className="font-medium block mb-1.5 text-indigo-800 dark:text-indigo-300">{rec.topic}</span>
                      {rec.reason}
                    </AlertDescription>
                  </div>
                </Alert>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight">Suggested Questions</h2>
            <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 transition-colors">Practice</Badge>
          </div>
          <Card className="border-primary/10 shadow-sm h-full">
            <CardHeader className="pb-4 border-b border-border/40 bg-muted/20">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" /> {latestTopic}
              </CardTitle>
              <CardDescription>Tailored practice questions based on your latest study plan</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {loadingQuestions ? (
                <div className="space-y-4">
                  <Skeleton className="h-16 w-full rounded-lg" />
                  <Skeleton className="h-16 w-full rounded-lg" />
                  <Skeleton className="h-16 w-full rounded-lg" />
                </div>
              ) : questions?.length === 0 ? (
                <div className="text-center py-10 flex flex-col items-center">
                  <BookOpen className="w-10 h-10 text-muted-foreground opacity-20 mb-3" />
                  <p className="text-sm text-muted-foreground max-w-[200px]">Add some study plans to generate targeted practice questions.</p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {questions?.map((q, i) => (
                    <li key={q.id} className="text-sm bg-background hover:bg-muted/50 transition-colors p-4 rounded-xl border border-border/60 shadow-sm flex gap-4 items-start">
                      <div className="bg-primary/10 text-primary font-bold w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                        {i + 1}
                      </div>
                      <span className="text-foreground/90 leading-relaxed pt-1.5">{q.question}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
