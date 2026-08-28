import { t } from "@/lib/i18n/kk";

/** Переводит код ошибки Firebase в казахское сообщение для ребёнка. */
export function authErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : error instanceof Error
        ? error.message
        : "";

  const e = t.auth.errors;
  switch (code) {
    case "FIREBASE_NOT_CONFIGURED":
    // Authentication ещё не включён в Firebase Console.
    case "auth/configuration-not-found":
    case "auth/operation-not-allowed":
      return e.notConfigured;
    case "auth/email-already-in-use":
      return e.emailInUse;
    case "auth/invalid-email":
      return e.emailInvalid;
    case "auth/weak-password":
      return e.passwordShort;
    case "auth/user-not-found":
      return e.userNotFound;
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return e.wrongPassword;
    case "auth/too-many-requests":
      return e.tooManyRequests;
    case "auth/network-request-failed":
      return e.network;
    default:
      return e.unknown;
  }
}
