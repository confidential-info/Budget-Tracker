import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .min(1, "Budget name is required")
  .max(100, "Budget name must be at most 100 characters");

const amountSchema = z.coerce
  .number()
  .finite("Amount must be a finite number")
  .positive("Amount must be greater than zero");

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

const budgetFields = {
  name: nameSchema,
  amount: amountSchema,
  icon: z
    .string()
    .trim()
    .max(16, "Icon must be at most 16 characters")
    .optional(),
  month: monthSchema,
  year: yearSchema,
};

export const createBudgetSchema = z.object(budgetFields).strict();

export const updateBudgetSchema = z
  .object(budgetFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });

export const budgetIdParamsSchema = z
  .object({
    id: z.coerce
      .number()
      .int("Budget ID must be an integer")
      .positive("Budget ID must be positive"),
  })
  .strict();

export const listBudgetsQuerySchema = z
  .object({
    month: monthSchema.optional(),
    year: yearSchema.optional(),
    search: z
      .string()
      .trim()
      .max(100, "Search must be at most 100 characters")
      .optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  })
  .strict();
