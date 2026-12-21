'use client';

import { useState, type FormEvent } from 'react';
import type { Dictionary } from '@/i18n';

export interface PreviewAccessFormProps {
  readonly nextPath: string;
  readonly copy: Dictionary['previewAccess'];
}

interface PreviewAccessSuccessPayload {
  readonly ok: true;
  readonly redirectTo: string;
}

function isPreviewAccessSuccessPayload(
  value: unknown,
): value is PreviewAccessSuccessPayload {
  return (
    value !== null &&
    typeof value === 'object' &&
    'ok' in value &&
    value.ok === true &&
    'redirectTo' in value &&
    typeof value.redirectTo === 'string' &&
    value.redirectTo.startsWith('/') &&
    !value.redirectTo.startsWith('//') &&
    !value.redirectTo.includes('\\')
  );
}

export function PreviewAccessForm({ nextPath, copy }: PreviewAccessFormProps) {
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const errorId = 'preview-access-error';
  const inputId = 'preview-access-password';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/preview-access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          password,
          next: nextPath,
        }),
      });

      if (response.status === 401) {
        setErrorMessage(copy.invalidPasswordError);
        setIsSubmitting(false);
        return;
      }

      if (response.status === 429) {
        setErrorMessage(copy.rateLimitedError);
        setIsSubmitting(false);
        return;
      }

      if (!response.ok) {
        setErrorMessage(copy.genericError);
        setIsSubmitting(false);
        return;
      }

      const payload: unknown = await response.json().catch(() => null);
      if (isPreviewAccessSuccessPayload(payload)) {
        window.location.assign(payload.redirectTo);
        return;
      }

      setErrorMessage(copy.genericError);
      setIsSubmitting(false);
    } catch {
      setErrorMessage(copy.genericError);
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 text-start">
        <label
          htmlFor={inputId}
          className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase"
        >
          {copy.passwordLabel}
        </label>
        <input
          id={inputId}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={isSubmitting}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (errorMessage) {
              setErrorMessage(null);
            }
          }}
          placeholder={copy.passwordPlaceholder}
          aria-invalid={errorMessage ? true : undefined}
          aria-describedby={errorMessage ? errorId : undefined}
          className="min-h-11 w-full rounded-control border border-border-strong bg-surface-primary px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus-visible:border-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>

      {errorMessage ? (
        <div
          id={errorId}
          role="alert"
          className="text-overflow-safe rounded-panel border border-status-danger-border bg-status-danger-surface px-4 py-3 text-start text-sm leading-relaxed text-status-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-pill bg-brand-primary px-6 py-3 text-xs font-medium tracking-[0.2em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? copy.submittingCta : copy.submitCta}
      </button>
    </form>
  );
}
