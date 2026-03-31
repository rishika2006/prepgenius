import { Router, type IRouter } from "express";
import { db, studyPlanTable, timetableEntryTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";

const router: IRouter = Router();

const generateTimetableSchema = z.object({
  hoursPerDay: z.number().min(1).max(16),
});

const updateEntrySchema = z.object({
  isCompleted: z.boolean(),
});

function generateDayWiseTimetable(
  plans: { subject: string; topic: string; weakness: number; studyHours: number; status: string }[],
  hoursPerDay: number
): { dayNumber: number; subject: string; topic: string; allocatedHours: number; isAdaptiveBump: boolean }[] {
  // Only schedule non-completed plans; adaptive: boost priority of in-progress
  const activePlans = plans
    .filter((p) => p.status !== "completed")
    .map((p) => ({
      subject: p.subject,
      topic: p.topic,
      weakness: p.weakness,
      // Adaptive: in-progress gets priority boost
      priority: p.status === "in-progress" ? p.weakness * 2 + 4 : p.weakness * 2,
      remaining: p.studyHours,
      isAdaptive: p.status === "in-progress",
    }))
    .sort((a, b) => b.priority - a.priority);

  if (activePlans.length === 0) return [];

  const entries: { dayNumber: number; subject: string; topic: string; allocatedHours: number; isAdaptiveBump: boolean }[] = [];
  const MAX_DAYS = 30;
  const MAX_HOURS_PER_TOPIC_PER_DAY = Math.min(3, hoursPerDay);

  let day = 1;
  let totalRemaining = activePlans.reduce((s, p) => s + p.remaining, 0);

  while (totalRemaining > 0.01 && day <= MAX_DAYS) {
    let dayRemaining = hoursPerDay;
    const sorted = [...activePlans].sort((a, b) => b.priority - a.priority);

    for (const plan of sorted) {
      if (dayRemaining < 0.25) break;
      if (plan.remaining <= 0) continue;

      const hoursToday = Math.round(Math.min(plan.remaining, dayRemaining, MAX_HOURS_PER_TOPIC_PER_DAY) * 4) / 4;
      if (hoursToday < 0.25) continue;

      entries.push({
        dayNumber: day,
        subject: plan.subject,
        topic: plan.topic,
        allocatedHours: hoursToday,
        isAdaptiveBump: plan.isAdaptive,
      });

      plan.remaining -= hoursToday;
      dayRemaining -= hoursToday;
    }

    totalRemaining = activePlans.reduce((s, p) => s + p.remaining, 0);
    day++;
  }

  return entries;
}

router.post("/timetable/generate", requireAuth, async (req: AuthRequest, res) => {
  const userEmail = req.userEmail!;
  const parsed = generateTimetableSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { hoursPerDay } = parsed.data;
  const plans = await db.select().from(studyPlanTable).where(eq(studyPlanTable.userEmail, userEmail));

  if (plans.length === 0) {
    res.json([]);
    return;
  }

  // Clear existing timetable for this user
  await db.delete(timetableEntryTable).where(eq(timetableEntryTable.userEmail, userEmail));

  const schedule = generateDayWiseTimetable(plans, hoursPerDay);
  if (schedule.length === 0) {
    res.json([]);
    return;
  }

  const inserted = await db
    .insert(timetableEntryTable)
    .values(schedule.map((e) => ({ ...e, userEmail })))
    .returning();

  res.json(inserted);
});

router.get("/timetable", requireAuth, async (req: AuthRequest, res) => {
  const userEmail = req.userEmail!;
  const entries = await db
    .select()
    .from(timetableEntryTable)
    .where(eq(timetableEntryTable.userEmail, userEmail))
    .orderBy(timetableEntryTable.dayNumber, timetableEntryTable.id);

  res.json(entries);
});

router.delete("/timetable", requireAuth, async (req: AuthRequest, res) => {
  const userEmail = req.userEmail!;
  await db.delete(timetableEntryTable).where(eq(timetableEntryTable.userEmail, userEmail));
  res.status(204).send();
});

router.put("/timetable/:id", requireAuth, async (req: AuthRequest, res) => {
  const userEmail = req.userEmail!;
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid entry ID" });
    return;
  }

  const parsed = updateEntrySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [updated] = await db
    .update(timetableEntryTable)
    .set({ isCompleted: parsed.data.isCompleted })
    .where(and(eq(timetableEntryTable.id, id), eq(timetableEntryTable.userEmail, userEmail)))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Entry not found" });
    return;
  }

  // Record study activity for streak
  if (parsed.data.isCompleted) {
    const { streakTable } = await import("@workspace/db");
    const today = new Date().toISOString().split("T")[0];
    const [existing] = await db
      .select()
      .from(streakTable)
      .where(eq(streakTable.id, 1))
      .limit(1);

    if (!existing) {
      await db.insert(streakTable).values({ currentStreak: 1, lastStudyDate: today });
    } else if (existing.lastStudyDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      const newStreak = existing.lastStudyDate === yesterdayStr ? existing.currentStreak + 1 : 1;
      await db
        .update(streakTable)
        .set({ currentStreak: newStreak, lastStudyDate: today, updatedAt: new Date() })
        .where(eq(streakTable.id, existing.id));
    }
  }

  res.json(updated);
});

export default router;
