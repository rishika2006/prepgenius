import { Router, type IRouter } from "express";
import { db, studyPlanTable, streakTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";

const router: IRouter = Router();

const generatePlanInputSchema = z.object({
  subject: z.string().min(1),
  topic: z.string().min(1),
  weakness: z.number().int().min(1).max(5),
  studyHours: z.number().positive(),
});

const updatePlanInputSchema = z.object({
  status: z.enum(["pending", "in-progress", "completed"]).optional(),
  subject: z.string().min(1).optional(),
  topic: z.string().min(1).optional(),
  weakness: z.number().int().min(1).max(5).optional(),
  studyHours: z.number().positive().optional(),
});

router.post("/generate-plan", requireAuth, async (req: AuthRequest, res) => {
  const userEmail = req.userEmail!;
  const parsed = generatePlanInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { subject, topic, weakness, studyHours } = parsed.data;
  const priority = weakness * 2;

  const [plan] = await db
    .insert(studyPlanTable)
    .values({ userEmail, subject, topic, weakness, studyHours, priority, status: "pending" })
    .returning();

  res.status(201).json(plan);
});

router.get("/plans", requireAuth, async (req: AuthRequest, res) => {
  const userEmail = req.userEmail!;
  const plans = await db
    .select()
    .from(studyPlanTable)
    .where(eq(studyPlanTable.userEmail, userEmail))
    .orderBy(studyPlanTable.createdAt);

  res.json(plans);
});

router.put("/plans/:id", requireAuth, async (req: AuthRequest, res) => {
  const userEmail = req.userEmail!;
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid plan ID" });
    return;
  }

  const parsed = updatePlanInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const updateData: Partial<typeof studyPlanTable.$inferInsert> = {
    ...parsed.data,
    updatedAt: new Date(),
  };

  if (parsed.data.weakness !== undefined) {
    updateData.priority = parsed.data.weakness * 2;
  }

  const [updated] = await db
    .update(studyPlanTable)
    .set(updateData)
    .where(and(eq(studyPlanTable.id, id), eq(studyPlanTable.userEmail, userEmail)))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Plan not found" });
    return;
  }

  if (parsed.data.status === "in-progress" || parsed.data.status === "completed") {
    const today = new Date().toISOString().split("T")[0];
    const [existing] = await db.select().from(streakTable).limit(1);

    if (!existing) {
      await db.insert(streakTable).values({ currentStreak: 1, lastStudyDate: today });
    } else {
      const lastDate = existing.lastStudyDate;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      let newStreak = 1;
      if (lastDate === today) {
        newStreak = existing.currentStreak;
      } else if (lastDate === yesterdayStr) {
        newStreak = existing.currentStreak + 1;
      }

      await db
        .update(streakTable)
        .set({ currentStreak: newStreak, lastStudyDate: today, updatedAt: new Date() })
        .where(eq(streakTable.id, existing.id));
    }
  }

  res.json(updated);
});

router.delete("/plans/:id", requireAuth, async (req: AuthRequest, res) => {
  const userEmail = req.userEmail!;
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid plan ID" });
    return;
  }

  await db
    .delete(studyPlanTable)
    .where(and(eq(studyPlanTable.id, id), eq(studyPlanTable.userEmail, userEmail)));

  res.status(204).send();
});

export default router;
