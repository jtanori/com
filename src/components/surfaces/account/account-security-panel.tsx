import { AdminFormSection } from "@/components/surfaces/admin/admin-form-section";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AccountDeletionPanel, type AccountDeletionPanelProps } from "./account-deletion-panel";
import { AccountEmailPanel, type AccountEmailPanelProps } from "./account-email-panel";

/**
 * Security tab of the account surface (ISS-203, ISS-314).
 *
 * Presentation only: the route owns the session, the projection, the pending
 * enrollment window and every server action. The active factor secret is never
 * a prop; `setupSecret`/`setupUri` exist only while a pending enrollment is live.
 */

/** Locale + the current password and/or code, shared by the security forms. */
function AccountCredentialFields({
  locale,
  currentPasswordLabel,
  totpLabel,
  requirePassword,
  requireTotp,
}: {
  locale: string;
  currentPasswordLabel: string;
  totpLabel: string;
  requirePassword: boolean;
  requireTotp: boolean;
}) {
  return (
    <>
      <input type="hidden" name="locale" value={locale} />
      {requirePassword ? (
        <Field label={currentPasswordLabel} required>
          <Input
            type="password"
            name="currentPassword"
            required
            autoComplete="current-password"
          />
        </Field>
      ) : null}
      {requireTotp ? (
        <Field label={totpLabel} required>
          <Input
            type="text"
            name="totpCode"
            inputMode="numeric"
            pattern="[0-9]{6}"
            minLength={6}
            maxLength={6}
            required
            autoComplete="one-time-code"
          />
        </Field>
      ) : null}
    </>
  );
}

