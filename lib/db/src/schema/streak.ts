import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const streakTable = pgTable("streak", {
  id: serial("id").primaryKey(),
  currentStreak: integer("current_streak").notNull().default(0),
  lastStudyDate: text("last_study_date"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertStreakSchema = createInsertSchema(streakTable).omit({
  id: true,
  updatedAt: true,
});

export type InsertStreak = z.infer<typeof insertStreakSchema>;
export type Streak = typeof streakTable.$inferSelect;
