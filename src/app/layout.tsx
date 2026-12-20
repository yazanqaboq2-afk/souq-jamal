import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'سوق جمال التجاري | اطلب أونلاين',
  description: 'تسوّق احتياجات البيت من سوق جمال التجاري في عمّان، الأردن.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