export function AccountSecurityPanel({
  locale,
  passwordTitle,
  passwordLabel,
  currentPasswordLabel,
  totpLabel,
  passwordRequiresTotp,
  passwordButton,
  passwordAction,
  mfaTitle,
  statusLabel,
  mfaEnabled,
  enabledLabel,
  disabledLabel,
  mfaDescription,
  enableLabel,
  replaceLabel,
  disableLabel,
  beginMfaAction,
  confirmMfaAction,
  cancelMfaAction,
  disableMfaAction,
  setupTitle,
  setupDescription,
  setupSecretLabel,
  setupUriLabel,
  setupExpiresLabel,
  setupCodeLabel,
  setupConfirmLabel,
  setupCancelLabel,
  setupSecret,
  setupUri,
  setupExpiresAt,
  securityError,
  securityNotice,
  dataTitle,
  dataDescription,
  dataButton,
  dataHref,
  email,
  deletion,
}: {
  locale: string;
  passwordTitle: string;
  passwordLabel: string;
  currentPasswordLabel: string;
  totpLabel: string;
  passwordRequiresTotp: boolean;
  passwordButton: string;
  passwordAction: (formData: FormData) => void | Promise<void>;
  mfaTitle: string;
  statusLabel: string;
  mfaEnabled: boolean;
  enabledLabel: string;
  disabledLabel: string;
  mfaDescription: string;
  enableLabel: string;
  replaceLabel: string;
  disableLabel: string;
  beginMfaAction: (formData: FormData) => void | Promise<void>;
  confirmMfaAction: (formData: FormData) => void | Promise<void>;
  cancelMfaAction: (formData: FormData) => void | Promise<void>;
  disableMfaAction: (formData: FormData) => void | Promise<void>;
  setupTitle: string;
  setupDescription: string;
  setupSecretLabel: string;
  setupUriLabel: string;
  setupExpiresLabel: string;
  setupCodeLabel: string;
  setupConfirmLabel: string;
  setupCancelLabel: string;
  /** Pending enrollment material only; never the active factor. */
  setupSecret: string | null;
  setupUri: string | null;
  setupExpiresAt: string | null;
  securityError: string | null;
  securityNotice: string | null;
  dataTitle: string;
  dataDescription: string;
  dataButton: string;
  dataHref: string;
  email: AccountEmailPanelProps;
  deletion: AccountDeletionPanelProps;
}) {
  const pendingSetup = setupSecret && setupUri ? { setupSecret, setupUri } : null;

  return (
    <div className="grid gap-4 sm:grid-cols-2" data-testid="account-security">
      <AdminFormSection title={passwordTitle}>
        <form action={passwordAction} className="flex flex-col gap-3">
          <AccountCredentialFields
            locale={locale}
            currentPasswordLabel={currentPasswordLabel}
            totpLabel={totpLabel}
            requirePassword
            requireTotp={passwordRequiresTotp}
          />
          <Field label={passwordLabel} required>
            <Input
              type="password"
              name="newPassword"
              minLength={8}
              required
              autoComplete="new-password"
            />
          </Field>
          <div>
            <Button type="submit" variant="primary" size="sm">
              {passwordButton}
            </Button>
          </div>
        </form>
      </AdminFormSection>

      <AdminFormSection title={mfaTitle}>
        <p className="flex items-center gap-2 text-sm text-fg-default">
          <span className="text-fg-muted">{statusLabel}</span>
          <Badge tone={mfaEnabled ? "success" : "neutral"} size="sm">
            {mfaEnabled ? enabledLabel : disabledLabel}
          </Badge>
        </p>
        <p className="text-xs text-fg-muted">{mfaDescription}</p>
        {securityError ? (
          <Alert tone="danger" live="polite" data-slot="account-security-error">
            {securityError}
          </Alert>
        ) : null}
        {securityNotice ? (
          <Alert tone="success" live="polite" data-slot="account-security-notice">
            {securityNotice}
          </Alert>
        ) : null}

        {pendingSetup ? (
          <div className="flex flex-col gap-3" data-testid="account-mfa-setup">
            <p className="text-sm font-medium text-fg-default">{setupTitle}</p>
            <p className="text-xs text-fg-muted">{setupDescription}</p>
            <div className="break-all rounded-control border-control border-border-default p-3">
              <p className="text-xs text-fg-muted">{setupSecretLabel}</p>
              <code className="font-mono text-xs text-fg-default">{pendingSetup.setupSecret}</code>
              <p className="mt-2 text-xs text-fg-muted">{setupUriLabel}</p>
              <code className="font-mono text-xs text-fg-default">{pendingSetup.setupUri}</code>
              {setupExpiresAt ? (
                <p className="mt-2 text-xs text-fg-muted">
                  {setupExpiresLabel}: {setupExpiresAt}
                </p>
              ) : null}
            </div>
            <form action={confirmMfaAction} className="flex flex-col gap-3">
              <AccountCredentialFields
                locale={locale}
                currentPasswordLabel={currentPasswordLabel}
                totpLabel={setupCodeLabel}
                requirePassword={false}
                requireTotp
              />
              <div>
                <Button type="submit" variant="primary" size="sm">
                  {setupConfirmLabel}
                </Button>
              </div>
            </form>
            <form action={cancelMfaAction}>
              <input type="hidden" name="locale" value={locale} />
              {/* Identifies the enrollment this tab is cancelling, not just the session. */}
              <input type="hidden" name="pendingSecret" value={pendingSetup.setupSecret} />
              <Button type="submit" variant="ghost" size="sm">
                {setupCancelLabel}
              </Button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <form action={beginMfaAction} className="flex flex-col gap-3">
              <AccountCredentialFields
                locale={locale}
                currentPasswordLabel={currentPasswordLabel}
                totpLabel={totpLabel}
                requirePassword
                requireTotp={mfaEnabled}
              />
              <div>
                <Button type="submit" variant={mfaEnabled ? "outline" : "primary"} size="sm">
                  {mfaEnabled ? replaceLabel : enableLabel}
                </Button>
              </div>
            </form>
            {mfaEnabled ? (
              <form
                action={disableMfaAction}
                className="flex flex-col gap-3 border-t-control border-border-subtle pt-3"
              >
                <AccountCredentialFields
                  locale={locale}
                  currentPasswordLabel={currentPasswordLabel}
                  totpLabel={totpLabel}
                  requirePassword
                  requireTotp
                />
                <div>
                  <Button type="submit" variant="outline" size="sm">
                    {disableLabel}
                  </Button>
                </div>
              </form>
            ) : null}
          </div>
        )}
      </AdminFormSection>

      <AdminFormSection title={dataTitle}>
        <p className="text-sm text-fg-muted">{dataDescription}</p>
        <div>
          <Button asChild variant="outline" size="sm">
            <a href={dataHref} download data-testid="account-export">
              {dataButton}
            </a>
          </Button>
        </div>
      </AdminFormSection>

      <AccountEmailPanel {...email} />
      <AccountDeletionPanel {...deletion} />
    </div>
  );
}
