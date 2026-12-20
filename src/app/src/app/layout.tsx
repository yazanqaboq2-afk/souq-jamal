import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'سوق جمال التجاري',
  description: 'تسوق احتياجاتك اليومية بسهولة من سوق جمال التجاري',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
