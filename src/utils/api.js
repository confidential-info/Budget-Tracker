const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Calls the Express API and returns the `data` property of the response envelope.
 * Throws ApiError for network failures or non-success responses.
 */
export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = { Accept: "application/json" };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Make sure the API is running.",
      0,
    );
  }

  if (response.status === 204) {
    return null;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Response was not JSON; fall back to the status code message below.
  }

  if (!response.ok || payload?.success === false) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.errors || [],
    );
  }

  return payload?.data;
}

export function getApiErrorMessage(error) {
  if (error?.errors?.length) {
    return `${error.message}: ${error.errors
      .map((item) => item.message)
      .join(", ")}`;
  }

  return error?.message || "Something went wrong. Please try again.";
}
