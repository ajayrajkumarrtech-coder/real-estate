'use client';

import { useState } from 'react';

export default function PropertyForm({ initialData = {}, onSubmit, buttonLabel }) {
  const [title, setTitle] = useState(initialData.title || '');
  const [description, setDescription] = useState(initialData.description || '');
  const [city, setCity] = useState(initialData.city || '');
  const [type, setType] = useState(initialData.type || 'Apartment');
  const [price, setPrice] = useState(initialData.price || '');
  const [bedrooms, setBedrooms] = useState(initialData.bedrooms || 1);
  const [images, setImages] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('city', city);
    formData.append('type', type);
    formData.append('price', price);
    formData.append('bedrooms', bedrooms);

    Array.from(images).forEach((file) => formData.append('images', file));

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err.message || 'Unable to submit property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">City</span>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </label>
      </div>

      <label className="space-y-2">
        <span className="text-sm font-medium text-slate-700">Description</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows="5"
          className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Type</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option>Apartment</option>
            <option>House</option>
            <option>Villa</option>
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Price</span>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Bedrooms</span>
          <input
            type="number"
            min="0"
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </label>
      </div>

      <label className="space-y-2">
        <span className="text-sm font-medium text-slate-700">Images</span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setImages(e.target.files)}
          className="w-full text-slate-700"
        />
      </label>

      {initialData.images?.length ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {initialData.images.map((src, index) => (
            <img key={index} src={src} alt={`${initialData.title || 'Property'} image ${index + 1}`} className="h-24 w-full rounded-lg object-cover" />
          ))}
        </div>
      ) : null}

      {error && <div className="rounded-lg bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}

      <button type="submit" disabled={loading} className="w-full rounded-lg bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? 'Saving...' : buttonLabel}
      </button>
    </form>
  );
}
