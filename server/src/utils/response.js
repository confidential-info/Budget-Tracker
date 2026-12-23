export function sendSuccess(res, { status = 200, message, data } = {}) {
  const payload = { success: true };
  if (message) {
    payload.message = message;
  }

  if (data !== undefined) {
    payload.data = data;
  }

  return res.status(status).json(payload);
}

export function sendError(
  res,
  { status = 500, message = "Internal server error", errors } = {},
) {
  const payload = {
    success: false,
    message,
  };

  if (errors?.length) {
    payload.errors = errors;
  }

  return res.status(status).json(payload);
}
