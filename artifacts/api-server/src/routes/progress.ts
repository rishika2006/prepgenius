import { Router, type IRouter } from "express";
import { db, studyPlanTable, streakTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/predict", requireAuth, async (req: AuthRequest, res) => {
  const userEmail = req.userEmail!;
  const plans = await db.select().from(studyPlanTable).where(eq(studyPlanTable.userEmail, userEmail));
  const total = plans.length;
  const completed = plans.filter((p) => p.status === "completed").length;

  const completionRate = total === 0 ? 0 : completed / total;
  const predictedScore = 50 + completionRate * 50;

  res.json({
    predictedScore: Math.round(predictedScore * 10) / 10,
    completed,
    total,
    completionRate: Math.round(completionRate * 1000) / 10,
  });
});

router.get("/streak", requireAuth, async (_req, res) => {
  const [streak] = await db.select().from(streakTable).limit(1);

  if (!streak) {
    res.json({ currentStreak: 0, lastStudyDate: null, isStreakActive: false });
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  const isStreakActive =
    streak.lastStudyDate === today || streak.lastStudyDate === yesterdayStr;

  if (!isStreakActive && streak.currentStreak > 0) {
    await db
      .update(streakTable)
      .set({ currentStreak: 0, updatedAt: new Date() })
      .where(eq(streakTable.id, streak.id));

    res.json({ currentStreak: 0, lastStudyDate: streak.lastStudyDate, isStreakActive: false });
    return;
  }

  res.json({
    currentStreak: streak.currentStreak,
    lastStudyDate: streak.lastStudyDate ?? null,
    isStreakActive,
  });
});

router.post("/streak", requireAuth, async (_req, res) => {
  const today = new Date().toISOString().split("T")[0];
  const [existing] = await db.select().from(streakTable).limit(1);

  if (!existing) {
    const [created] = await db
      .insert(streakTable)
      .values({ currentStreak: 1, lastStudyDate: today })
      .returning();

    res.json({ currentStreak: created.currentStreak, lastStudyDate: created.lastStudyDate ?? null, isStreakActive: true });
    return;
  }

  if (existing.lastStudyDate === today) {
    res.json({ currentStreak: existing.currentStreak, lastStudyDate: existing.lastStudyDate ?? null, isStreakActive: true });
    return;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  const newStreak =
    existing.lastStudyDate === yesterdayStr ? existing.currentStreak + 1 : 1;

  const [updated] = await db
    .update(streakTable)
    .set({ currentStreak: newStreak, lastStudyDate: today, updatedAt: new Date() })
    .where(eq(streakTable.id, existing.id))
    .returning();

  res.json({
    currentStreak: updated.currentStreak,
    lastStudyDate: updated.lastStudyDate ?? null,
    isStreakActive: true,
  });
});

export default router;
