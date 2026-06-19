import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sulit — Spend smarter. Save more. Get the best value.',
  description: 'Track expenses, discover deals, compare prices, and make your income sulit.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <html lang="en">
      <body className="text-slate-900 antialiased">{children}</body>
    </html>
  );
}
