import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { loadDbUser } from "../middleware/loadDbUser.js";
import { validate } from "../middleware/validate.js";
import {
  budgetIdParamsSchema,
  createBudgetSchema,
  listBudgetsQuerySchema,
  updateBudgetSchema,
} from "../validators/budget.validator.js";
import {
  createBudget,
  deleteBudget,
  getBudgetById,
  listBudgets,
  updateBudget,
} from "../controllers/budget.controller.js";

const router = Router();

router.use(requireAuth, loadDbUser);

router.get("/", validate({ query: listBudgetsQuerySchema }), listBudgets);
router.post("/", validate({ body: createBudgetSchema }), createBudget);
router.get("/:id", validate({ params: budgetIdParamsSchema }), getBudgetById);
router.patch(
  "/:id",
  validate({ params: budgetIdParamsSchema, body: updateBudgetSchema }),
  updateBudget,
);
router.delete("/:id", validate({ params: budgetIdParamsSchema }), deleteBudget);

export default router;
