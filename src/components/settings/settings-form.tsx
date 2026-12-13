"use client";

import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  refreshSettingsAction,
  saveSettingsAction,
  type SettingsSaveResult,
  type SettingsPatch,
} from "@/app/actions/settings";
import { AdminFormSection } from "@/components/surfaces/admin/admin-form-section";
import { AdminStatusBadge } from "@/components/surfaces/admin/admin-status-badge";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export interface SettingsFormField {
  key: string;
  label: string;
  help: string;
  value: unknown;
  expected: string;
  defaultValue: unknown;
  source: "stored" | "env" | "fallback";
  sourceLabel: string;
  invalid: boolean;
  options?: readonly string[];
  unit?: string;
  safeDefaultOff: boolean;
}

export interface SettingsFormLabels {
  save: string;
  saved: string;
  pending: string;
  invalid: string;
  invalidStored: string;
  explain: string;
  on: string;
  off: string;
  reset: string;
  conflict: string;
  conflictField: string;
  reload: string;
  forbidden: string;
  unavailable: string;
  unconfirmed: string;
  refreshPending: string;
  refreshFailed: string;
  retryRefresh: string;
  refreshed: string;
}

type SettingsActionState =
  | { status: "idle" | "unconfirmed" }
  | Extract<SettingsSaveResult, { status: "error" }>
  | { status: "success"; code: "saved" | "refreshed" }
  | { status: "refresh_pending"; code?: "forbidden" | "unavailable" };

type Edit = { expected: string; value: string; reset: boolean };

/** Keep a draft and its original comparison token together. Sending the whole
 * tier would both pin untouched defaults and undo other administrators' edits. */
