import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OFFICIATEX — Maharashtra Cricket Umpiring & Official Opportunities',
  description:
    'Verified cricket umpiring, scoring, and match referee opportunities across Pune, Mumbai, Nashik, Nagpur, and all of Maharashtra.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090d16] text-slate-100 antialiased selection:bg-emerald-500 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
