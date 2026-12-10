'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ENQUIRY_PRODUCT_GROUPS,
  PROMOTION_GOALS,
  goalLabel,
  isAdvertisingPackage,
  isGuideSponsorshipPackage,
  packageLabel,
  socialPlusAvailability,
  type AdvertisingEnquirySource,
  type AdvertisingPackage,
} from '@/lib/advertising';
import { trackAdvertisingEnquirySuccess } from '@/lib/analytics';
import { captureEnquiryAttribution, readEnquiryAttribution } from '@/lib/enquiry-attribution';

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const INPUT_CLASS =
  'w-full rounded-2xl border border-[#251f18]/15 bg-white px-4 py-3 font-sans-main text-base text-[#251f18] placeholder:text-[#251f18]/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#849bff]';

const SELECT_CLASS = `${INPUT_CLASS} appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10`;

export function AdvertisingEnquiryForm({
  source,
  initialPackage = 'unsure',
  initialSocialPlus = false,
  idPrefix,
  variant = 'full',
  onSuccess,
  onPackageChange,
}: {
  source: AdvertisingEnquirySource;
  initialPackage?: AdvertisingPackage;
  initialSocialPlus?: boolean;
  idPrefix: string;
  variant?: 'full' | 'simplified';
  onSuccess?: () => void;
  onPackageChange?: (packageId: AdvertisingPackage) => void;
}) {
  const simplified = variant === 'simplified';
  const [packageId, setPackageId] = useState<AdvertisingPackage>(simplified ? 'unsure' : initialPackage);
  const [additionalInterests, setAdditionalInterests] = useState<AdvertisingPackage[]>([]);
  const [socialPlus, setSocialPlus] = useState(simplified ? false : initialSocialPlus);
  const [status, setStatus] = useState<FormStatus>('idle');
  const [error, setError] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const socialPlusOffer = socialPlusAvailability(packageId);
  const showGuideInterest = !simplified && isGuideSponsorshipPackage(packageId);

  useEffect(() => {
    captureEnquiryAttribution();
  }, []);

  useEffect(() => {
    if (simplified) {
      setPackageId('unsure');
      setSocialPlus(false);
      setAdditionalInterests([]);
      return;
    }
    setPackageId(initialPackage);
    setSocialPlus(initialSocialPlus);
    setAdditionalInterests((current) => current.filter((id) => id !== initialPackage));
    onPackageChange?.(initialPackage);
  }, [initialPackage, initialSocialPlus, onPackageChange, simplified]);

  useEffect(() => {
    if (simplified) return;
    if (socialPlusOffer !== 'addon' && socialPlus) {
      setSocialPlus(false);
    }
  }, [socialPlusOffer, socialPlus, simplified]);

  function selectPackage(next: AdvertisingPackage) {
    setPackageId(next);
    setAdditionalInterests((current) => current.filter((id) => id !== next));
    onPackageChange?.(next);
  }

  function toggleAdditionalInterest(id: AdvertisingPackage, checked: boolean) {
    setAdditionalInterests((current) => {
      if (checked) {
        if (id === packageId || current.includes(id)) return current;
        return [...current, id];
      }
      return current.filter((item) => item !== id);
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus('submitting');
    setError('');

    const submittedPackageId = simplified ? 'unsure' : packageId;
    const submittedSocialPlus = simplified ? false : socialPlusOffer === 'addon' ? socialPlus : false;
    const submittedInterests = simplified ? [] : additionalInterests;

    try {
      const response = await fetch('/api/advertising/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          businessName: data.get('businessName'),
          goal: data.get('goal'),
          packageId: submittedPackageId,
          socialPlus: submittedSocialPlus,
          additionalInterests: submittedInterests,
          guideInterest: showGuideInterest ? data.get('guideInterest') : '',
          details: data.get('details'),
          source,
          attribution: readEnquiryAttribution(),
          companyWebsite: data.get('companyWebsite'),
        }),
      });
      const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !body?.ok) {
        setStatus('error');
        setError(body?.error || "We couldn't send your enquiry. Try again, or email kyle@newcastledigest.com.");
        return;
      }
      setStatus('success');
      trackAdvertisingEnquirySuccess({
        product_id: submittedPackageId,
        social_plus: submittedSocialPlus,
        source,
        additional_interests: submittedInterests.join(',') || undefined,
      });
      form.reset();
      onSuccess?.();
    } catch {
      setStatus('error');
      setError("We couldn't send your enquiry. Check your connection and try again.");
    }
  }

  if (status === 'success') {
    return (
      <div role="status" className="rounded-[28px] bg-[#faf9f6] px-6 py-8 text-[#251f18]">
        <h3 className="font-sans-main text-2xl font-black tracking-tight">Enquiry received.</h3>
        <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/75">
          We&apos;ve received your enquiry and will reply by email within one business day.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field id={`${idPrefix}-name`} label="Your name" required>
        <input id={`${idPrefix}-name`} name="name" type="text" autoComplete="name" required maxLength={100} className={INPUT_CLASS} />
      </Field>
      {simplified ? (
        <Field id={`${idPrefix}-business`} label="Business name" required>
          <input id={`${idPrefix}-business`} name="businessName" type="text" autoComplete="organization" required maxLength={120} className={INPUT_CLASS} />
        </Field>
      ) : null}
      <Field id={`${idPrefix}-email`} label="Email address" required>
        <input id={`${idPrefix}-email`} name="email" type="email" autoComplete="email" required maxLength={254} className={INPUT_CLASS} />
      </Field>
      {!simplified ? (
        <Field id={`${idPrefix}-business`} label="Business name" required>
          <input id={`${idPrefix}-business`} name="businessName" type="text" autoComplete="organization" required maxLength={120} className={INPUT_CLASS} />
        </Field>
      ) : null}
      {!simplified ? (
        <Field id={`${idPrefix}-package`} label="Advertising option" required>
          <select
            id={`${idPrefix}-package`}
            name="packageId"
            required
            value={packageId}
            onChange={(event) => {
              const value = event.target.value;
              if (isAdvertisingPackage(value)) selectPackage(value);
            }}
            className={SELECT_CLASS}
          >
            {ENQUIRY_PRODUCT_GROUPS.map((group) => (
              <optgroup key={group.id} label={group.label}>
                {group.options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.formLabel}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
      ) : (
        <input type="hidden" name="packageId" value="unsure" />
      )}
      {!simplified && packageId === 'community-mailer' ? (
        <p className="rounded-2xl border border-[#251f18]/10 bg-white px-4 py-3 font-sans-main text-sm leading-relaxed text-[#251f18]/75">
          This enquiry registers interest in a future community mailer. It is not a confirmed advertising booking.
        </p>
      ) : null}
      {showGuideInterest ? (
        <Field id={`${idPrefix}-guide`} label="Which guide are you interested in?">
          <input
            id={`${idPrefix}-guide`}
            name="guideInterest"
            type="text"
            maxLength={200}
            placeholder="Optional. e.g. Markets Guide, Gig Guide, school holidays"
            className={INPUT_CLASS}
          />
        </Field>
      ) : null}
      <fieldset className="space-y-3">
        <legend className="font-sans-main text-sm font-bold text-[#251f18]">
          {simplified ? 'What are you looking to promote?' : 'What would you like to promote?'}{' '}
          <span className="text-[#849bff]">Required</span>
        </legend>
        <div className={simplified ? 'grid gap-2 sm:grid-cols-2' : 'grid gap-2'}>
          {PROMOTION_GOALS.map((goal) => (
            <label
              key={goal}
              className="flex items-center gap-3 rounded-2xl border border-[#251f18]/10 bg-white px-4 py-3 font-sans-main text-base text-[#251f18] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#849bff]"
            >
              <input type="radio" name="goal" value={goal} required className="h-4 w-4 accent-[#251f18]" />
              {goalLabel(goal)}
            </label>
          ))}
        </div>
      </fieldset>
      {!simplified ? (
        <SocialPlusField
          offer={socialPlusOffer}
          packageId={packageId}
          checked={socialPlus}
          onChange={setSocialPlus}
        />
      ) : null}
      {!simplified ? (
        <AdditionalInterestsField
          packageId={packageId}
          selected={additionalInterests}
          onToggle={toggleAdditionalInterest}
        />
      ) : null}
      <Field id={`${idPrefix}-details`} label="Additional details">
        <textarea
          id={`${idPrefix}-details`}
          name="details"
          rows={simplified ? 3 : 4}
          maxLength={2000}
          placeholder={simplified ? 'Optional. Timing, budget range or anything else we should know.' : 'Optional. A sentence or two is enough.'}
          className={INPUT_CLASS}
        />
      </Field>
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${idPrefix}-website`}>Company website</label>
        <input id={`${idPrefix}-website`} name="companyWebsite" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {status === 'error' ? (
        <p role="alert" className="font-sans-main text-sm leading-relaxed text-[#9f1239]">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex w-full items-center justify-center rounded-full bg-[#251f18] px-6 py-4 font-mono-main text-[10px] uppercase tracking-widest text-white transition-colors hover:bg-[#849bff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#849bff] disabled:cursor-wait disabled:opacity-70 sm:w-auto"
      >
        {status === 'submitting' ? 'Sending' : simplified ? 'Enquire about advertising' : 'Send enquiry'}
      </button>
      <p className="font-sans-main text-sm leading-relaxed text-[#251f18]/60">
        {simplified
          ? "No obligation. No payment required. We'll review your enquiry and respond by email."
          : 'No call and no payment to enquire. We reply by email.'}
      </p>
    </form>
  );
}

export function AdvertisingEnquiryModal({
  open,
  source,
  packageId,
  initialSocialPlus = false,
  onClose,
}: {
  open: boolean;
  source: AdvertisingEnquirySource;
  packageId: AdvertisingPackage;
  initialSocialPlus?: boolean;
  onClose: () => void;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const [activePackage, setActivePackage] = useState<AdvertisingPackage>(packageId);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setActivePackage(packageId);
  }, [open, packageId]);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const name = dialogRef.current?.querySelector('input[name="name"]');
    if (name instanceof HTMLElement) name.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center sm:p-6">
      <button type="button" aria-label="Close enquiry form" className="absolute inset-0 bg-[#251f18]/70" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[28px] bg-[#faf9f6] p-6 text-[#251f18] shadow-2xl sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono-main text-[10px] uppercase tracking-[0.25em] text-[#849bff]">Advertising enquiry</p>
            <h2 id={titleId} className="mt-2 font-sans-main text-3xl font-black tracking-tight">
              {activePackage === 'unsure' ? 'Enquire about advertising' : packageLabel(activePackage)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-2 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/70 hover:text-[#251f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#849bff]"
          >
            Close
          </button>
        </div>
        <AdvertisingEnquiryForm
          source={source}
          initialPackage={packageId}
          initialSocialPlus={initialSocialPlus}
          idPrefix={`modal-${source}`}
          onPackageChange={setActivePackage}
        />
      </div>
    </div>
  );
}

function AdditionalInterestsField({
  packageId,
  selected,
  onToggle,
}: {
  packageId: AdvertisingPackage;
  selected: AdvertisingPackage[];
  onToggle: (id: AdvertisingPackage, checked: boolean) => void;
}) {
  const selectedCount = selected.length;
  return (
    <details className="rounded-2xl border border-[#251f18]/10 bg-white px-4 py-3">
      <summary className="cursor-pointer list-none font-sans-main text-sm font-bold text-[#251f18] marker:content-none [&::-webkit-details-marker]:hidden">
        Also interested in other options
        <span className="ml-2 font-normal text-[#251f18]/45">Optional</span>
        {selectedCount > 0 ? (
          <span className="ml-2 font-normal text-[#849bff]">
            {selectedCount} selected
          </span>
        ) : null}
      </summary>
      <div className="mt-3 space-y-3 border-t border-[#251f18]/08 pt-3">
        <p className="font-sans-main text-sm leading-relaxed text-[#251f18]/60">
          Keep one primary advertising option above. Tick anything else you would like us to consider for a combined campaign.
        </p>
        <div className="grid max-h-64 gap-3 overflow-y-auto pr-1">
          {ENQUIRY_PRODUCT_GROUPS.map((group) => {
            const options = group.options.filter((option) => option.id !== packageId);
            if (options.length === 0) return null;
            return (
              <div key={group.id} className="space-y-2">
                <p className="font-mono-main text-[10px] uppercase tracking-[0.2em] text-[#849bff]">{group.label}</p>
                <div className="grid gap-2">
                  {options.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-start gap-3 rounded-2xl border border-[#251f18]/10 bg-[#faf9f6] px-3 py-2.5 font-sans-main text-sm text-[#251f18] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#849bff]"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(option.id)}
                        onChange={(event) => onToggle(option.id, event.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#251f18]"
                      />
                      <span>{option.formLabel}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </details>
  );
}

function SocialPlusField({
  offer,
  packageId,
  checked,
  onChange,
}: {
  offer: ReturnType<typeof socialPlusAvailability>;
  packageId: AdvertisingPackage;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  switch (offer) {
    case 'addon':
      return (
        <div className="space-y-2">
          <label className="flex items-start gap-3 rounded-2xl border border-[#251f18]/10 bg-white px-4 py-3 font-sans-main text-base text-[#251f18] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#849bff]">
            <input
              type="checkbox"
              name="socialPlus"
              checked={checked}
              onChange={(event) => onChange(event.target.checked)}
              className="mt-1 h-4 w-4 accent-[#251f18]"
            />
            <span>Add Social+ Instagram promotion (+$150)</span>
          </label>
          {packageId === 'unsure' ? (
            <p className="font-sans-main text-sm leading-relaxed text-[#251f18]/60">
              Social+ can be added to a Newsletter Feature, a Sponsored Article, the Launch Package, or an ongoing arrangement we agree. It does not select a package.
            </p>
          ) : packageId === 'launch-package' ? (
            <p className="font-sans-main text-sm leading-relaxed text-[#251f18]/60">
              Launch Package with Social+ is $750. Instagram feed promotion is not included in the base $600 package.
            </p>
          ) : null}
        </div>
      );
    case 'included':
      return (
        <p className="rounded-2xl border border-[#251f18]/10 bg-white px-4 py-3 font-sans-main text-sm leading-relaxed text-[#251f18]/75">
          Instagram promotion is included with this option.
        </p>
      );
    case 'bespoke':
      return (
        <p className="rounded-2xl border border-[#251f18]/10 bg-white px-4 py-3 font-sans-main text-sm leading-relaxed text-[#251f18]/75">
          Instagram for this option is priced individually, not as Social+.
        </p>
      );
    default: {
      const unreachable: never = offer;
      return unreachable;
    }
  }
}

function Field({
  id,
  label,
  required,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-sans-main text-sm font-bold text-[#251f18]">
        {label}
        {required ? <span className="ml-2 font-normal text-[#849bff]">Required</span> : <span className="ml-2 font-normal text-[#251f18]/45">Optional</span>}
      </label>
      {children}
    </div>
  );
}
