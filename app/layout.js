import './globals.css';
import { Inter, Lato } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ToastContainer from '@/components/ui/Toast';
import SessionProvider from '@/components/SessionProvider';
import { auth } from '@/lib/auth';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});
const lato = Lato({
  subsets: ['latin'],
  weight: ['300', '400', '700'],
  variable: '--font-lato',
  display: 'swap',
});

export const metadata = {
  title: { default: 'InkWave — Modern Blogging Platform', template: '%s | InkWave' },
  description: 'Discover stories, ideas, and expertise from writers on any topic. A modern blogging platform built for creators.',
  keywords: ['blog', 'writing', 'articles', 'stories', 'InkWave'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://inkwave.vercel.app',
    siteName: 'InkWave',
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'InkWave' }],
  },
  twitter: { card: 'summary_large_image', creator: '@inkwave' },
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
};

export default async function RootLayout({ children }) {
  const session = await auth();

  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${lato.variable}`}>
      <body className="font-body antialiased min-h-screen flex flex-col">
        <SessionProvider session={session}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <ToastContainer />
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
