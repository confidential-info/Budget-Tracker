import { string, z } from "zod";

const fullNameSchema = z
  .string()
  .trim()
  .min(1, "Full name is required")
  .max(100, "Full name must be at most 100 characters");

const phoneSchema = z
  .string()
  .trim()
  .max(30, "Phone number must be at most 30 characters")
  .refine((value) => {
    if (!value) return true;

    const digits = value.replace(/\D/g, "");
    return (
      /^\+?[0-9\s().-]+$/.test(value) &&
      digits.length >= 7 &&
      digits.length <= 15
    );
  }, "Enter a valid phone number");

const bioSchema = z
  .string()
  .trim()
  .max(500, "Bio must be at most 500 characters");

export const updateProfileSchema = z
  .object({
    fullName: fullNameSchema.optional(),
    metadata: z
      .object({
        phone: phoneSchema.optional(),
        bio: bioSchema.optional(),
      }).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
