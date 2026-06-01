import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchProperty, fetchSimilarProperties } from '../../../lib/api';
import PropertyCard from '../../../components/PropertyCard';
import PropertyContactPanel from '../../../components/PropertyContactPanel';
import { formatDate, formatPrice } from '../../../lib/format';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const property = await fetchProperty(id);
    return {
      title: `${property.title} - ${property.city}`,
      description: property.description,
      openGraph: {
        title: `${property.title} - ${property.city}`,
        description: property.description,
        images: property.images?.length ? [{ url: property.images[0] }] : [],
      },
    };
  } catch {
    return { title: 'Property not found' };
  }
}

export default async function PropertyPage({ params }) {
  const { id } = await params;
  let property;
  let similar = [];

  try {
    property = await fetchProperty(id);
    similar = await fetchSimilarProperties(id);
  } catch (error) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="lg:w-2/3">
              <div className="bg-slate-100">
                <img
                  src={property.images?.[0] || 'https://via.placeholder.com/900x500?text=No+Image'}
                  alt={property.title}
                  className="h-80 w-full object-cover md:h-[460px]"
                />
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-3">
                {property.images?.slice(1, 4).map((src, index) => (
                  <img key={index} src={src} alt={`${property.title} ${index + 2}`} className="h-28 w-full rounded-lg object-cover" />
                ))}
              </div>
            </div>
            <div className="p-6 lg:w-1/3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-md bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">{property.type}</span>
                <span className="inline-flex rounded-md bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">{property.bedrooms} bedrooms</span>
              </div>
              <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950">{property.title}</h1>
              <p className="mt-3 leading-7 text-slate-600">{property.description}</p>
              <div className="mt-6 space-y-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm text-slate-500">Price</div>
                  <div className="mt-2 text-2xl font-bold text-slate-950">{formatPrice(property.price)}</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-200 bg-white p-4 text-slate-700">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">City</div>
                    <div className="mt-1 font-semibold text-slate-950">{property.city}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-4 text-slate-700">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Bedrooms</div>
                    <div className="mt-1 font-semibold text-slate-950">{property.bedrooms}</div>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">Listed on {formatDate(property.created_at)}</div>
              </div>
            </div>
          </div>
        </div>

        <section className="grid gap-8 xl:grid-cols-[2fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-semibold text-slate-950">About this property</h2>
              <div className="mt-4 space-y-3 text-slate-600">
                <p>{property.description}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">City: {property.city}</div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">Bedrooms: {property.bedrooms}</div>
                </div>
              </div>
            </div>
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-slate-950">Similar listings</h2>
                <Link href="/" className="text-sm text-indigo-600 hover:underline">
                  Browse all listings
                </Link>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {similar.length ? similar.map((item) => <PropertyCard key={item.id} property={item} />) : <div className="text-slate-600">No similar properties found.</div>}
              </div>
            </div>
          </div>
          <PropertyContactPanel property={property} />
        </section>
      </div>
    </main>
  );
}
