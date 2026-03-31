import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studyPlanTable = pgTable("study_plan", {
  id: serial("id").primaryKey(),
  userEmail: text("user_email").notNull().default(""),
  subject: text("subject").notNull(),
  topic: text("topic").notNull(),
  weakness: integer("weakness").notNull(),
  studyHours: real("study_hours").notNull(),
  priority: integer("priority").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertStudyPlanSchema = createInsertSchema(studyPlanTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertStudyPlan = z.infer<typeof insertStudyPlanSchema>;
export type StudyPlan = typeof studyPlanTable.$inferSelect;
