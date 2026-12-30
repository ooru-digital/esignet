/**
 * Normalize backend error codes so UI lookups are case-insensitive.
 * Some authenticators return AUTH_FAILED instead of auth_failed.
 */
export function normalizeErrorCode(errorCode) {
  return typeof errorCode === "string" ? errorCode.trim().toLowerCase() : "";
}

function findOtpErrorKey(normalized, langConfig) {
  const otpErrors = langConfig?.errors?.otp;
  if (!otpErrors || !normalized) {
    return null;
  }
  if (otpErrors[normalized]) {
    return normalized;
  }
  return (
    Object.keys(otpErrors).find((key) => key.toLowerCase() === normalized) ||
    null
  );
}

/**
 * Resolve an OTP API error into an i18n key under the errors namespace.
 * Falls back to a generic authentication message so raw keys are never shown.
 */
export function resolveOtpErrorKey(errorCode, langConfig) {
  const normalized = normalizeErrorCode(errorCode);

  if (!normalized) {
    return "authentication_failed_msg";
  }

  const otpErrorKey = findOtpErrorKey(normalized, langConfig);
  if (otpErrorKey) {
    return `otp.${otpErrorKey}`;
  }

  if (normalized === "auth_failed") {
    return "otp.auth_failed";
  }

  if (normalized === "otp_expired" || normalized === "ida-ota-003") {
    return "otp.otp_expired";
  }

  if (langConfig?.errors?.[normalized]) {
    return normalized;
  }

  const topLevelKey = Object.keys(langConfig?.errors || {}).find(
    (key) => key.toLowerCase() === normalized
  );
  if (topLevelKey) {
    return topLevelKey;
  }

  return "authentication_failed_msg";
}

/**
 * Read masked OTP destinations from send-otp responses.
 * Accepts camelCase and snake_case field names.
 */
export function getMaskedOtpDestinations(response = {}) {
  return {
    maskedMobile:
      response?.maskedMobile || response?.masked_mobile || "",
    maskedEmail: response?.maskedEmail || response?.masked_email || "",
  };
}
