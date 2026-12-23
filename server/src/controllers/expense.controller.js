import * as expenseService from "../services/expense.service.js";
import { sendSuccess } from "../utils/response.js";

export async function listExpenses(req, res) {
  const result = await expenseService.listExpenses(
    req.dbUser,
    req.validated.query,
  );

  return sendSuccess(res, {
    message: "Expenses fetched successfully",
    data: result,
  });
}

export async function createExpense(req, res) {
  const expense = await expenseService.createExpense(
    req.dbUser,
    req.validated.body,
  );

  return sendSuccess(res, {
    status: 201,
    message: "Expense created successfully",
    data: expense,
  });
}

export async function getExpenseById(req, res) {
  const expense = await expenseService.getExpenseById(
    req.dbUser,
    req.validated.params.id,
  );

  return sendSuccess(res, {
    message: "Expense fetched successfully",
    data: expense,
  });
}

export async function updateExpense(req, res) {
  const expense = await expenseService.updateExpense(
    req.dbUser,
    req.validated.params.id,
    req.validated.body,
  );

  return sendSuccess(res, {
    message: "Expense updated successfully",
    data: expense,
  });
}

export async function deleteExpense(req, res) {
  await expenseService.deleteExpense(req.dbUser, req.validated.params.id);
  return res.status(204).send();
}