export function SettingsForm({
  settings,
  labels,
}: {
  settings: SettingsFormField[];
  labels: SettingsFormLabels;
}) {
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const dirty = Object.keys(edits).length > 0;
  const router = useRouter();

  function edit(field: SettingsFormField, change: { value: string } | { reset: boolean }) {
    setEdits((previous) => {
      const next = { ...previous };
      const original = { expected: field.expected, value: String(field.value), reset: false };
      const draft = { ...(previous[field.key] ?? original), ...change };
      if (!draft.reset && draft.value === original.value) delete next[field.key];
      else next[field.key] = draft;
      return next;
    });
  }

  const [state, submit, pending] = useActionState<SettingsActionState, FormData>(
    async (previous) => {
      const retry = previous.status === "refresh_pending";
      if (!retry) {
        if (
          !dirty ||
          previous.status === "unconfirmed" ||
          (previous.status === "error" && previous.code === "conflict")
        )
          return previous;
        const patch: SettingsPatch = { changes: {}, expected: {} };
        for (const [key, draft] of Object.entries(edits)) {
          patch.changes[key] = draft.reset ? null : draft.value;
          patch.expected[key] = draft.expected;
        }
        try {
          const result = await saveSettingsAction(patch);
          if (result.status === "error") return result;
        } catch {
          // A lost acknowledgement proves neither a commit nor a rollback.
          return { status: "unconfirmed" };
        }
        setEdits({});
      }

      // This second request can fail during Next's deferred cache flush.
      // The write is already acknowledged; no retry can carry a patch.
      const code = await refreshSettingsAction().catch(() => "unavailable" as const);
      if (code === "refreshed") return { status: "success", code: retry ? "refreshed" : "saved" };
      return { status: "refresh_pending", code: retry || code === "forbidden" ? code : undefined };
    },
    { status: "idle" },
  );

  useEffect(() => {
    if (state.status === "success") router.refresh();
  }, [state, router]);

  if (state.status === "refresh_pending") {
    return (
      <form action={submit}>
        <Alert tone="warning" live="assertive" data-testid="settings-refresh-pending">
          <p>{labels.refreshPending}</p>
          {state.code === "unavailable" && <p>{labels.refreshFailed}</p>}
          {state.code === "forbidden" ? (
            <p>{labels.forbidden}</p>
          ) : (
            <Button type="submit" size="sm" loading={pending} data-testid="settings-retry-refresh">
              {labels.retryRefresh}
            </Button>
          )}
        </Alert>
      </form>
    );
  }

  const error = state.status === "error" ? state : null;
  const conflict = error?.code === "conflict";
  const unconfirmed = state.status === "unconfirmed";
  return (
    <form action={submit} className="flex flex-col gap-4" data-testid="settings-form">
      {settings.map((field) => {
        const rejected = error?.fields?.includes(field.key);
        const id = `setting-${field.key}`;
        const draft = edits[field.key];
        const input = {
          name: field.key,
          value: draft?.reset ? String(field.defaultValue) : (draft?.value ?? String(field.value)),
          disabled: pending || unconfirmed || draft?.reset,
          onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
            edit(field, { value: event.target.value }),
        };
        return (
          <AdminFormSection
            key={field.key}
            title={field.label}
            description={field.help}
            data-testid={`setting-row-${field.key}`}
            data-source={field.source}
            actions={
              <span data-testid={`setting-source-${field.key}`}>
                <AdminStatusBadge
                  status={field.source}
                  tone={field.source === "stored" ? "success" : "neutral"}
                  label={field.sourceLabel}
                />
              </span>
            }
          >
            {/* Field, not the visual section heading, names the actual control. */}
            <Field
              label={field.label}
              htmlFor={id}
              error={
                rejected && (
                  <span data-testid={`setting-rejected-${field.key}`}>
                    {conflict ? labels.conflictField : labels.invalid}
                  </span>
                )
              }
            >
              {(control) =>
                typeof field.value === "boolean" ? (
                  <Select
                    {...control}
                    {...input}
                    data-testid={`setting-toggle-${field.key}`}
                    className="max-w-xs"
                  >
                    <option value="true">{labels.on}</option>
                    <option value="false">{labels.off}</option>
                  </Select>
                ) : field.options ? (
                  <Select {...control} {...input}>
                    {field.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <div className="flex items-center gap-2">
                    <Input
                      {...control}
                      {...input}
                      inputMode={typeof field.value === "number" ? "decimal" : "text"}
                      className="max-w-xs"
                    />
                    {field.unit && <span className="text-xs text-fg-muted">{field.unit}</span>}
                  </div>
                )
              }
            </Field>

            {(field.source === "stored" || field.invalid) && (
              <div className="flex items-center gap-2">
                <Checkbox
                  id={`${id}-reset`}
                  data-testid={`setting-reset-${field.key}`}
                  checked={draft?.reset ?? false}
                  disabled={pending || unconfirmed}
                  onChange={(event) => edit(field, { reset: event.target.checked })}
                />
                <Label htmlFor={`${id}-reset`}>
                  {labels.reset}
                  <span className="sr-only">: {field.label}</span>
                </Label>
              </div>
            )}
            {field.safeDefaultOff && (
              <Alert tone="warning" live="off">
                {labels.explain}
              </Alert>
            )}
            {field.invalid && (
              <Alert tone="warning" live="off" data-testid={`setting-invalid-${field.key}`}>
                {labels.invalidStored}
              </Alert>
            )}
          </AdminFormSection>
        );
      })}

      {conflict || unconfirmed ? (
        <Alert
          tone="warning"
          live="assertive"
          data-testid={unconfirmed ? "settings-unconfirmed" : "settings-conflict"}
          action={
            <Button
              size="sm"
              onClick={() => window.location.reload()}
              data-testid="settings-reload"
            >
              {labels.reload}
            </Button>
          }
        >
          {unconfirmed ? labels.unconfirmed : labels.conflict}
        </Alert>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!dirty || error?.code === "forbidden"}
            loading={pending}
            data-testid="settings-save"
          >
            {pending ? labels.pending : labels.save}
          </Button>
          {state.status === "success" && !dirty && (
            <Alert tone="success" data-testid="settings-saved">
              {state.code === "refreshed" ? labels.refreshed : labels.saved}
            </Alert>
          )}
          {error && !(error.code === "invalid" && error.fields?.length) && (
            <Alert tone="danger" live="assertive" data-testid="settings-error">
              {error.code === "forbidden"
                ? labels.forbidden
                : error.code === "unavailable"
                  ? labels.unavailable
                  : labels.invalid}
            </Alert>
          )}
        </div>
      )}
    </form>
  );
}
