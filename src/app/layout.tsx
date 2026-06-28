import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { PosProvider } from '@/context/PosContext';
import { AuthGuard } from '@/components/pos/AuthGuard';

export const metadata: Metadata = {
  title: 'LorvenPOS',
  description: 'A simple Point of Sale system by Lorven.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased flex flex-col min-h-screen">
        <PosProvider>
          <AuthGuard>
            <div className="flex-grow">
              {children}
            </div>
          </AuthGuard>
          <Toaster />
        </PosProvider>
      </body>
    </html>
  );
}
