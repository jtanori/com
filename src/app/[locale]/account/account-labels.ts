import { brandConfig } from "@/config/brand";
import { pendingMfaSecret } from "@/modules/identity/mfa-enrollment";
import { buildOtpAuthUri, displaySecret } from "@/modules/identity/totp";
import type { AccountDeletionRow, AccountDeletionStatus } from "@/modules/privacy/deletion";
import type { AccountDeletionPanelProps } from "@/components/surfaces/account/account-deletion-panel";
import type { AccountEmailPanelProps } from "@/components/surfaces/account/account-email-panel";
import { AccountSecurityPanel } from "@/components/surfaces/account/account-security-panel";

type Translate = (key: string) => string;

/** Error copy for the account deletion form; unknown codes fall back to generic. */
export function deletionErrorMessage(code: string | undefined, t: Translate): string | null {
  if (!code) return null;
  switch (code) {
    case "reauth_failed":
      return t("deletionErrorReauth");
    case "confirmation_required":
      return t("deletionErrorConfirmation");
    case "staff_account":
      return t("deletionErrorStaff");
    case "already_scheduled":
      return t("deletionErrorAlready");
    case "blocked":
      return t("deletionErrorBlocked");
    case "not_cancellable":
      return t("deletionErrorNotCancellable");
    case "not_found":
      return t("deletionErrorNotFound");
    default:
      return t("deletionErrorGeneric");
  }
}

/** Locale-formatted UTC date; deletion dates are stored as instants. */
export function formatDeletionDate(value: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(value);
}

export function isBlockedDeletion(status: AccountDeletionStatus | string): boolean {
  return status === "blocked";
}

/** Success banner copy for the account deletion flow. */
export function resolveDeletionNotice(
  query: { deletionRequested?: string; deletionCancelled?: string },
  t: Translate,
): string | null {
  if (query.deletionRequested === "1") return t("deletionSuccess");
  if (query.deletionCancelled === "1") return t("deletionCancelled");
  return null;
}

/** The active request rendered as display state, keeping date logic out of the route. */
export function deletionPanelState(
  active: AccountDeletionRow | null,
  locale: string,
): { scheduledFor: string | null; blocked: boolean; executing: boolean } {
  return {
    scheduledFor: active ? formatDeletionDate(active.scheduledFor, locale) : null,
    blocked: active ? isBlockedDeletion(active.status) : false,
    executing: active?.status === "executing",
  };
}

/** Security-tab failures; all are generic enough not to distinguish secret values. */
export function securityErrorMessage(code: string | undefined, t: Translate): string | null {
  if (!code) return null;
  switch (code) {
    case "reauth":
      return t("securityErrorReauth");
    case "code":
      return t("securityErrorCode");
    case "expired":
      return t("securityErrorExpired");
    case "session":
      return t("securityErrorSession");
    case "password":
      return t("securityErrorPassword");
    case "rate_limited":
      return t("securityErrorRateLimited");
    default:
      return t("securityErrorGeneric");
  }
}

export function resolveSecurityNotice(
  query: { securityNotice?: string },
  t: Translate,
): string | null {
  switch (query.securityNotice) {
    case "password":
      return t("securityNoticePassword");
    case "mfa_enabled":
      return t("securityNoticeMfaEnabled");
    case "mfa_disabled":
      return t("securityNoticeMfaDisabled");
    case "mfa_cancelled":
      return t("securityNoticeMfaCancelled");
    default:
      return null;
  }
}

export function emailErrorMessage(code: string | undefined, t: Translate): string | null {
  if (!code) return null;
  switch (code) {
    case "reauth_failed":
      return t("emailErrorReauth");
    case "email_unchanged":
      return t("emailErrorUnchanged");
    case "email_taken":
      return t("emailErrorTaken");
    case "email_changed":
      return t("emailErrorChanged");
    case "expired_token":
      return t("emailErrorExpired");
    case "send_failed":
      return t("emailErrorSend");
    case "invalid_email":
      return t("emailErrorInvalid");
    case "rate_limited":
      return t("emailErrorRateLimited");
    default:
      return t("emailErrorGeneric");
  }
}

