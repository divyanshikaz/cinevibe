import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: 'CINEVIBE — Find your next favourite movie',
  description: 'Movie recommendations based on your taste, your mood and what you have already watched.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <AuthProvider>
          <Navbar />
          <main className="container-page min-h-[calc(100vh-8rem)] pb-16 pt-6">{children}</main>
          <footer className="border-t border-line py-6 text-center text-xs text-muted">
            CINEVIBE · Movie data and images from TMDB. This product uses the TMDB API but is not
            endorsed or certified by TMDB.
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
