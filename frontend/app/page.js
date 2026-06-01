'use client';

import { useEffect, useState } from 'react';
import PropertyCard from '../components/PropertyCard';
import SearchBar from '../components/SearchBar';
import Filters from '../components/Filters';
import { fetchProperties } from '../lib/api';

const INITIAL_FILTERS = {
  search: '',
  city: '',
  minPrice: '',
  maxPrice: '',
  type: '',
  bedrooms: '',
  sort: 'newest',
};

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const loadProperties = async (cursor = null) => {
    const isLoadingMore = Boolean(cursor);
    setLoading(!isLoadingMore);
    setLoadingMore(isLoadingMore);
    setError(null);

    try {
      const data = await fetchProperties({ ...filters, limit: 12, cursor: cursor || '' });
      setProperties((current) => (isLoadingMore ? [...current, ...data.data] : data.data));
      setMeta(data.meta);
    } catch (err) {
      setError(err.message || 'Unable to load listings');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, [filters]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Marketplace</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">Find verified property listings</h1>
            <p className="mt-2 max-w-2xl text-slate-600">Search by city, compare budgets, and contact owners without broker noise.</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
            <span className="font-semibold text-slate-950">{properties.length}</span> listings loaded
          </div>
        </header>

        <div className="space-y-4">
          <SearchBar value={filters.search} onChange={(value) => setFilters({ ...filters, search: value })} />
          <Filters value={filters} onChange={setFilters} />
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-80 animate-pulse rounded-lg border border-slate-200 bg-white shadow-sm" />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-lg border border-rose-200 bg-rose-50 p-6 text-rose-800">{error}</div>
        ) : (
          <>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {properties.length ? properties.map((property) => <PropertyCard key={property.id} property={property} />) : <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-slate-700">No properties found.</div>}
            </div>
            {meta?.hasMore ? (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => loadProperties(meta.nextCursor)}
                  disabled={loadingMore}
                  className="rounded-lg border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loadingMore ? 'Loading...' : 'Load more'}
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