export function resolveEmailNotice(
  query: {
    emailVerificationSent?: string;
    emailChangeSent?: string;
    emailVerified?: string;
  },
  t: Translate,
): string | null {
  if (query.emailVerified === "1") return t("emailVerifiedNotice");
  if (query.emailChangeSent === "1") return t("emailChangeSentNotice");
  if (query.emailVerificationSent === "1") return t("emailVerificationSentNotice");
  return null;
}

export function buildDeletionPanelProps(input: {
  locale: string;
  t: Translate;
  state: { scheduledFor: string | null; blocked: boolean; executing: boolean };
  error: string | null;
  notice: string | null;
  requestAction: AccountDeletionPanelProps["requestAction"];
  cancelAction: AccountDeletionPanelProps["cancelAction"];
}): AccountDeletionPanelProps {
  const { locale, t, state, error, notice, requestAction, cancelAction } = input;
  return {
    locale,
    title: t("deletionTitle"),
    description: t("deletionDescription"),
    passwordLabel: t("deletionPasswordLabel"),
    totpLabel: t("deletionTotpLabel"),
    confirmationLabel: t("deletionConfirmationLabel"),
    confirmationHint: t("deletionConfirmationHint"),
    submitLabel: t("deletionSubmit"),
    requestAction,
    cancelAction,
    cancelLabel: t("deletionCancel"),
    scheduledFor: state.scheduledFor,
    blocked: state.blocked,
    executing: state.executing,
    scheduledLabel: t("deletionScheduled"),
    blockedLabel: t("deletionBlocked"),
    executingLabel: t("deletionExecuting"),
    error,
    notice,
  };
}

export function buildEmailPanelProps(input: {
  locale: string;
  t: Translate;
  currentEmail: string;
  verified: boolean;
  error: string | null;
  notice: string | null;
  sendAction: AccountEmailPanelProps["sendAction"];
  changeAction: AccountEmailPanelProps["changeAction"];
}): AccountEmailPanelProps {
  const { locale, t, currentEmail, verified, error, notice, sendAction, changeAction } = input;
  return {
    locale,
    title: t("emailTitle"),
    description: t("emailDescription"),
    currentEmail,
    statusLabel: t("emailStatusLabel"),
    verified,
    verifiedLabel: t("emailVerifiedLabel"),
    unverifiedLabel: t("emailUnverifiedLabel"),
    sendButton: t("emailSendVerification"),
    sendAction,
    changeTitle: t("emailChangeTitle"),
    changeDescription: t("emailChangeDescription"),
    newEmailLabel: t("emailNewLabel"),
    passwordLabel: t("emailPasswordLabel"),
    totpLabel: t("emailTotpLabel"),
    changeButton: t("emailChangeButton"),
    changeAction,
    error,
    notice,
  };
}

type AccountSecurityPanelProps = Parameters<typeof AccountSecurityPanel>[0];

/** Pending enrollment material for the security tab; null outside its lifetime. */
export function buildPendingMfaSetup(input: {
  email: string;
  row:
    | {
        mfaPendingSecret: string | null;
        mfaPendingExpiresAt: Date | null;
        mfaPendingSession?: string | null;
      }
    | undefined;
  sessionKey: string | null;
  locale: string;
}): { secret: string; otpauthUri: string; expiresAt: string } | null {
  const pending = input.row ? pendingMfaSecret(input.row, input.sessionKey) : null;
  if (!pending || !input.row?.mfaPendingExpiresAt) return null;
  return {
    secret: displaySecret(pending),
    otpauthUri: buildOtpAuthUri({
      issuer: brandConfig.name,
      account: input.email,
      secret: pending,
    }),
    expiresAt: formatSetupExpiry(input.row.mfaPendingExpiresAt, input.locale),
  };
}

/** A ten-minute window needs minutes, not just a date, and an explicit zone. */
export function formatSetupExpiry(value: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(value);
}

export interface AccountSecurityQuery {
  deletionError?: string;
  emailError?: string;
  deletionRequested?: string;
  deletionCancelled?: string;
  emailVerificationSent?: string;
  emailChangeSent?: string;
  emailVerified?: string;
  mfaSetup?: string;
  securityError?: string;
  securityNotice?: string;
}

