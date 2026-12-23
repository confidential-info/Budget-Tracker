import * as budgetService from "../services/budget.service.js";
import { sendSuccess } from "../utils/response.js";

export async function listBudgets(req, res) {
  const budgets = await budgetService.listBudgets(
    req.dbUser,
    req.validated.query,
  );
  return sendSuccess(res, {
    message: "Budgets fetched successfully",
    data: budgets,
  });
}

export async function createBudget(req, res) {
  const budget = await budgetService.createBudget(
    req.dbUser,
    req.validated.body,
  );
  return sendSuccess(res, {
    status: 201,
    message: "Budget created successfully",
    data: budget,
  });
}

export async function getBudgetById(req, res) {
  const budget = await budgetService.getBudgetById(
    req.dbUser,
    req.validated.params.id,
  );
  return sendSuccess(res, {
    message: "Budget fetched successfully",
    data: budget,
  });
}

export async function updateBudget(req, res) {
  const budget = await budgetService.updateBudget(
    req.dbUser,
    req.validated.params.id,
    req.validated.body,
  );
  return sendSuccess(res, {
    message: "Budget updated successfully",
    data: budget,
  });
}

export async function deleteBudget(req, res) {
  await budgetService.deleteBudget(req.dbUser, req.validated.params.id);
  return res.status(204).send();
}
