import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeContext';
import { ToastProvider } from '@/components/ui/ToastContext';
import Background from '@/components/Background';

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    template: '%s | SecureAuth',
    default: 'SecureAuth - Premium Authentication System',
  },
  description: 'A modern, production-ready full-stack authentication system with JWT, rate limiting, and premium UI.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} style={{ colorScheme: 'dark' }}>
      <body className="min-h-full flex flex-col font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <ThemeProvider>
          <ToastProvider>
            <div className="relative min-h-screen flex flex-col justify-between overflow-hidden">
              <Background />
              <main className="flex-1 flex flex-col">{children}</main>
            </div>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
