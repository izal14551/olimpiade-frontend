import {API_BASE_URL, ApiError, apiRequest} from "@/lib/api/client";
import type {StaffRole} from "@/lib/enums/role";

export interface StaffRoleAssignment {
  event_uuid: string | null;
  event_name: string | null;
  role: StaffRole;
}

export interface AuthUser {
  uuid: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  email_verified_at: string | null;
  mfa_enabled: boolean;
  staff_roles: StaffRoleAssignment[];
}

export interface AuthUserResponse {
  message?: string;
  user: AuthUser;
}

export interface MessageResponse {
  message: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
  password_confirmation: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

export interface ResetPasswordPayload {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export function registerUser(
  payload: RegisterPayload,
): Promise<AuthUserResponse> {
  return apiRequest<AuthUserResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload: LoginPayload): Promise<AuthUserResponse> {
  return apiRequest<AuthUserResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logoutUser(): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/api/v1/auth/logout", {
    method: "POST",
  });
}

export function fetchCurrentUser(): Promise<AuthUserResponse> {
  return apiRequest<AuthUserResponse>("/api/v1/auth/me", {
    method: "GET",
  });
}

export function resendVerificationEmail(): Promise<MessageResponse> {
  return apiRequest<MessageResponse>(
    "/api/v1/auth/email/verification-notification",
    {
      method: "POST",
    },
  );
}

export function verifyEmailBySignedUrl(
  verifyUrl: string,
): Promise<AuthUserResponse> {
  let parsed: URL;
  try {
    parsed = new URL(verifyUrl);
  } catch {
    throw new ApiError({
      code: "INVALID_VERIFICATION_LINK",
      message: "Tautan verifikasi email tidak valid.",
      status: 400,
    });
  }

  const allowedOrigin = new URL(API_BASE_URL).origin;
  if (
    parsed.origin !== allowedOrigin ||
    !parsed.pathname.startsWith("/api/v1/auth/email/verify/")
  ) {
    throw new ApiError({
      code: "INVALID_VERIFICATION_LINK",
      message: "Tautan verifikasi email tidak valid.",
      status: 403,
    });
  }

  return apiRequest<AuthUserResponse>(`${parsed.pathname}${parsed.search}`, {
    method: "GET",
  });
}

export function forgotPassword(email: string): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/api/v1/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({email}),
  });
}

export function resetPassword(
  payload: ResetPasswordPayload,
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/api/v1/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Validate redirect target to prevent open redirects; allows only internal paths.
 */
export function getSafeRedirectPath(
  raw: string | null,
  fallback = "/app",
): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return fallback;
  }

  return raw;
}
