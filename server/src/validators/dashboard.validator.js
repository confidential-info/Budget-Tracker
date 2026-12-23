import { z } from "zod";

const monthSchema = z.coerce
  .number()
  .int("Month must be an integer")
  .min(1, "Month must be between 1 and 12")
  .max(12, "Month must be between 1 and 12");

const yearSchema = z.coerce
  .number()
  .int("Year must be an integer")
  .min(2000, "Year must be 2000 or later")
  .max(2100, "Year must be 2100 or earlier");

export const dashboardQuerySchema = z
  .object({
    month: monthSchema.optional(),
    year: yearSchema.optional(),
    trendMonths: z.coerce
      .number()
      .int("trendMonths must be an integer")
      .min(1, "trendMonths must be at least 1")
      .max(24, "trendMonths must be at most 24")
      .default(6),
  })
  .strict();
