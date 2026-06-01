import './globals.css';
import NavBar from '../components/NavBar';

export const metadata = {
  title: 'Real Estate Listings',
  description: 'Find properties, create listings, and contact owners.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <NavBar />
        {children}
      </body>
    </html>
  );
}
