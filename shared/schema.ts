
import { pgTable, text, serial, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We need a minimal schema to satisfy the build system, 
// even though this is a frontend-only app.
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  theme: text("theme").default("light"),
  language: text("language").default("en-US"),
  speechRate: text("speech_rate").default("1"),
});

export const insertSettingsSchema = createInsertSchema(settings);
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;
