'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { fetchReceivedInquiries } from '../lib/api';
import { getAccessToken, getCurrentUser } from '../lib/auth';
import InquiryForm from './InquiryForm';

const formatDate = (value) => new Date(value).toLocaleDateString(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export default function PropertyContactPanel({ property }) {
  const [user, setUser] = useState(null);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isOwner = useMemo(() => {
    if (!user?.id) return false;
    return Number(user.id) === Number(property.user_id);
  }, [property.user_id, user]);

  useEffect(() => {
    const syncUser = () => {
      setUser(getCurrentUser());
      setCheckedAuth(true);
    };
    syncUser();
    window.addEventListener('authchange', syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      window.removeEventListener('authchange', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);

  useEffect(() => {
    const loadReceivedInquiries = async () => {
      const token = getAccessToken();
      if (!isOwner || !token) {
        setInquiries([]);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const result = await fetchReceivedInquiries(token, property.id);
        setInquiries(result);
      } catch (err) {
        setError(err.message || 'Unable to load received inquiries');
      } finally {
        setLoading(false);
      }
    };

    loadReceivedInquiries();
  }, [isOwner, property.id]);

  if (!checkedAuth) {
    return <aside className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">Checking access...</aside>;
  }

  if (!isOwner) {
    return <InquiryForm propertyId={property.id} />;
  }

  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Owner view</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-950">Received inquiries</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Buyers can contact you here. Your own listing does not show the inquiry form.</p>
        </div>
        <Link
          href={`/properties/${property.id}/edit`}
          className="shrink-0 rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Edit
        </Link>
      </div>

      {loading ? (
        <div className="mt-6 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Loading inquiries...</div>
      ) : error ? (
        <div className="mt-6 rounded-lg bg-rose-50 p-4 text-sm text-rose-800">{error}</div>
      ) : inquiries.length ? (
        <div className="mt-6 space-y-3">
          {inquiries.map((inquiry) => (
            <article key={inquiry.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-950">{inquiry.sender_name}</p>
                  <a href={`mailto:${inquiry.sender_email}`} className="text-sm text-indigo-700 hover:underline">
                    {inquiry.sender_email}
                  </a>
                </div>
                <span className="text-xs text-slate-500">{formatDate(inquiry.created_at)}</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-700">{inquiry.message}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-sm leading-6 text-slate-600">
          No inquiries yet for this listing.
        </div>
      )}
    </aside>
  );
}
