'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import PropertyForm from '../../../../components/PropertyForm';
import { deleteProperty, fetchProperty, updateProperty } from '../../../../lib/api';
import { getAccessToken, getCurrentUser } from '../../../../lib/auth';

export default function EditPropertyPage() {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const params = useParams();
  const propertyId = params.id;
  const router = useRouter();

  useEffect(() => {
    const loadProperty = async () => {
      try {
        const result = await fetchProperty(propertyId);
        const currentUser = getCurrentUser();
        if (!currentUser || Number(currentUser.id) !== Number(result.user_id)) {
          setError('Only the listing owner can edit this property.');
          return;
        }
        setProperty(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadProperty();
  }, [propertyId]);

  const handleUpdate = async (formData) => {
    const token = getAccessToken();
    if (!token) {
      throw new Error('Login required');
    }
    const updated = await updateProperty(propertyId, formData, token);
    router.push(`/properties/${updated.id}`);
  };

  const handleDelete = async () => {
    const token = getAccessToken();
    if (!token) {
      setDeleteError('Login required');
      return;
    }
    if (!window.confirm('Delete this listing?')) {
      return;
    }

    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteProperty(propertyId, token);
      router.push('/');
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete property');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen px-4 py-10 text-center text-slate-700">Loading property...</div>;
  }

  if (error) {
    return <div className="min-h-screen px-4 py-10 text-center text-rose-700">{error}</div>;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 border-b border-slate-200 pb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Owner workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Edit property</h1>
        </div>
        <PropertyForm initialData={property} onSubmit={handleUpdate} buttonLabel="Update listing" />
        <div className="mt-6 rounded-lg border border-rose-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-rose-800">Delete listing</h2>
          <p className="mt-2 text-sm text-slate-600">This removes the property and its inquiries.</p>
          {deleteError && <div className="mt-4 rounded-lg bg-rose-50 p-4 text-sm text-rose-800">{deleteError}</div>}
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="mt-4 rounded-lg bg-rose-600 px-4 py-3 font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? 'Deleting...' : 'Delete listing'}
          </button>
        </div>
      </div>
    </main>
  );
}
