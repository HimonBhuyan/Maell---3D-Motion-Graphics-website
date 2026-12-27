import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, Check, Mail, MessageCircle, X } from 'lucide-react';
import { SERVICES } from '../data/maelloData';

const BUDGET_RANGES = [
  'Under ₹25,000 / month',
  '₹25,000 – ₹75,000 / month',
  '₹75,000 – ₹2,00,000 / month',
  '₹2,00,000+ / month',
  'To be discussed',
] as const;

const CONTACT_PREFERENCES = ['WhatsApp', 'Phone Call', 'Email'] as const;

const MAELLO_WHATSAPP_NUMBER = '918755939122';
const MAELLO_EMAIL = 'maello.growth@gmail.com';

interface BriefDrawerProps {
  open: boolean;
  preselectedServices?: string[] | null;
  preselectedNote?: string | null;
  onClose: () => void;
}

/**
 * Interactive "Start a Brief" conversion drawer generating an encoded WhatsApp
 * click-to-chat message for Maello (8755939122) and a secondary mailto option.
 * Explicitly requires user confirmation inside WhatsApp rather than claiming sent.
 */
export function BriefDrawer({
  open,
  preselectedServices,
  preselectedNote,
  onClose,
}: BriefDrawerProps) {
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([SERVICES[0].title]);
  const [budget, setBudget] = useState<string>(BUDGET_RANGES[1]);
  const [description, setDescription] = useState('');
  const [contactPref, setContactPref] = useState<string>(CONTACT_PREFERENCES[0]);
  const [error, setError] = useState('');
  const [preparedUrl, setPreparedUrl] = useState<string | null>(null);
  const [hasCustomizedServices, setHasCustomizedServices] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const effectiveServices =
    !hasCustomizedServices && preselectedServices && preselectedServices.length > 0
      ? preselectedServices
      : selectedServices;

  const effectiveDescription = description || preselectedNote || '';

  const toggleService = (title: string) => {
    setPreparedUrl(null);
    setHasCustomizedServices(true);
    setSelectedServices(() => {
      const base = effectiveServices;
      return base.includes(title) ? base.filter((item) => item !== title) : [...base, title];
    });
  };

  const buildBriefMessage = () => {
    const lines = [
      'Hello Maello team,',
      '',
      'I would like to start a marketing brief:',
      `• Name: ${name.trim()}`,
      `• Business / Brand: ${businessName.trim() || 'Not specified'}`,
      `• Services Interested In: ${effectiveServices.join(', ')}`,
      `• Monthly Marketing Budget: ${budget}`,
      `• Preferred Contact Method: ${contactPref}`,
      `• Project Description: ${effectiveDescription.trim() || 'Looking forward to discussing goals on a call.'}`,
    ];
    return lines.join('\n');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name so the Maello team knows who to address.');
      return;
    }
    if (effectiveServices.length === 0) {
      setError('Please select at least one Maello service category.');
      return;
    }

    setError('');
    const message = buildBriefMessage();
    const whatsappUrl = `https://wa.me/${MAELLO_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    setPreparedUrl(whatsappUrl);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const emailSubject = encodeURIComponent(
    `Maello Project Brief — ${businessName.trim() || name.trim() || 'New Enquiry'}`
  );
  const emailBody = encodeURIComponent(buildBriefMessage());
  const mailtoUrl = `mailto:${MAELLO_EMAIL}?subject=${emailSubject}&body=${emailBody}`;

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Start a project brief with Maello"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-[#ddb653]/30 bg-[#090c0a] p-6 text-[#f5f5f0] shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-[11px] font-bold tracking-[0.24em] text-[#ddb653] uppercase">
              Maello · Project Brief
            </p>
            <h2 className="font-serif-display mt-1.5 text-3xl font-bold text-[#f5f5f0]">
              Start a <span className="text-[#ddb653] italic">Brief.</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close brief drawer"
            data-cursor="EXPLORE"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#9ca39c] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-1 flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold tracking-wider text-[#c6ccc6] uppercase">
                Your Name *
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setPreparedUrl(null);
                }}
                placeholder="e.g. Aarav Sharma"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#111512] px-3.5 py-2.5 text-sm text-[#f5f5f0] placeholder:text-[#667066] focus:border-[#ddb653] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold tracking-wider text-[#c6ccc6] uppercase">
                Business Name
              </span>
              <input
                type="text"
                value={businessName}
                onChange={(e) => {
                  setBusinessName(e.target.value);
                  setPreparedUrl(null);
                }}
                placeholder="Your brand or company"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#111512] px-3.5 py-2.5 text-sm text-[#f5f5f0] placeholder:text-[#667066] focus:border-[#ddb653] focus:outline-none"
              />
            </label>
          </div>

          <div>
            <span className="text-xs font-semibold tracking-wider text-[#c6ccc6] uppercase">
              Select Services *
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SERVICES.map((service) => {
                const active = effectiveServices.includes(service.title);
                return (
                  <button
                    key={service.number}
                    type="button"
                    onClick={() => toggleService(service.title)}
                    className={`flex min-h-[42px] cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#ddb653] bg-[#113b29]/65 text-[#f5f5f0]'
                        : 'border-white/12 bg-[#111512] text-[#9ca39c] hover:border-white/30'
                    }`}
                  >
                    <span>
                      <span className="mr-1.5 text-[#ddb653]">{service.number}</span>
                      {service.title}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#ddb653]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold tracking-wider text-[#c6ccc6] uppercase">
                Monthly Marketing Budget
              </span>
              <select
                value={budget}
                onChange={(e) => {
                  setBudget(e.target.value);
                  setPreparedUrl(null);
                }}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#111512] px-3.5 py-2.5 text-sm text-[#f5f5f0] focus:border-[#ddb653] focus:outline-none"
              >
                {BUDGET_RANGES.map((range) => (
                  <option key={range} value={range} className="bg-[#090c0a]">
                    {range}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="text-xs font-semibold tracking-wider text-[#c6ccc6] uppercase">
                Contact Preference
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {CONTACT_PREFERENCES.map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => {
                      setContactPref(pref);
                      setPreparedUrl(null);
                    }}
                    className={`min-h-[42px] cursor-pointer rounded-xl border px-2 text-xs font-medium transition-colors ${
                      contactPref === pref
                        ? 'border-[#ddb653] bg-[#ddb653] text-[#0b0c0b]'
                        : 'border-white/15 bg-[#111512] text-[#9ca39c] hover:border-white/30'
                    }`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-semibold tracking-wider text-[#c6ccc6] uppercase">
              Project Description
            </span>
            <textarea
              rows={3}
              value={effectiveDescription}
              onChange={(e) => {
                setDescription(e.target.value);
                setPreparedUrl(null);
              }}
              placeholder="Tell us about your brand, current channels, and goals..."
              className="mt-1.5 w-full resize-none rounded-xl border border-white/15 bg-[#111512] px-3.5 py-2.5 text-sm text-[#f5f5f0] placeholder:text-[#667066] focus:border-[#ddb653] focus:outline-none"
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-400/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200"
            >
              {error}
            </p>
          )}

          {preparedUrl && (
            <div
              role="status"
              className="rounded-2xl border border-[#17a967]/50 bg-[#113b29]/45 p-4 text-xs leading-relaxed text-[#e6f2ec]"
            >
              <p className="font-semibold text-[#ddb653]">Brief Prepared for WhatsApp</p>
              <p className="mt-1">
                No message has been sent automatically. Please review and press{' '}
                <strong>Send</strong> inside WhatsApp to deliver your brief to Maello (8755939122).
              </p>
              <a
                href={preparedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[#ddb653] underline underline-offset-4"
              >
                Re-open WhatsApp Draft
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          <div className="mt-auto space-y-3 border-t border-white/10 pt-5">
            <button
              type="submit"
              data-cursor="BOOK"
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#17a967] px-6 py-3 text-sm font-bold text-[#080a08] transition-transform hover:scale-[1.01]"
            >
              <MessageCircle className="h-4 w-4" />
              Prepare WhatsApp Brief (8755939122)
            </button>

            <a
              href={mailtoUrl}
              data-cursor="BOOK"
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#ddb653]/40 bg-[#111512] px-6 py-2.5 text-xs font-semibold text-[#ddb653] transition-colors hover:bg-[#ddb653]/12"
            >
              <Mail className="h-3.5 w-3.5" />
              Or Email maello.growth@gmail.com
            </a>

            <p className="text-center text-[11px] text-[#7c857c]">
              Lavi Jurel · Founder, Maello · Full stack marketer
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
