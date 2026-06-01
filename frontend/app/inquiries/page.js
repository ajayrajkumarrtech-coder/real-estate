'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchReceivedInquiries, fetchSentInquiries } from '../../lib/api';
import { formatDate, formatPrice } from '../../lib/format';
import { getAccessToken } from '../../lib/auth';

export default function InquiriesPage() {
  const [activeTab, setActiveTab] = useState('received');
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    setToken(getAccessToken());
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const [receivedResult, sentResult] = await Promise.all([
          fetchReceivedInquiries(token),
          fetchSentInquiries(token),
        ]);
        setReceived(receivedResult);
        setSent(sentResult);
      } catch (err) {
        setError(err.message || 'Unable to load inquiries');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  if (!authChecked) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-xl rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm">
          Checking access...
        </div>
      </main>
    );
  }

  if (!token) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-xl rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-950">Login required</h1>
          <p className="mt-2 text-slate-600">Login to view sent and received property inquiries.</p>
          <Link href="/login" className="mt-6 inline-flex rounded-lg bg-slate-950 px-5 py-3 font-semibold text-white hover:bg-slate-800">
            Login
          </Link>
        </div>
      </main>
    );
  }

  const items = activeTab === 'received' ? received : sent;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 border-b border-slate-200 pb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Lead center</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Inquiries</h1>
          <p className="mt-2 text-slate-600">Track buyer messages received on your listings and inquiries you sent.</p>
        </header>

        <div className="mb-6 inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab('received')}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition ${activeTab === 'received' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            Received ({received.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sent')}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition ${activeTab === 'sent' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            Sent ({sent.length})
          </button>
        </div>

        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">Loading inquiries...</div>
        ) : error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-rose-800">{error}</div>
        ) : items.length ? (
          <div className="space-y-4">
            {items.map((item) => (
              <article key={item.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                  <div>
                    <Link href={`/properties/${item.property_id}`} className="text-lg font-semibold text-slate-950 hover:text-indigo-700">
                      {item.title}
                    </Link>
                    <p className="mt-1 text-sm text-slate-600">
                      {item.city} / {item.type} / {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="text-sm text-slate-500">{formatDate(item.created_at)}</span>
                </div>
                {activeTab === 'received' ? (
                  <div className="mt-4 rounded-lg bg-slate-50 p-4">
                    <p className="font-semibold text-slate-950">{item.sender_name}</p>
                    <a href={`mailto:${item.sender_email}`} className="text-sm text-indigo-700 hover:underline">{item.sender_email}</a>
                  </div>
                ) : null}
                <p className="mt-4 leading-7 text-slate-700">{item.message}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-slate-600 shadow-sm">
            {activeTab === 'received' ? 'No received inquiries yet.' : 'No sent inquiries yet.'}
          </div>
        )}
      </div>
    </main>
  );
}
