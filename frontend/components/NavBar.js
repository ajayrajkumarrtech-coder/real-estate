'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { fetchMe } from '../lib/api';
import { clearAuthSession, getAccessToken, getCurrentUser, setCurrentUser } from '../lib/auth';

const initialsFor = (user) => {
  const label = user?.name || user?.email || 'U';
  return label
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
};

export default function NavBar() {
  const [user, setUser] = useState(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const syncUser = async () => {
      const token = getAccessToken();
      const cachedUser = getCurrentUser();
      setUser(cachedUser);

      if (!token) {
        setUser(null);
        return;
      }

      try {
        const freshUser = await fetchMe(token);
        setCurrentUser(freshUser);
        setUser(freshUser);
      } catch {
        clearAuthSession();
        setUser(null);
      }
    };

    syncUser();
    window.addEventListener('authchange', syncUser);
    window.addEventListener('storage', syncUser);

    return () => {
      window.removeEventListener('authchange', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, [pathname]);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-950 text-sm font-bold text-white">RE</span>
          <span>
            <span className="block text-base font-semibold leading-tight text-slate-950">RealEstate</span>
            <span className="block text-xs text-slate-500">Listings and leads</span>
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-2 text-sm">
          <Link href="/" className="rounded-lg px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-100">
            Browse
          </Link>
          {user ? (
            <>
              <Link href="/inquiries" className="rounded-lg px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-100">
                Inquiries
              </Link>
              <Link href="/properties/new" className="rounded-lg bg-slate-950 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-slate-800">
                Post listing
              </Link>
              <div className="ml-1 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5">
                <span className="grid h-7 w-7 place-items-center rounded-md bg-emerald-600 text-xs font-bold text-white">
                  {initialsFor(user)}
                </span>
                <span className="hidden max-w-36 truncate font-medium text-slate-700 sm:block">{user.name || user.email}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-100">
                Login
              </Link>
              <Link href="/register" className="rounded-lg bg-slate-950 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-slate-800">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
