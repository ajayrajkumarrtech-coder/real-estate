import Link from 'next/link';
import { formatPrice } from '../lib/format';

export default function PropertyCard({ property }) {
  return (
    <Link href={`/properties/${property.id}`} className="group block h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
        <div className="h-52 overflow-hidden bg-slate-100">
          <img
            src={property.images?.[0] || 'https://via.placeholder.com/640x360?text=No+Image'}
            alt={property.title}
            className="h-full w-full  transition duration-300 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-slate-700">{property.city}</span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{property.type}</span>
          </div>
          <h2 className="mt-3 text-lg font-semibold leading-snug text-slate-950">{property.title}</h2>
          <p className="mt-2 overflow-hidden text-sm leading-6 text-slate-600" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{property.description}</p>
          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-slate-700">
            <span className="font-bold text-slate-950">{formatPrice(property.price)}</span>
            <span className="text-sm font-medium">{property.bedrooms} beds</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