/** One route-owned object for the whole security tab, keeping the page a route. */
export function buildAccountSecurityPanelProps(input: {
  locale: string;
  t: Translate;
  email: string;
  verified: boolean;
  query: AccountSecurityQuery;
  deletion: AccountDeletionRow | null;
  changePasswordAction: AccountSecurityPanelProps["passwordAction"];
  beginMfaAction: AccountSecurityPanelProps["beginMfaAction"];
  confirmMfaAction: AccountSecurityPanelProps["confirmMfaAction"];
  cancelMfaAction: AccountSecurityPanelProps["cancelMfaAction"];
  disableMfaAction: AccountSecurityPanelProps["disableMfaAction"];
  mfaEnabled: boolean;
  pendingRow:
    | {
        mfaPendingSecret: string | null;
        mfaPendingExpiresAt: Date | null;
        mfaPendingSession?: string | null;
      }
    | undefined;
  sessionKey: string | null;
  requestDeletionAction: AccountSecurityPanelProps["deletion"]["requestAction"];
  cancelDeletionAction: AccountSecurityPanelProps["deletion"]["cancelAction"];
  sendVerificationAction: AccountSecurityPanelProps["email"]["sendAction"];
  changeEmailAction: AccountSecurityPanelProps["email"]["changeAction"];
}): AccountSecurityPanelProps {
  const { locale, t, query } = input;
  const deletionState = deletionPanelState(input.deletion, locale);
  const pendingSetup = buildPendingMfaSetup({
    email: input.email,
    row: input.pendingRow,
    sessionKey: input.sessionKey,
    locale,
  });
  return {
    locale,
    passwordTitle: t("changePassword"),
    passwordLabel: t("newPassword"),
    currentPasswordLabel: t("emailPasswordLabel"),
    totpLabel: t("deletionTotpLabel"),
    passwordRequiresTotp: input.mfaEnabled,
    passwordButton: t("updatePasswordButton"),
    passwordAction: input.changePasswordAction,
    mfaTitle: t("mfaTitle"),
    statusLabel: t("statusLabel"),
    mfaEnabled: input.mfaEnabled,
    enabledLabel: t("mfaEnabled"),
    disabledLabel: t("mfaDisabled"),
    mfaDescription: t("mfaDescription"),
    enableLabel: t("enableMfa"),
    replaceLabel: t("replaceMfa"),
    disableLabel: t("disableMfa"),
    beginMfaAction: input.beginMfaAction,
    confirmMfaAction: input.confirmMfaAction,
    cancelMfaAction: input.cancelMfaAction,
    disableMfaAction: input.disableMfaAction,
    setupTitle: t("mfaSetupTitle"),
    setupDescription: t("mfaSetupDescription"),
    setupSecretLabel: t("mfaSecretLabel"),
    setupUriLabel: t("mfaSetupUriLabel"),
    setupExpiresLabel: t("mfaSetupExpiresLabel"),
    setupCodeLabel: t("deletionTotpLabel"),
    setupConfirmLabel: t("mfaSetupConfirm"),
    setupCancelLabel: t("mfaSetupCancel"),
    setupSecret: pendingSetup?.secret ?? null,
    setupUri: pendingSetup?.otpauthUri ?? null,
    setupExpiresAt: pendingSetup?.expiresAt ?? null,
    securityError: securityErrorMessage(query.securityError, t),
    securityNotice: resolveSecurityNotice(query, t),
    dataTitle: t("dataTitle"),
    dataDescription: t("dataDescription"),
    dataButton: t("dataButton"),
    dataHref: "/api/v1/account/export",
    email: buildEmailPanelProps({
      locale,
      t,
      currentEmail: input.email,
      verified: input.verified,
      error: emailErrorMessage(query.emailError, t),
      notice: resolveEmailNotice(query, t),
      sendAction: input.sendVerificationAction,
      changeAction: input.changeEmailAction,
    }),
    deletion: buildDeletionPanelProps({
      locale,
      t,
      state: deletionState,
      error: deletionErrorMessage(query.deletionError, t),
      notice: resolveDeletionNotice(query, t),
      requestAction: input.requestDeletionAction,
      cancelAction: input.cancelDeletionAction,
    }),
  };
}
