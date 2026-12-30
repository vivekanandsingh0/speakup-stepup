'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import React, { useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import type { CmsFormsConfig } from '@/lib/cms/queries';
import {
  CONTACT_METHODS,
  DESIGNATIONS,
  EXPECTED_LEARNERS_OPTIONS,
  type EnquiryType,
  INDIAN_STATES_AND_UTS,
  INSTITUTION_TYPES,
  TIME_WINDOWS,
  suggestEmailCorrection
} from '@/lib/enquiries/validation';

interface EnquiryFormProps {
  formType: EnquiryType;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
  consentNoticeVersion?: string;
  consentNoticeText?: string;
  initialError?: string;
  sourcePage?: string;
  asH1?: boolean;
  formsConfig?: CmsFormsConfig | null;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          size?: 'normal' | 'compact' | 'flexible';
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: (errorCode?: string) => void;
          'unsupported-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId: string) => void;
      remove?: (widgetId: string) => void;
    };
  }
}

export function EnquiryForm({
  formType,
  heading,
  subheading,
  submitLabel,
  consentNoticeVersion = '2026-12-07',
  consentNoticeText = 'I agree to be contacted by the TRICKS team regarding my enquiry and accept the Privacy Policy.',
  initialError,
  sourcePage,
  asH1 = false,
  formsConfig
}: EnquiryFormProps) {
  const HeadingTag = asH1 ? 'h1' : 'h3';
  const institutionTypes = formsConfig?.institutionTypeOptions?.length
    ? formsConfig.institutionTypeOptions
    : INSTITUTION_TYPES;
  const designations = formsConfig?.designationOptions?.length
    ? formsConfig.designationOptions
    : DESIGNATIONS;
  const learnerOptions = formsConfig?.expectedLearnersOptions?.length
    ? formsConfig.expectedLearnersOptions.map(o => o.label)
    : EXPECTED_LEARNERS_OPTIONS.filter(x => x !== 'Not sure');
  const methodOptions = formsConfig?.preferredMethodOptions?.length
    ? formsConfig.preferredMethodOptions
    : CONTACT_METHODS;
  const timeOptions = formsConfig?.preferredTimeOptions?.length
    ? formsConfig.preferredTimeOptions
    : TIME_WINDOWS;
  const statesList = formsConfig?.customStatesCsv?.trim()
    ? formsConfig.customStatesCsv
        .split(/[\n,]+/)
        .map(s => s.trim())
        .filter(Boolean)
    : [...INDIAN_STATES_AND_UTS];
  const router = useRouter();
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const turnstileWrapRef = useRef<HTMLDivElement | null>(null);
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetId = useRef<string | null>(null);
  const startedRef = useRef(false);

  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';

  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [utm, setUtm] = useState<Record<string, string>>({});
  const [referrer, setReferrer] = useState('direct/unknown');
  const [currentPath, setCurrentPath] = useState(sourcePage || '/book-a-demo');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReady, setTurnstileReady] = useState(false);
  const [turnstileError, setTurnstileError] = useState<string | null>(null);
  const [turnstileExpired, setTurnstileExpired] = useState(false);
  const [turnstileSize, setTurnstileSize] = useState<'compact' | 'flexible'>('flexible');
  const [turnstileRetryTick, setTurnstileRetryTick] = useState(0);

  const [emailInput, setEmailInput] = useState('');
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>(initialError || '');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [inlineSuccessRef, setInlineSuccessRef] = useState<string | null>(null);

  useEffect(() => {
    setIdempotencyKey(crypto.randomUUID());
    const params = new URLSearchParams(window.location.search);
    setUtm({
      utmSource: params.get('utm_source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
      utmTerm: params.get('utm_term') || '',
      utmContent: params.get('utm_content') || ''
    });
    setReferrer(document.referrer || 'direct/unknown');
    setCurrentPath(sourcePage || window.location.pathname);

    if (formType === 'demo') {
      trackEvent('demo_form_view', { page: sourcePage || window.location.pathname });
    }
  }, [formType, sourcePage]);

  // Detect already-loaded window.turnstile across client-side SPA navigations
  useEffect(() => {
    if (!turnstileSiteKey) return;
    if (window.turnstile?.render) {
      setTurnstileReady(true);
      return;
    }
    const interval = window.setInterval(() => {
      if (window.turnstile?.render) {
        setTurnstileReady(true);
        window.clearInterval(interval);
      }
    }, 150);
    const timeout = window.setTimeout(() => window.clearInterval(interval), 10000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [turnstileSiteKey]);

  // Keep Turnstile size responsive: compact (150x140) on narrow mobile viewports, flexible (100%) on wider screens
  useEffect(() => {
    if (!turnstileSiteKey) return;
    const updateSize = () => {
      const containerW = turnstileWrapRef.current?.clientWidth || window.innerWidth;
      const nextSize: 'compact' | 'flexible' =
        window.innerWidth < 375 || containerW < 304 ? 'compact' : 'flexible';
      setTurnstileSize(prev => (prev === nextSize ? prev : nextSize));
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && turnstileWrapRef.current) {
      ro = new ResizeObserver(updateSize);
      ro.observe(turnstileWrapRef.current);
    }
    return () => {
      window.removeEventListener('resize', updateSize);
      ro?.disconnect();
    };
  }, [turnstileSiteKey]);

  useEffect(() => {
    const container = turnstileRef.current;
    const api = window.turnstile;
    if (!turnstileSiteKey || !turnstileReady || !container || !api?.render) return;

    container.innerHTML = '';
    setTurnstileError(null);
    setTurnstileExpired(false);

    const widgetId = api.render(container, {
      sitekey: turnstileSiteKey,
      theme: 'light',
      size: turnstileSize,
      callback: token => {
        setTurnstileToken(token);
        setTurnstileError(null);
        setTurnstileExpired(false);
      },
      'expired-callback': () => {
        setTurnstileToken('');
        setTurnstileExpired(true);
      },
      'error-callback': errorCode => {
        setTurnstileToken('');
        setTurnstileError(errorCode ? String(errorCode) : 'failed');
      },
      'unsupported-callback': () => {
        setTurnstileToken('');
        setTurnstileError('unsupported');
      }
    });
    turnstileWidgetId.current = widgetId;

    return () => {
      turnstileWidgetId.current = null;
      if (widgetId && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          // Ignore cleanup errors if DOM node already detached
        }
      }
      container.innerHTML = '';
    };
  }, [turnstileReady, turnstileSiteKey, turnstileSize, turnstileRetryTick]);

  const handleRetryTurnstile = () => {
    setTurnstileToken('');
    setTurnstileError(null);
    setTurnstileExpired(false);
    setFormError('');
    setTurnstileRetryTick(n => n + 1);
  };

  const markStarted = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (formType === 'demo') {
      trackEvent('demo_form_start', { page: currentPath });
    }
  };

  const focusFirstError = (errors: Record<string, string>) => {
    const firstField = Object.keys(errors)[0];
    if (firstField && formRef.current) {
      const target = formRef.current.querySelector<HTMLElement>(`[name="${firstField}"]`);
      if (target) {
        target.focus();
        return;
      }
    }
    errorSummaryRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    if (turnstileSiteKey && !turnstileToken) {
      setFieldErrors({ turnstile: 'Please complete verification.' });
      setFormError(
        turnstileError
          ? 'Security verification failed. Click "Retry check" below, or reach us directly via WhatsApp / Phone.'
          : 'Please complete the Cloudflare security check below before submitting.'
      );
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    setSubmitting(true);
    setFormError('');
    setFieldErrors({});

    const fd = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {};
    fd.forEach((v, k) => {
      payload[k] = typeof v === 'string' ? v : '';
    });
    payload.consent = fd.get('consent') === 'on';
    if (turnstileToken) {
      payload.turnstileToken = turnstileToken;
    }

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !json.ok) {
        const errs = json.fieldErrors || {};
        setFieldErrors(errs);
        const errMsg = json.error || 'Please review your entries and try again.';
        setFormError(errMsg);
        trackEvent('demo_form_error', { type: formType, reason: Object.keys(errs)[0] || 'server' });
        if (turnstileWidgetId.current && window.turnstile) {
          try {
            window.turnstile.reset(turnstileWidgetId.current);
          } catch {
            setTurnstileRetryTick(n => n + 1);
          }
          setTurnstileToken('');
        }
        setSubmitting(false);
        requestAnimationFrame(() => focusFirstError(errs));
        return;
      }

      trackEvent('demo_form_submit_success', { type: formType });

      if (formType === 'demo') {
        const refParam = json.reference ? `?ref=${encodeURIComponent(json.reference)}` : '';
        router.push(`/book-a-demo/thank-you${refParam}`);
      } else {
        setInlineSuccessRef(json.reference || 'Received');
        formRef.current?.reset();
        setEmailInput('');
        setEmailSuggestion(null);
        setIdempotencyKey(crypto.randomUUID());
        setSubmitting(false);
      }
    } catch {
      trackEvent('demo_form_error', { type: formType, reason: 'network' });
      setFormError('Network error while submitting. Please try again or reach us via WhatsApp.');
      setSubmitting(false);
    }
  };

  if (inlineSuccessRef) {
    return (
      <div className="enquiry-card" role="status" aria-live="polite">
        <h3>Thank you — enquiry received</h3>
        <p>
          Reference: <strong>{inlineSuccessRef}</strong>
        </p>
        <p>Our team will reach out to you within one business day via phone or WhatsApp.</p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      method="POST"
      action="/api/enquiries"
      onSubmit={handleSubmit}
      onFocus={markStarted}
      className="enquiry-card"
      noValidate
    >
      {turnstileSiteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={() => setTurnstileReady(true)}
        />
      ) : null}

      {heading ? <HeadingTag className="enquiry-heading">{heading}</HeadingTag> : null}
      {subheading ? <p className="enquiry-sub">{subheading}</p> : null}

      {formError ? (
        <div ref={errorSummaryRef} tabIndex={-1} role="alert" className="form-alert-error">
          <strong>Please fix the following:</strong> {formError}
        </div>
      ) : null}

      <input type="hidden" name="enquiryType" value={formType} />
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <input type="hidden" name="consentNoticeVersion" value={consentNoticeVersion} />
      <input type="hidden" name="sourcePage" value={currentPath} />
      <input type="hidden" name="referrer" value={referrer} />
      <input type="hidden" name="turnstileToken" value={turnstileToken} />
      <input type="hidden" name="utmSource" value={utm.utmSource || ''} />
      <input type="hidden" name="utmMedium" value={utm.utmMedium || ''} />
      <input type="hidden" name="utmCampaign" value={utm.utmCampaign || ''} />
      <input type="hidden" name="utmTerm" value={utm.utmTerm || ''} />
      <input type="hidden" name="utmContent" value={utm.utmContent || ''} />

      {/* Honeypot field for bot filtering (§8.4) */}
      <div style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }} aria-hidden="true">
        <label>
          Website
          <input type="text" name="website_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="form-grid">
        <label className="form-field">
          <span>{formsConfig?.contactNameLabel || 'Contact name *'}</span>
          <input
            type="text"
            name="contactName"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            aria-invalid={Boolean(fieldErrors.contactName)}
          />
          {fieldErrors.contactName ? <span className="field-err">{fieldErrors.contactName}</span> : null}
        </label>

        <label className="form-field">
          <span>{formsConfig?.phoneLabel || 'Phone / WhatsApp'} {formType === 'demo' ? '*' : ''}</span>
          <input
            type="tel"
            name="phone"
            required={formType === 'demo'}
            maxLength={40}
            autoComplete="tel"
            placeholder="e.g. +91 98765 43210"
            aria-invalid={Boolean(fieldErrors.phone)}
          />
          {fieldErrors.phone ? <span className="field-err">{fieldErrors.phone}</span> : null}
        </label>

        <label className="form-field">
          <span>{formsConfig?.emailLabel || 'Email'} {formType === 'demo' ? '(optional)' : ''}</span>
          <input
            type="email"
            name="email"
            maxLength={160}
            autoComplete="email"
            placeholder="name@institution.edu"
            value={emailInput}
            onChange={e => {
              const val = e.target.value;
              setEmailInput(val);
              setEmailSuggestion(suggestEmailCorrection(val));
            }}
            aria-invalid={Boolean(fieldErrors.email)}
          />
          {emailSuggestion ? (
            <button
              type="button"
              className="email-typo-hint"
              onClick={() => {
                setEmailInput(emailSuggestion);
                setEmailSuggestion(null);
              }}
            >
              Did you mean {emailSuggestion}? Click to fix
            </button>
          ) : null}
          {fieldErrors.email ? <span className="field-err">{fieldErrors.email}</span> : null}
        </label>

        {formType === 'demo' ? (
          <>
            <label className="form-field">
              <span>{formsConfig?.institutionNameLabel || 'Institution name *'}</span>
              <input
                type="text"
                name="institutionName"
                required
                minLength={2}
                maxLength={120}
                autoComplete="organization"
                aria-invalid={Boolean(fieldErrors.institutionName)}
              />
              {fieldErrors.institutionName ? <span className="field-err">{fieldErrors.institutionName}</span> : null}
            </label>

            <label className="form-field">
              <span>{formsConfig?.institutionTypeLabel || 'Institution type *'}</span>
              <select name="institutionType" required defaultValue="" aria-invalid={Boolean(fieldErrors.institutionType)}>
                <option value="" disabled>
                  Select institution type
                </option>
                {institutionTypes.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {fieldErrors.institutionType ? <span className="field-err">{fieldErrors.institutionType}</span> : null}
            </label>

            <label className="form-field">
              <span>{formsConfig?.designationLabel || 'Designation *'}</span>
              <select name="designation" required defaultValue="" aria-invalid={Boolean(fieldErrors.designation)}>
                <option value="" disabled>
                  Select designation
                </option>
                {designations.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {fieldErrors.designation ? <span className="field-err">{fieldErrors.designation}</span> : null}
            </label>

            <label className="form-field">
              <span>{formsConfig?.cityLabel || 'City *'}</span>
              <input type="text" name="city" required minLength={2} maxLength={120} aria-invalid={Boolean(fieldErrors.city)} />
              {fieldErrors.city ? <span className="field-err">{fieldErrors.city}</span> : null}
            </label>

            <label className="form-field">
              <span>{formsConfig?.stateLabel || 'State / Region *'}</span>
              <select name="state" required defaultValue="" aria-invalid={Boolean(fieldErrors.state)}>
                <option value="" disabled>
                  Select state / region
                </option>
                {statesList.map(st => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              {fieldErrors.state ? <span className="field-err">{fieldErrors.state}</span> : null}
            </label>
          </>
        ) : null}
      </div>

      {formType === 'demo' ? (
        <details className="form-optional-box" open={Boolean(fieldErrors.message)}>
          <summary className="form-optional-summary">
            {formsConfig?.demoOptionalSummary || 'Optional: learner count, demo timing & notes'}
          </summary>
          <div className="form-optional-body">
            <div className="form-grid">
              <label className="form-field">
                <span>Expected learners</span>
                <select name="expectedLearners" defaultValue="">
                  <option value="">Not sure</option>
                  {learnerOptions.map(opt => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Contact method</span>
                <select name="preferredMethod" defaultValue="whatsapp">
                  {methodOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Preferred time</span>
                <select name="preferredTime" defaultValue="">
                  <option value="">Any time</option>
                  {timeOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Preferred dates</span>
                <input type="text" name="preferredDates" maxLength={120} placeholder="e.g. Next Tue–Thu" />
              </label>
            </div>

            <label className="form-field">
              <span>{formsConfig?.messageLabel || 'Message'}</span>
              <textarea
                name="message"
                rows={2}
                maxLength={1000}
                placeholder="Any specific classes, grades, or questions?"
                aria-invalid={Boolean(fieldErrors.message)}
              />
              {fieldErrors.message ? <span className="field-err">{fieldErrors.message}</span> : null}
            </label>
          </div>
        </details>
      ) : formType === 'general' ? (
        <label className="form-field">
          <span>Message *</span>
          <textarea
            name="message"
            rows={3}
            required
            maxLength={1000}
            aria-invalid={Boolean(fieldErrors.message)}
          />
          {fieldErrors.message ? <span className="field-err">{fieldErrors.message}</span> : null}
        </label>
      ) : null}

      <label className="consent-check">
        <input type="checkbox" name="consent" required aria-invalid={Boolean(fieldErrors.consent)} />
        <span>
          {consentNoticeText}{' '}
          <Link href="/privacy-policy" target="_blank">
            Privacy Policy
          </Link>
        </span>
      </label>
      {fieldErrors.consent ? <span className="field-err">{fieldErrors.consent}</span> : null}

      {turnstileSiteKey ? (
        <div ref={turnstileWrapRef} className="enquiry-turnstile-wrap">
          <div ref={turnstileRef} className="enquiry-turnstile-box" />
          {turnstileError ? (
            <div role="status" className="enquiry-turnstile-status">
              <span>
                Security check did not complete
                {turnstileError !== 'failed' ? ` (code ${turnstileError})` : ''}.{' '}
                {turnstileError === '110200'
                  ? 'Make sure this domain is added to Cloudflare Turnstile Hostnames.'
                  : 'Try disabling ad/tracker blockers or retrying below.'}
              </span>
              <button type="button" onClick={handleRetryTurnstile} className="enquiry-turnstile-retry">
                Retry check
              </button>
            </div>
          ) : turnstileExpired ? (
            <div role="status" className="enquiry-turnstile-status">
              <span>Verification expired — please check the security box again.</span>
            </div>
          ) : null}
        </div>
      ) : null}

      <button type="submit" disabled={submitting} className="btn-submit">
        {submitting ? 'Submitting…' : submitLabel || (formType === 'demo' ? 'Book a free demo' : 'Send enquiry')}
      </button>
    </form>
  );
}
