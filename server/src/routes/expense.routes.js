import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { loadDbUser } from "../middleware/loadDbUser.js";
import { validate } from "../middleware/validate.js";
import {
  createExpenseSchema,
  updateExpenseSchema,
  expenseIdParamsSchema,
  listExpensesQuerySchema,
} from "../validators/expense.validator.js";
import {
  listExpenses,
  createExpense,
  getExpenseById,
  updateExpense,
  deleteExpense,
} from "../controllers/expense.controller.js";

const router = Router();

router.use(requireAuth, loadDbUser);

router.get("/", validate({ query: listExpensesQuerySchema }), listExpenses);

router.post("/", validate({ body: createExpenseSchema }), createExpense);

router.get(
  "/:id",
  validate({ params: expenseIdParamsSchema }),
  getExpenseById,
);

router.patch(
  "/:id",
  validate({ params: expenseIdParamsSchema, body: updateExpenseSchema }),
  updateExpense,
);

router.delete(
  "/:id",
  validate({ params: expenseIdParamsSchema }),
  deleteExpense,
);

export default router;
