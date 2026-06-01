'use client';

import { useRouter } from 'next/navigation';
import PropertyForm from '../../../components/PropertyForm';
import { createProperty } from '../../../lib/api';
import { getAccessToken } from '../../../lib/auth';

export default function CreatePropertyPage() {
  const router = useRouter();

  const handleCreate = async (formData) => {
    const token = getAccessToken();
    if (!token) {
      throw new Error('Please login before listing a property.');
    }
    const property = await createProperty(formData, token);
    router.push(`/properties/${property.id}`);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 border-b border-slate-200 pb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Owner workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Post a listing</h1>
          <p className="mt-2 text-slate-600">Add property details, pricing, bedrooms, and images for buyers.</p>
        </div>
        <PropertyForm onSubmit={handleCreate} buttonLabel="Publish listing" />
      </div>
    </main>
  );
}
