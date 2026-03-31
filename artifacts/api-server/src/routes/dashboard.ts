import { Router, type IRouter } from "express";
import { db, studyPlanTable, streakTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const PREDEFINED_QUESTIONS: Record<string, string[]> = {
  mathematics: [
    "What is the fundamental theorem of calculus?",
    "How do you solve a quadratic equation using the quadratic formula?",
    "Explain the concept of limits and continuity.",
  ],
  physics: [
    "What are Newton's three laws of motion?",
    "Explain the concept of wave-particle duality.",
    "What is the difference between velocity and acceleration?",
  ],
  chemistry: [
    "What is the difference between ionic and covalent bonds?",
    "Explain Le Chatelier's principle.",
    "What is the octet rule and why is it important?",
  ],
  biology: [
    "Describe the process of mitosis and its stages.",
    "What is the central dogma of molecular biology?",
    "How does natural selection drive evolution?",
  ],
  history: [
    "What were the main causes of World War I?",
    "Describe the significance of the Industrial Revolution.",
    "What factors led to the fall of the Roman Empire?",
  ],
  english: [
    "What is the difference between a simile and a metaphor?",
    "How do you identify the theme of a literary work?",
    "What are the key elements of a persuasive essay?",
  ],
  "computer science": [
    "What is the difference between a stack and a queue?",
    "Explain the concept of Big O notation.",
    "What is recursion and when should you use it?",
  ],
  economics: [
    "What is the law of supply and demand?",
    "Explain the concept of opportunity cost.",
    "What is GDP and how is it measured?",
  ],
  default: [
    "What are the key concepts covered in this topic?",
    "How does this topic relate to real-world applications?",
    "What are common misconceptions about this subject?",
  ],
};

router.get("/recommendations", async (_req, res) => {
  const plans = await db.select().from(studyPlanTable);

  if (plans.length === 0) {
    res.json([]);
    return;
  }

  // Group by subject and find highest weakness per subject
  const subjectMap = new Map<string, typeof plans[0]>();
  for (const plan of plans) {
    const existing = subjectMap.get(plan.subject.toLowerCase());
    if (!existing || plan.weakness > existing.weakness) {
      subjectMap.set(plan.subject.toLowerCase(), plan);
    }
  }

  // Sort by weakness descending, take top 3 weak subjects
  const sorted = Array.from(subjectMap.values())
    .sort((a, b) => b.weakness - a.weakness)
    .slice(0, 3);

  const recommendations = sorted.map((plan) => ({
    subject: plan.subject,
    topic: plan.topic,
    weakness: plan.weakness,
    reason:
      plan.weakness >= 4
        ? `High weakness level (${plan.weakness}/5) — prioritize this subject`
        : `Moderate weakness level (${plan.weakness}/5) — needs attention`,
  }));

  res.json(recommendations);
});

router.get("/questions", (req, res) => {
  const topic = (req.query.topic as string) || "";
  const topicLower = topic.toLowerCase();

  let questions: string[] = PREDEFINED_QUESTIONS.default;

  for (const [key, qs] of Object.entries(PREDEFINED_QUESTIONS)) {
    if (topicLower.includes(key) || key.includes(topicLower.split(" ")[0])) {
      questions = qs;
      break;
    }
  }

  const result = questions.map((q, i) => ({
    id: i + 1,
    question: q,
    topic,
  }));

  res.json(result);
});

router.get("/dashboard/summary", async (_req, res) => {
  const plans = await db.select().from(studyPlanTable);
  const [streak] = await db.select().from(streakTable).limit(1);

  const total = plans.length;
  const completed = plans.filter((p) => p.status === "completed").length;
  const inProgress = plans.filter((p) => p.status === "in-progress").length;
  const pending = plans.filter((p) => p.status === "pending").length;
  const completionRate = total === 0 ? 0 : completed / total;
  const predictedScore = 50 + completionRate * 50;

  const avgWeakness =
    total === 0
      ? 0
      : Math.round((plans.reduce((sum, p) => sum + p.weakness, 0) / total) * 10) / 10;

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];
  const isStreakActive =
    streak?.lastStudyDate === today || streak?.lastStudyDate === yesterdayStr;

  res.json({
    totalPlans: total,
    completedPlans: completed,
    inProgressPlans: inProgress,
    pendingPlans: pending,
    completionRate: Math.round(completionRate * 1000) / 10,
    predictedScore: Math.round(predictedScore * 10) / 10,
    currentStreak: isStreakActive ? (streak?.currentStreak ?? 0) : 0,
    avgWeakness,
  });
});

export default router;
