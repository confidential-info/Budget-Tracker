import { ApiError } from "../utils/ApiError.js";

const REQUEST_PARTS = ["params", "query", "body"];

export function validate(schemas) {
  return function validateRequest(req, res, next) {
    const validated = {};

    for (const part of REQUEST_PARTS) {
      const schema = schemas[part];
      if (!schema) continue;

      const input = req[part] ?? {};
      const result = schema.safeParse(input);

      if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
          field: issue.path.join(".") || part,
          message: issue.message,
        }));

        return next(new ApiError(400, "Validation failed", errors));
      }

      validated[part] = result.data;
    }

    req.validated = validated;
    next();
  };
}
