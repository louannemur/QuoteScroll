import '@root/styles/global.scss';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'QuoteScroll - Your Kindle Highlights Feed',
  description: 'A Twitter-like feed for your Kindle book highlights. Import, browse, and save your favorite quotes.',
  icons: {
    icon: '/favicon-32x32.png',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
