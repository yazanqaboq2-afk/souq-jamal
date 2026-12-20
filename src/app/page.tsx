'use client';

import { useState } from 'react';

export default function Home() {
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');

  const products = [
    { name: 'أرز', en: 'Rice', price: 1.5, category: 'مواد غذائية' },
    { name: 'سكر', en: 'Sugar', price: 1.0, category: 'مواد غذائية' },
    { name: 'حليب', en: 'Milk', price: 1.25, category: 'ألبان' },
    { name: 'زيت نباتي', en: 'Cooking Oil', price: 2.1, category: 'مواد غذائية' },
    { name: 'مياه معدنية', en: 'Mineral Water', price: 0.5, category: 'مشروبات' },
    { name: 'عصير برتقال', en: 'Orange Juice', price: 0.85, category: 'مشروبات' },
  ];

  const [cart, setCart] = useState<number[]>([]);
  const isArabic = language === 'ar';

  return (
    <main dir={isArabic ? 'rtl' : 'ltr'} className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-green-800 text-white p-6">
        <div className="max-w-6xl mx-auto flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              {isArabic ? 'سوق جمال التجاري' : 'Souq Jamal Market'}
            </h1>
            <p className="mt-2 text-green-100">
              {isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything you need in one place'}
            </p>
          </div>
          <div className="flex gap-3 items-center">
            <button onClick={() => setLanguage(isArabic ? 'en' : 'ar')} className="bg-white text-green-900 rounded-lg px-4 py-2">
              {isArabic ? 'English' : 'العربية'}
            </button>
            <span className="bg-green-700 rounded-lg px-4 py-2">
              🛒 {cart.length}
            </span>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-2">
          {isArabic ? 'مرحباً بك في سوق جمال' : 'Welcome to Souq Jamal'}
        </h2>
        <p className="text-gray-600 mb-8">
          {isArabic ? 'تسوق بسهولة واختر المنتجات التي تحتاجها.' : 'Shop easily and choose the products you need.'}
        </p>

        <h3 className="text-xl font-bold mb-4">
          {isArabic ? 'منتجاتنا' : 'Our Products'}
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {products.map((product, index) => (
            <article key={index} className="bg-white rounded-xl shadow-sm p-5 border">
              <div className="text-4xl mb-4">🛍️</div>
              <h4 className="font-bold text-lg">
                {isArabic ? product.name : product.en}
              </h4>
              <p className="text-gray-500 text-sm mt-1">{product.category}</p>
              <p className="text-green-800 font-bold mt-3">
                {product.price.toFixed(2)} JOD
              </p>
              <button
                onClick={() => setCart([...cart, index])}
                className="w-full mt-4 bg-green-700 hover:bg-green-800 text-white rounded-lg py-2"
              >
                {isArabic ? 'أضف إلى السلة' : 'Add to cart'}
              </button>
            </article>
          ))}
        </div>
      </section>

      <footer className="bg-gray-900 text-white text-center p-5 mt-10">
        © {new Date().getFullYear()} {isArabic ? 'سوق جمال التجاري' : 'Souq Jamal Market'}
      </footer>
    </main>
  );
}
