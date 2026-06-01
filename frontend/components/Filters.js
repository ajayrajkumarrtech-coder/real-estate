export default function Filters({ value, onChange }) {
  return (
    <div className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3 lg:grid-cols-7">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-600">City</label>
        <input
          value={value.city}
          onChange={(event) => onChange({ ...value, city: event.target.value })}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          placeholder="City"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-600">Min budget</label>
        <input
          value={value.minPrice}
          onChange={(event) => onChange({ ...value, minPrice: event.target.value })}
          type="number"
          min="0"
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          placeholder="Min"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-600">Max budget</label>
        <input
          value={value.maxPrice}
          onChange={(event) => onChange({ ...value, maxPrice: event.target.value })}
          type="number"
          min="0"
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          placeholder="Max"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-600">Property type</label>
        <select
          value={value.type}
          onChange={(event) => onChange({ ...value, type: event.target.value })}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          <option value="">Any</option>
          <option value="Apartment">Apartment</option>
          <option value="House">House</option>
          <option value="Villa">Villa</option>
        </select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-600">Bedrooms</label>
        <input
          value={value.bedrooms}
          onChange={(event) => onChange({ ...value, bedrooms: event.target.value })}
          type="number"
          min="0"
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          placeholder="Bedrooms"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-600">Sort</label>
        <select
          value={value.sort}
          onChange={(event) => onChange({ ...value, sort: event.target.value })}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>
      <div className="flex items-end">
        <button
          type="button"
          onClick={() => onChange({ search: '', city: '', minPrice: '', maxPrice: '', type: '', bedrooms: '', sort: 'newest' })}
          className="w-full rounded-lg bg-slate-950 px-4 py-2.5 font-semibold text-white transition hover:bg-slate-800"
        >
          Reset filters
        </button>
      </div>
    </div>
  );
}
