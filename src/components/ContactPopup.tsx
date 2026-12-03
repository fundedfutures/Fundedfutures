import React, { useState, useEffect } from 'react';

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyW_4OdK5WiQWNiFH-ITXucyEADPNADl7zIKRUxuM21zRVZyGBqwLjrH8OUt01HDDuY/exec';
const SUPPORT_EMAIL = 'fundedfuturessupport@gmail.com';
const MAX_WORDS = 600;

const CATEGORIES = [
  'IT / website issue',
  'Volunteering',
  'Donations',
  'Partnerships / sponsorship',
  'Events',
  'Feedback or complaint',
  'Something else',
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const countWords = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

const inputClass =
  'mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-500 shadow-sm focus:border-[#6AC8AC] focus:outline-none focus:ring-2 focus:ring-[#6AC8AC]/40';

const primaryBtn =
  'rounded-lg bg-[#6AC8AC] px-6 py-3 font-bold text-gray-900 shadow-sm transition hover:bg-[#58b99b] disabled:cursor-not-allowed disabled:opacity-50';

export default function ContactPopup({ isOpen, onClose }: Props) {
  const [step, setStep] = useState(0); // 0 welcome, 1 form, 2 thank you
  const [category, setCategory] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [rating, setRating] = useState(0);
  const [ratingSent, setRatingSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // reset every time it opens
  useEffect(() => {
    if (isOpen) {
      setStep(0); setCategory(''); setName(''); setEmail('');
      setReason(''); setHoneypot(''); setRating(0);
      setRatingSent(false); setError(''); setSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const words = countWords(reason);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSubmit = words >= 3 && words <= MAX_WORDS && emailOk && !submitting;

  const post = (payload: object) =>
    fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', // Apps Script doesn't return CORS headers
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');
    try {
      await post({
        type: 'contact',
        category: category || 'Not specified',
        name: name.trim(),
        email: email.trim(),
        reason: reason.trim(),
        website: honeypot, // honeypot: real users leave this empty
      });
      setStep(2);
    } catch {
      setError(`Something went wrong. Please try again or email ${SUPPORT_EMAIL}.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRating = async (value: number) => {
    setRating(value);
    try {
      await post({ type: 'rating', rating: value, email: email.trim() });
      setRatingSent(true);
    } catch { /* rating is optional, fail silently */ }
  };

  const goHome = () => {
    onClose();
    window.location.assign('/');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-hidden overflow-y-auto rounded-2xl bg-white text-gray-900 shadow-2xl"
        style={{ colorScheme: 'light' }}
      >
        {/* green accent bar */}
        <div className="h-2 w-full bg-[#6AC8AC]" />

        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 text-3xl leading-none text-gray-500 hover:text-gray-900"
        >
          ×
        </button>

        <div className="p-6 sm:p-8">
          {/* STEP 0: Welcome */}
          {step === 0 && (
            <div className="py-6 text-center">
              <h2 className="text-2xl font-bold text-gray-900">
                Welcome to FundED Futures Support
              </h2>
              <p className="mt-3 text-base text-gray-700">May we help you today?</p>
              <button onClick={() => setStep(1)} className={`mt-8 ${primaryBtn}`}>
                Continue
              </button>
            </div>
          )}

          {/* STEP 1: Form */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900">What can we help you with?</h2>

              <label className="mt-5 block text-sm font-semibold text-gray-800">
                Topic <span className="font-normal text-gray-600">(optional)</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option value="">Select a topic…</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-gray-800">
                    Name <span className="font-normal text-gray-600">(optional)</span>
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    placeholder="Your name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-800">
                    Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={150}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* honeypot: hidden from humans */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ position: 'absolute', left: '-9999px', opacity: 0 }}
                aria-hidden="true"
              />

              <label className="mt-4 block text-sm font-semibold text-gray-800">
                Reason for contacting us <span className="text-red-600">*</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={6}
                placeholder="Tell us what's going on…"
                className={inputClass}
              />
              <p
                className={`mt-1 text-right text-xs ${
                  words > MAX_WORDS ? 'font-semibold text-red-600' : 'text-gray-600'
                }`}
              >
                {words} / {MAX_WORDS} words
              </p>

              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

              <button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={`mt-4 w-full ${primaryBtn}`}
              >
                {submitting ? 'Sending…' : 'Send message'}
              </button>

              <p className="mt-4 text-center text-xs text-gray-600">
                Prefer email?{' '}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-medium text-gray-900 underline hover:text-[#3f9c80]"
                >
                  {SUPPORT_EMAIL}
                </a>
              </p>
            </div>
          )}

          {/* STEP 2: Thank you + optional rating */}
          {step === 2 && (
            <div className="py-4 text-center">
              <h2 className="text-2xl font-bold text-gray-900">Thank you for contacting us</h2>
              <p className="mt-3 text-base text-gray-700">
                We'll get back to you as soon as possible. A confirmation email is on its way
                to your inbox.
              </p>

              <div className="mt-6">
                <p className="text-sm font-semibold text-gray-800">
                  How was your experience?{' '}
                  <span className="font-normal text-gray-600">(optional)</span>
                </p>
                <div className="mt-2 flex justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => handleRating(n)}
                      aria-label={`${n} star${n > 1 ? 's' : ''}`}
                      className={`text-4xl leading-none transition ${
                        n <= rating ? 'text-[#6AC8AC]' : 'text-gray-300 hover:text-[#6AC8AC]/60'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                {ratingSent && (
                  <p className="mt-2 text-xs font-medium text-[#2f8a70]">Thanks for the feedback!</p>
                )}
              </div>

              <button onClick={goHome} className={`mt-8 ${primaryBtn}`}>
                Back to homepage
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
