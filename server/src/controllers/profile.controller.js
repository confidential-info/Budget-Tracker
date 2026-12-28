import { sendSuccess } from "../utils/response.js";
import {
  serializeProfile,
  updateProfile as updateProfileService,
} from "../services/users.service.js";

export async function getProfile(req, res) {
  return sendSuccess(res, {
    message: "Profile fetched successfully",
    data: serializeProfile(req.dbUser),
  });
}

export async function updateProfile(req, res) {
  const profile = await updateProfileService(req.dbUser, req.validated.body);

  return sendSuccess(res, {
    message: "Profile updated successfully",
    data: profile,
  });
}
