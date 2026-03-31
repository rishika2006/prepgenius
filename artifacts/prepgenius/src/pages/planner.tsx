import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  useGetPlans, 
  useGeneratePlan, 
  useUpdatePlan, 
  useDeletePlan,
  useUpdateStreak,
  getGetPlansQueryKey,
  getGetDashboardSummaryQueryKey,
  getPredictPerformanceQueryKey,
  getGetStreakQueryKey,
  getGetRecommendationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trash2, CheckCircle2, Circle, Clock, Plus, BookOpen, Layers } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const planSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  topic: z.string().min(1, "Topic is required"),
  weakness: z.coerce.number().min(1).max(5),
  studyHours: z.coerce.number().min(1).max(100),
});

export default function Planner() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { data: plans, isLoading } = useGetPlans({ query: { queryKey: getGetPlansQueryKey() } });
  
  const generatePlan = useGeneratePlan();
  const updatePlan = useUpdatePlan();
  const deletePlan = useDeletePlan();
  const updateStreak = useUpdateStreak();

  const form = useForm<z.infer<typeof planSchema>>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      subject: "",
      topic: "",
      weakness: 3,
      studyHours: 2,
    }
  });

  const invalidateData = () => {
    queryClient.invalidateQueries({ queryKey: getGetPlansQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
    queryClient.invalidateQueries({ queryKey: getPredictPerformanceQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetStreakQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetRecommendationsQueryKey() });
  };

  const onSubmit = (values: z.infer<typeof planSchema>) => {
    generatePlan.mutate({ data: values }, {
      onSuccess: () => {
        toast.success("Study plan created successfully");
        setIsDialogOpen(false);
        form.reset();
        invalidateData();
      },
      onError: () => toast.error("Failed to create study plan")
    });
  };

  const handleStatusChange = (id: number, status: "pending" | "in-progress" | "completed") => {
    updatePlan.mutate({ id, data: { status } }, {
      onSuccess: () => {
        if (status === "in-progress" || status === "completed") {
          updateStreak.mutate(undefined, {
            onSuccess: () => {
              toast.success(`Plan marked as ${status}. Study activity recorded.`);
              invalidateData();
            }
          });
        } else {
          toast.success(`Plan marked as ${status}`);
          invalidateData();
        }
      },
      onError: () => toast.error("Failed to update plan")
    });
  };

  const handleDelete = (id: number) => {
    deletePlan.mutate({ id }, {
      onSuccess: () => {
        toast.success("Plan deleted from your curriculum");
        invalidateData();
      },
      onError: () => toast.error("Failed to delete plan")
    });
  };

  const statusColors = {
    pending: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900/50 dark:text-slate-300 dark:border-slate-800",
    "in-progress": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-900/50",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-900/50",
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-2 border-b border-border/40">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Curriculum</h1>
          <p className="text-muted-foreground mt-2 font-medium">Design your study path and conquer your weak points.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-sm mb-1">
              <Plus className="w-4 h-4" /> New Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-xl">Create Study Plan</DialogTitle>
              <DialogDescription>
                Define your focus area. We'll track your mastery over time.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 pt-4">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Calculus, Literature" {...field} className="bg-muted/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specific Topic</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Integrals, Romanticism" {...field} className="bg-muted/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="weakness"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Knowledge Gap</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                          <FormControl>
                            <SelectTrigger className="bg-muted/50">
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1">Level 1 (Familiar)</SelectItem>
                            <SelectItem value="2">Level 2</SelectItem>
                            <SelectItem value="3">Level 3 (Average)</SelectItem>
                            <SelectItem value="4">Level 4</SelectItem>
                            <SelectItem value="5">Level 5 (Weak)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="studyHours"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target Hours</FormLabel>
                        <FormControl>
                          <Input type="number" min={1} max={100} {...field} className="bg-muted/50 font-mono" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button type="submit" className="w-full mt-6" disabled={generatePlan.isPending}>
                  {generatePlan.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Initialize Plan
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({length: 3}).map((_, i) => (
            <Card key={i} className="animate-pulse shadow-sm">
              <CardHeader className="space-y-3 pb-4">
                <div className="flex justify-between">
                  <div className="h-6 w-20 bg-muted rounded-full"></div>
                  <div className="h-8 w-8 bg-muted rounded-md"></div>
                </div>
                <div className="h-6 bg-muted rounded-md w-3/4"></div>
                <div className="h-4 bg-muted rounded-md w-1/2"></div>
              </CardHeader>
              <CardContent><div className="h-8 bg-muted rounded-md w-full"></div></CardContent>
            </Card>
          ))
        ) : plans?.length === 0 ? (
          <div className="col-span-full py-16 flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-xl bg-muted/10">
            <Layers className="w-12 h-12 text-muted-foreground opacity-30 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No active plans</h3>
            <p className="text-muted-foreground max-w-[300px] text-center mb-6">Your curriculum is empty. Add a study plan to start tracking your progress.</p>
            <Button onClick={() => setIsDialogOpen(true)} className="shadow-sm">Initialize First Plan</Button>
          </div>
        ) : plans?.map((plan) => (
          <Card key={plan.id} className="flex flex-col shadow-sm hover:shadow-md transition-shadow duration-300 border-primary/10 overflow-hidden group">
            <CardHeader className="pb-3 relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
              <div className="flex justify-between items-start mb-1">
                <Badge variant="outline" className={`${statusColors[plan.status as keyof typeof statusColors]} border capitalize font-medium px-3 py-0.5 rounded-full`}>
                  {plan.status.replace('-', ' ')}
                </Badge>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mt-1 -mr-2 rounded-full"
                  onClick={() => handleDelete(plan.id)}
                  disabled={deletePlan.isPending}
                  title="Remove plan"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-1.5 pt-2">
                <CardTitle className="text-xl leading-tight line-clamp-1" title={plan.subject}>{plan.subject}</CardTitle>
                <CardDescription className="text-sm font-medium text-foreground/70 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" /> <span className="line-clamp-1" title={plan.topic}>{plan.topic}</span>
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex-1 pb-5 pt-2">
              <div className="flex gap-3 text-sm">
                <div className="flex items-center gap-1.5 bg-background border border-border/50 shadow-sm px-2.5 py-1.5 rounded-lg flex-1 justify-center">
                  <Clock className="w-4 h-4 text-blue-500" /> 
                  <span className="font-mono font-medium">{plan.studyHours}h</span>
                </div>
                <div className="flex items-center gap-1.5 bg-background border border-border/50 shadow-sm px-2.5 py-1.5 rounded-lg flex-1 justify-center">
                  <div className="flex items-end gap-0.5">
                    {Array.from({length: 5}).map((_, i) => (
                      <div key={i} className={`w-1.5 rounded-full ${i < plan.weakness ? 'bg-primary h-3' : 'bg-muted h-1.5'}`} />
                    ))}
                  </div>
                  <span className="font-medium text-xs ml-1 uppercase text-muted-foreground">Lvl {plan.weakness}</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-0 p-0 border-t border-border/50">
              {plan.status !== "completed" && (
                <Button 
                  variant={plan.status === "pending" ? "ghost" : "secondary"} 
                  className={`w-full rounded-none h-12 text-sm font-medium transition-colors ${plan.status === "pending" ? "hover:bg-primary/5 hover:text-primary" : "bg-primary/5 text-primary hover:bg-primary/10"}`}
                  onClick={() => handleStatusChange(plan.id, plan.status === "pending" ? "in-progress" : "completed")}
                  disabled={updatePlan.isPending}
                >
                  {plan.status === "pending" ? (
                    <><Circle className="w-4 h-4 mr-2 opacity-50" /> Begin Session</>
                  ) : (
                    <><CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500" /> Mark as Mastered</>
                  )}
                </Button>
              )}
              {plan.status === "completed" && (
                <div className="w-full h-12 flex items-center justify-center text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20">
                  <CheckCircle2 className="w-4 h-4 mr-2" /> Mastered
                </div>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
