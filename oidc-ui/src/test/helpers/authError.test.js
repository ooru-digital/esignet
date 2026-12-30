import {
  getMaskedOtpDestinations,
  normalizeErrorCode,
  resolveOtpErrorKey,
} from "../../helpers/authError";

const langConfig = {
  errors: {
    invalid_transaction: "Transaction is invalid",
    otp: {
      auth_failed: "OTP authentication failed. Please try again.",
      invalid_challenge: "The OTP you entered is not valid.",
      otp_expired: "This OTP has expired. Please request a new one.",
    },
  },
};

describe("authError helpers", () => {
  it("normalizes AUTH_FAILED to auth_failed", () => {
    expect(normalizeErrorCode("AUTH_FAILED")).toBe("auth_failed");
  });

  it("maps AUTH_FAILED to the OTP auth_failed translation key", () => {
    expect(resolveOtpErrorKey("AUTH_FAILED", langConfig)).toBe("otp.auth_failed");
  });

  it("maps known OTP error codes to otp-prefixed keys", () => {
    expect(resolveOtpErrorKey("invalid_challenge", langConfig)).toBe(
      "otp.invalid_challenge"
    );
  });

  it("maps expired OTP error codes to the otp_expired translation key", () => {
    expect(resolveOtpErrorKey("otp_expired", langConfig)).toBe("otp.otp_expired");
    expect(resolveOtpErrorKey("IDA-OTA-003", langConfig)).toBe("otp.otp_expired");
  });

  it("falls back to a generic message for unknown error codes", () => {
    expect(resolveOtpErrorKey("SOME_UNKNOWN_CODE", langConfig)).toBe(
      "authentication_failed_msg"
    );
  });

  it("reads masked destinations from camelCase or snake_case responses", () => {
    expect(
      getMaskedOtpDestinations({
        maskedMobile: "XXXXXX1234",
        maskedEmail: "uXXr@example.com",
      })
    ).toEqual({
      maskedMobile: "XXXXXX1234",
      maskedEmail: "uXXr@example.com",
    });

    expect(
      getMaskedOtpDestinations({
        masked_mobile: "XXXXXX1234",
        masked_email: "uXXr@example.com",
      })
    ).toEqual({
      maskedMobile: "XXXXXX1234",
      maskedEmail: "uXXr@example.com",
    });
  });
});
