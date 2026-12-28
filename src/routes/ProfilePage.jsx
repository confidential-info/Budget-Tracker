import { useCallback, useEffect, useState } from "react";

//Authorization Import i.e. Clerk
import { useClerk, useUser } from "@clerk/clerk-react";

//HeroIcon Import
import {
  ArrowPathIcon,
  CameraIcon,
  EnvelopeIcon,
  PhoneIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

//Pop-Up Import
import { toast } from "react-toastify";

//API Import
import { useApi } from "../hooks/useApi";
import { getApiErrorMessage } from "../utils/api";

const EMPTY_PROFILE = {
  fullName: "",
  email: "",
  metadata: {
    phone: "",
    bio: "",
  },
};

const INPUT_CLASS =
  "w-full rounded-lg border border-line-input bg-surface-input px-4 py-2.5 text-sm text-content-primary placeholder:text-content-placeholder focus:border-transparent focus:outline-none focus:ring-2 focus:ring-focus disabled:cursor-not-allowed disabled:opacity-60";

const ERROR_INPUT_CLASS = "border-content-danger";

function getInitials(name) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, "");
  return (
    /^\+?[0-9\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15
  );
}

function ProfilePage() {
  const request = useApi();
  const { user } = useUser();
  const { openUserProfile } = useClerk();
  const userId = user?.id;

  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [savedProfile, setSavedProfile] = useState(EMPTY_PROFILE);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [imageFailed, setImageFailed] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    setLoadError(null);

    try {
      const data = await request("/api/v1/profile");
      const nextProfile = {
        fullName: data?.fullName ?? "",
        email: data?.email ?? "",
        metadata: {
          phone: data?.metadata?.phone ?? "",
          bio: data?.metadata?.bio ?? "",
        },
      };

      setProfile(nextProfile);
      setSavedProfile(nextProfile);
      setFieldErrors({});
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [request, userId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    setImageFailed(false);
  }, [user?.imageUrl]);

  const displayName =
    profile.fullName || savedProfile.fullName || user?.fullName;

  const isDirty =
    profile.fullName.trim() !== savedProfile.fullName.trim() ||
    profile.metadata.phone.trim() !== savedProfile.metadata.phone.trim() ||
    profile.metadata.bio.trim() !== savedProfile.metadata.bio.trim();

  const handleFullNameChange = (event) => {
    const { value } = event.target;
    setProfile((prev) => ({ ...prev, fullName: value }));
    if (fieldErrors.fullName) {
      setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
    }
  };

  const handlePhoneChange = (event) => {
    const { value } = event.target;
    setProfile((prev) => ({
      ...prev,
      metadata: { ...prev.metadata, phone: value },
    }));
    if (fieldErrors.phone) {
      setFieldErrors((prev) => ({ ...prev, phone: undefined }));
    }
  };

  const handleBioChange = (event) => {
    const { value } = event.target;
    setProfile((prev) => ({
      ...prev,
      metadata: { ...prev.metadata, bio: value },
    }));
    if (fieldErrors.bio) {
      setFieldErrors((prev) => ({ ...prev, bio: undefined }));
    }
  };

  const handleReset = () => {
    setProfile(savedProfile);
    setFieldErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    const nextProfile = {
      fullName: profile.fullName.trim(),
      metadata: {
        phone: profile.metadata.phone.trim(),
        bio: profile.metadata.bio.trim(),
      },
    };

    const errors = {};

    if (!nextProfile.fullName) {
      errors.fullName = "Full name is required.";
    }
    if (
      nextProfile.metadata.phone &&
      !isValidPhone(nextProfile.metadata.phone)
    ) {
      errors.phone = "Enter a valid phone number (7 to 15 digits).";
    }
    if (nextProfile.metadata.bio.length > 500) {
      errors.bio = "Bio must be at most 500 characters.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);

    try {
      const updated = await request("/api/v1/profile", {
        method: "PATCH",
        body: nextProfile,
      });

      const updatedProfile = {
        fullName: updated?.fullName ?? "",
        email: updated?.email ?? "",
        metadata: {
          phone: updated?.metadata?.phone ?? "",
          bio: updated?.metadata?.bio ?? "",
        },
      };
      const nameChanged =
        updatedProfile.fullName !== savedProfile.fullName.trim();

      setProfile(updatedProfile);
      setSavedProfile(updatedProfile);
      setFieldErrors({});

      if (nameChanged && user?.update) {
        const [firstName, ...lastNameParts] =
          updatedProfile.fullName.split(/\s+/);

        try {
          // Keep the name shown in the sidebar and dashboard in sync with Clerk.
          await user.update({
            firstName,
            lastName: lastNameParts.join(" "),
          });
        } catch (clerkError) {
          console.error("Failed to sync name with Clerk:", clerkError);
          toast.info(
            "Profile saved. Your name could not be updated in your sign-in account.",
          );
        }
      }

      toast.success("Profile updated successfully");
    } catch (err) {
      const serverErrors = {};

      for (const item of err?.errors ?? []) {
        if (item.field === "fullName") serverErrors.fullName = item.message;
        else if (item.field === "metadata.phone")
          serverErrors.phone = item.message;
        else if (item.field === "metadata.bio") serverErrors.bio = item.message;
      }

      if (Object.keys(serverErrors).length > 0) {
        setFieldErrors(serverErrors);
      }

      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full min-w-0 p-8 text-left">
      <div className="w-full min-w-0">
        <h2 className="font-bold text-3xl">Profile</h2>
        <p className="text-content-muted mt-1">
          View and update your personal information.
        </p>

        <section
          aria-label="Profile details"
          className="mt-6 w-full rounded-xl border border-line-primary bg-surface-card p-6 shadow-sm sm:p-8"
        >
          {/* Profile picture */}
          <div className="flex flex-wrap items-center gap-5">
            <div className="relative shrink-0">
              {user?.imageUrl && !imageFailed ? (
                <img
                  src={user.imageUrl}
                  alt={`${displayName || "User"} avatar`}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="size-28 rounded-full border-4 border-line-primary object-cover shadow-sm"
                />
              ) : (
                <div
                  role="img"
                  aria-label={`${displayName || "User"} avatar`}
                  className="flex size-28 items-center justify-center rounded-full border-4 border-line-primary bg-surface-accent text-3xl font-bold text-content-accent-strong shadow-sm"
                >
                  {getInitials(displayName)}
                </div>
              )}
              <span className="absolute bottom-1 right-1 flex size-8 items-center justify-center rounded-full border border-line-primary bg-surface-card text-content-secondary shadow-sm">
                <CameraIcon className="size-4" />
              </span>
            </div>

            <div>
              <h3 className="font-semibold text-content-primary">
                Profile picture
              </h3>
              <p className="mt-1 text-sm text-content-muted">
                Update your photo and account details securely in your account
                settings.
              </p>
              <button
                type="button"
                onClick={() => openUserProfile()}
                className="mt-3 rounded-lg border border-button-secondary-border bg-button-secondary px-3 py-1.5 text-sm font-medium text-button-secondary-text hover:bg-button-secondary-hover focus:outline-none focus:ring-2 focus:ring-focus"
              >
                Change photo
              </button>
            </div>
          </div>

          {loading ? (
            <div
              className="mt-7 space-y-5"
              role="status"
              aria-label="Loading profile"
            >
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="mb-2 h-4 w-28 rounded bg-surface-skeleton" />
                  <div className="h-11 w-full rounded-lg bg-surface-skeleton" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="mt-7 rounded-lg border border-alert-danger-border bg-alert-danger-bg px-4 py-3 text-alert-danger-text"
            >
              <p>Error loading profile: {getApiErrorMessage(loadError)}</p>
              <button
                type="button"
                onClick={loadProfile}
                className="mt-3 rounded-lg border border-button-secondary-border bg-button-secondary px-3 py-1.5 text-sm font-medium text-button-secondary-text hover:bg-button-secondary-hover focus:outline-none focus:ring-2 focus:ring-focus"
              >
                Try again
              </button>
            </div>
          ) : (
            <form className="mt-7 space-y-5" onSubmit={handleSubmit} noValidate>
              {/* Full name */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-full-name"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-content-primary"
                  >
                    <UserIcon className="size-4 text-content-muted" />
                    Full Name
                  </label>
                  <input
                    id="profile-full-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={profile.fullName}
                    onChange={handleFullNameChange}
                    maxLength={100}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    aria-describedby={
                      fieldErrors.fullName
                        ? "profile-full-name-error"
                        : undefined
                    }
                    className={`${INPUT_CLASS} ${
                      fieldErrors.fullName ? ERROR_INPUT_CLASS : ""
                    }`}
                  />
                  {fieldErrors.fullName && (
                    <p
                      id="profile-full-name-error"
                      className="mt-1.5 text-xs text-content-danger"
                    >
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-content-primary"
                  >
                    <EnvelopeIcon className="size-4 text-content-muted" />
                    Email ID{" "}
                    <span className="text-xs text-content-muted">
                      (Managed by sign-in account)
                    </span>
                  </label>
                  <input
                    id="profile-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={profile.email}
                    disabled
                    aria-readonly="true"
                    className={`${INPUT_CLASS} cursor-not-allowed bg-surface-control text-content-muted`}
                  />
                </div>
              </div>

              {/* Phone number */}
              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-content-primary"
                >
                  <PhoneIcon className="size-4 text-content-muted" />
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={profile.metadata.phone}
                  onChange={handlePhoneChange}
                  maxLength={30}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={
                    fieldErrors.phone ? "profile-phone-error" : undefined
                  }
                  className={`${INPUT_CLASS} ${
                    fieldErrors.phone ? ERROR_INPUT_CLASS : ""
                  }`}
                />
                {fieldErrors.phone && (
                  <p
                    id="profile-phone-error"
                    className="mt-1.5 text-xs text-content-danger"
                  >
                    {fieldErrors.phone}
                  </p>
                )}
              </div>

              {/* Bio */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="profile-bio"
                    className="text-sm font-medium text-content-primary"
                  >
                    Bio{" "}
                    <span className="text-xs text-content-muted">
                      (A short description about you. You can edit this
                      anytime.)
                    </span>
                  </label>
                  <span className="text-xs text-content-muted">
                    {profile.metadata.bio.length}/500
                  </span>
                </div>
                <textarea
                  id="profile-bio"
                  name="bio"
                  rows={4}
                  maxLength={500}
                  placeholder="Tell us a little about yourself..."
                  value={profile.metadata.bio}
                  onChange={handleBioChange}
                  aria-invalid={Boolean(fieldErrors.bio)}
                  aria-describedby="profile-bio-hint"
                  className={`${INPUT_CLASS} min-h-[112px] resize-y ${
                    fieldErrors.bio ? ERROR_INPUT_CLASS : ""
                  }`}
                />
                {fieldErrors.bio && (
                  <p
                    id="profile-bio-hint"
                    className="mt-1.5 text-xs text-content-danger"
                  >
                    {fieldErrors.bio}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-line-primary pt-5">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!isDirty || saving}
                  className="rounded-lg border border-button-secondary-border bg-button-secondary px-4 py-2 text-sm font-medium text-button-secondary-text hover:bg-button-secondary-hover focus:outline-none focus:ring-2 focus:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={!isDirty || saving}
                  className="inline-flex min-w-[140px] items-center justify-center gap-2 rounded-lg border border-button-default-border bg-button-default px-4 py-2 text-sm font-medium text-button-default-text hover:bg-button-default-hover focus:outline-none focus:ring-2 focus:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && <ArrowPathIcon className="size-4 animate-spin" />}
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
