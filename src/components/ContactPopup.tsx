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
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 text-2xl leading-none text-gray-400 hover:text-gray-700"
        >
          ×
        </button>

        {/* STEP 0: Welcome */}
        {step === 0 && (
          <div className="py-6 text-center">
            <h2 className="text-2xl font-bold">Welcome to FundED Futures Support</h2>
            <p className="mt-3 text-gray-600">May we help you today?</p>
            <button
              onClick={() => setStep(1)}
              className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Continue
            </button>
          </div>
        )}

        {/* STEP 1: Form */}
        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold">What can we help you with?</h2>

            <label className="mt-4 block text-sm font-medium">
              Topic <span className="text-gray-400">(optional)</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border p-2"
            >
              <option value="">Select a topic…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium">
                  Name <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  className="mt-1 w-full rounded-lg border p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={150}
                  className="mt-1 w-full rounded-lg border p-2"
                />
              </div>
            </div>

            {/* honeypot: hidden from humans */}
