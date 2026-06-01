'use client';

import { useState } from 'react';
import Link from 'next/link';
import { submitInquiry } from '../lib/api';
import { getAccessToken } from '../lib/auth';

export default function InquiryForm({ propertyId }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const token = getAccessToken();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const currentToken = getAccessToken();
    if (!currentToken) {
      setError('Login to send an inquiry.');
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await submitInquiry(propertyId, message, currentToken);
      setSuccess('Inquiry sent to the owner.');
      setMessage('');
    } catch (err) {
      setError(err.message || 'Unable to send inquiry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Buyer inquiry</p>
      <h3 className="mt-1 text-xl font-semibold text-slate-950">Contact owner</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">Send one clear message to the owner. Duplicate inquiries are blocked.</p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows="4"
          placeholder="Write your message..."
          minLength={10}
          maxLength={1000}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          required
        />
        {error && <div className="rounded-lg bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}
        {success && <div className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">{success}</div>}
        <button type="submit" disabled={loading} className="w-full rounded-lg bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? 'Sending...' : 'Send inquiry'}
        </button>
      </form>
      {!token ? (
        <p className="mt-4 text-sm text-slate-600">
          Need an account? <Link href="/login" className="font-semibold text-indigo-600 hover:underline">Login</Link> or{' '}
          <Link href="/register" className="font-semibold text-indigo-600 hover:underline">register</Link>.
        </p>
      ) : null}
    </aside>
  );
}
