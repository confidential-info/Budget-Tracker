import { z } from "zod";

const positiveId = (label) =>
  z.coerce
    .number()
    .int(`${label} must be an integer`)
    .positive(`${label} must be positive`);

const nameSchema = z
  .string()
  .trim()
  .min(1, "Expense name is required")
  .max(100, "Expense name must be at most 100 characters");

const amountSchema = z.coerce
  .number()
  .finite("Amount must be a finite number")
  .positive("Amount must be greater than zero")
  .max(999999999, "Amount is too large");

function isValidCalendarDate(value) {
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine(isValidCalendarDate, "Date is not a valid calendar date");

const expenseFields = {
  name: nameSchema,
  amount: amountSchema,
  date: dateSchema,
};

// Create: budgetId is required because the endpoint is top-level.
export const createExpenseSchema = z
  .object({
    ...expenseFields,
    budgetId: positiveId("Budget ID"),
  })
  .strict();

// Update: can change name/amount/date, cannot move the expense to another budget.
export const updateExpenseSchema = z
  .object(expenseFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });

export const expenseIdParamsSchema = z
  .object({ id: positiveId("Expense ID") })
  .strict();

export const listExpensesQuerySchema = z
  .object({
    budgetId: positiveId("Budget ID").optional(),
    search: z
      .string()
      .trim()
      .max(100, "Search must be at most 100 characters")
      .optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["date", "amount", "name", "id"]).default("date"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict()
  .refine(
    (query) =>
      !query.startDate || !query.endDate || query.startDate <= query.endDate,
    {
      message: "endDate must be on or after startDate",
      path: ["endDate"],
    },
  );
