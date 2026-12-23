import { ensureDbUser } from "../services/users.service.js";

export async function loadDbUser(req, res, next) {
  req.dbUser = await ensureDbUser(req.userId);
  next();
}
