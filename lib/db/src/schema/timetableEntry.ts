import { pgTable, serial, text, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const timetableEntryTable = pgTable("timetable_entry", {
  id: serial("id").primaryKey(),
  userEmail: text("user_email").notNull(),
  dayNumber: integer("day_number").notNull(),
  subject: text("subject").notNull(),
  topic: text("topic").notNull(),
  allocatedHours: real("allocated_hours").notNull(),
  isCompleted: boolean("is_completed").notNull().default(false),
  isAdaptiveBump: boolean("is_adaptive_bump").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTimetableEntrySchema = createInsertSchema(timetableEntryTable).omit({
  id: true,
  createdAt: true,
});

export type InsertTimetableEntry = z.infer<typeof insertTimetableEntrySchema>;
export type TimetableEntry = typeof timetableEntryTable.$inferSelect;
