'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingCart, Plus, Minus, X, Truck, Leaf, PackageCheck, Loader2, Languages } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Product = {
  id: string; name_ar: string; name_en: string | null; category: string;
  description: string | null; price: number; compare_at_price: number | null;
  unit: string | null; image_url: string | null; stock: number;
};
type CartLine = { product: Product; quantity: number };
const FREE_DELIVERY = 15;
const DELIVERY_FEE = 1.5;
const money = (n: number) => `${n.toFixed(2)} د.أ`;

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Record<string, CartLine>>({});
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('الكل');
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' });
  const ar = language === 'ar';

  useEffect(() => {
    try {
      const saved = localStorage.getItem('souq-jamal-cart');
      if (saved) setCart(JSON.parse(saved));
    } catch { /* ignore invalid local cart */ }
  }, []);

  useEffect(() => {
    try { localStorage.setItem('souq-jamal-cart', JSON.stringify(cart)); } catch { /* storage may be disabled */ }
  }, [cart]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) {
        setError(ar ? 'إعدادات قاعدة البيانات غير مكتملة. أضف مفاتيح Supabase في إعدادات النشر.' : 'Database configuration is missing. Add the Supabase environment variables.');
        setLoading(false);
        return;
      }
      const { data, error: dbError } = await supabase.from('products')
        .select('id,name_ar,name_en,category,description,price,compare_at_price,unit,image_url,stock')
        .eq('is_active', true).order('category').order('name_ar');
      if (!active) return;
      if (dbError) setError(ar ? 'تعذر تحميل المنتجات. تأكد من تنفيذ ملف إعداد قاعدة البيانات.' : 'Could not load products. Check the database setup.');
      else setProducts((data ?? []) as Product[]);
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, [ar]);

  const categories = useMemo(() => ['الكل', ...Array.from(new Set(products.map(p => p.category)))], [products]);
  const visible = useMemo(() => products.filter(p =>
    (category === 'الكل' || p.category === category) &&
    (p.name_ar.toLowerCase().includes(query.toLowerCase()) || (p.name_en ?? '').toLowerCase().includes(query.toLowerCase()))
  ), [products, category, query]);
  const lines = Object.values(cart);
  const count = lines.reduce((n, line) => n + line.quantity, 0);
  const subtotal = lines.reduce((n, line) => n + Number(line.product.price) * line.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  function changeQty(product: Product, delta: number) {
    setCart(current => {
      const next = { ...current };
      const quantity = (next[product.id]?.quantity ?? 0) + delta;
      if (quantity <= 0) delete next[product.id];
      else next[product.id] = { product, quantity: Math.min(quantity, product.stock) };
      return next;
    });
  }

  async function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase || !lines.length) return;
    setSending(true); setNotice('');
    const { data, error: orderError } = await supabase.rpc('create_order', {
      p_customer_name: customer.name.trim(),
      p_customer_phone: customer.phone.trim(),
      p_customer_address: customer.address.trim(),
      p_items: lines.map(line => ({ product_id: line.product.id, quantity: line.quantity }))
    });
    setSending(false);
    if (orderError) {
      setNotice(orderError.message.includes('INSUFFICIENT_STOCK')
        ? (ar ? 'بعض المنتجات لم تعد متوفرة بالكمية المطلوبة. حدّث السلة وحاول مجدداً.' : 'Some items are no longer available in that quantity.')
        : (ar ? 'لم نتمكن من تسجيل الطلب. حاول مرة أخرى.' : 'We could not place the order. Please try again.'));
      return;
    }
    setCart({}); setCheckoutOpen(false); setCartOpen(false);
    setCustomer({ name: '', phone: '', address: '' });
    setNotice(ar ? `تم استلام طلبك بنجاح. رقم الطلب: ${String(data).slice(0, 8)}` : `Order received. Reference: ${String(data).slice(0, 8)}`);
    const { data: refreshed } = await supabase.from('products')
      .select('id,name_ar,name_en,category,description,price,compare_at_price,unit,image_url,stock')
      .eq('is_active', true).order('category').order('name_ar');
    if (refreshed) setProducts(refreshed as Product[]);
  }

  return (
    <main dir={ar ? 'rtl' : 'ltr'} className="min-h-screen bg-[#f5f7f2] text-slate-800">
      <div className="bg-emerald-900 px-4 py-2 text-center text-sm text-white">
        {ar ? 'توصيل مجاني للطلبات فوق 15 د.أ · خدمة محلية من سوق جمال' : 'Free delivery on orders over JOD 15 · Local service by Souq Jamal'}
      </div>
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-800 text-2xl text-white">🛒</div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-extrabold text-emerald-950">{ar ? 'سوق جمال التجاري' : 'Souq Jamal Market'}</h1>
            <p className="text-xs text-slate-500">{ar ? 'كل احتياجات البيت في مكان واحد' : 'Everything for your home'}</p>
          </div>
          <button onClick={() => setLanguage(ar ? 'en' : 'ar')} className="rounded-xl border px-3 py-2 text-sm"><Languages size={16} className="inline" /> {ar ? 'EN' : 'عربي'}</button>
          <button onClick={() => setCartOpen(true)} className="relative flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 font-bold text-white">
            <ShoppingCart size={18} /> <span className="hidden sm:inline">{ar ? 'السلة' : 'Cart'}</span>
            <span className="rounded-full bg-white px-2 text-xs text-emerald-900">{count}</span>
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 pb-5 pt-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-l from-emerald-950 to-emerald-700 p-7 text-white shadow-lg sm:p-10">
          <div className="max-w-2xl">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm"><Leaf size={15} /> {ar ? 'طازج · يومي · قريب منك' : 'Fresh · Daily · Near you'}</span>
            <h2 className="text-3xl font-extrabold leading-tight sm:text-5xl">{ar ? 'تسوّق براحتك، ونحن نوصل لباب بيتك' : 'Shop with ease. We deliver to your door.'}</h2>
            <p className="mt-3 text-emerald-50">{ar ? 'اختَر احتياجاتك من المنتجات المتوفرة وأرسل طلبك خلال دقائق.' : 'Choose available products and place your order in minutes.'}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <span className="rounded-xl bg-white/15 px-4 py-2"><Truck size={16} className="inline" /> {ar ? 'توصيل للمنطقة' : 'Local delivery'}</span>
              <span className="rounded-xl bg-white/15 px-4 py-2"><PackageCheck size={16} className="inline" /> {ar ? 'تأكيد الطلب مباشرة' : 'Order confirmation'}</span>
            </div>
          </div>
        </div>

        <div className="my-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder={ar ? 'ابحث عن منتج...' : 'Search products...'} className="w-full rounded-2xl border border-slate-200 bg-white py-3 pe-4 ps-12 outline-none focus:border-emerald-600" />
          </div>
        </div>
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {categories.map(c => <button key={c} onClick={() => setCategory(c)} className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold ${category === c ? 'bg-emerald-800 text-white' : 'border border-slate-200 bg-white text-slate-700'}`}>{c === 'الكل' ? (ar ? 'كل المنتجات' : 'All products') : c}</button>)}
        </div>

        {notice && <div role="status" className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">{notice}</div>}
        {error && <div role="alert" className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">{error}</div>}
        <div className="mb-4 flex items-end justify-between">
          <div><h3 className="text-2xl font-extrabold">{ar ? 'تسوّق المنتجات' : 'Shop products'}</h3><p className="text-sm text-slate-500">{ar ? `${visible.length} منتج متاح` : `${visible.length} available products`}</p></div>
        </div>
        {loading ? <div className="grid min-h-48 place-items-center"><Loader2 className="animate-spin text-emerald-700" /></div> :
          visible.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visible.map(p => <article key={p.id} className="flex flex-col rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="relative mb-3 grid aspect-square place-items-center overflow-hidden rounded-xl bg-emerald-50">
                {p.image_url ? <img src={p.image_url} alt={p.name_ar} className="h-full w-full object-cover" loading="lazy" /> : <span className="text-5xl">🛍️</span>}
                {p.compare_at_price && p.compare_at_price > p.price && <span className="absolute right-2 top-2 rounded-lg bg-rose-600 px-2 py-1 text-xs font-bold text-white">{ar ? 'عرض' : 'Sale'}</span>}
              </div>
              <h4 className="line-clamp-2 min-h-12 font-bold">{ar ? p.name_ar : (p.name_en || p.name_ar)}</h4>
              <p className="mt-1 text-xs text-slate-500">{p.unit || p.category}</p>
              <div className="mt-auto flex items-center gap-2 pt-3"><b className="text-lg text-emerald-800">{money(Number(p.price))}</b>{p.compare_at_price && p.compare_at_price > p.price && <s className="text-xs text-slate-400">{money(Number(p.compare_at_price))}</s>}</div>
              <p className={`mt-1 text-xs ${p.stock > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>{p.stock > 0 ? (ar ? `متوفر: ${p.stock}` : `In stock: ${p.stock}`) : (ar ? 'غير متوفر' : 'Out of stock')}</p>
              <button disabled={p.stock <= (cart[p.id]?.quantity ?? 0)} onClick={() => changeQty(p, 1)} className="mt-3 rounded-xl bg-emerald-800 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300">{ar ? 'أضف للسلة' : 'Add to cart'}</button>
            </article>)}
          </div> : <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center"><div className="text-5xl">🧺</div><h4 className="mt-4 text-xl font-bold">{ar ? 'لا توجد منتجات معروضة حالياً' : 'No products are listed yet'}</h4><p className="mt-2 text-slate-500">{ar ? 'ستظهر المنتجات هنا بعد إضافتها إلى قاعدة بيانات المتجر.' : 'Products will appear here after they are added to the store database.'}</p></div>}
      </section>

      <footer className="mt-12 bg-emerald-950 px-4 py-8 text-center text-emerald-50">
        <h3 className="text-xl font-extrabold">{ar ? 'سوق جمال التجاري' : 'Souq Jamal Market'}</h3>
        <p className="mt-2 text-sm text-emerald-200">{ar ? 'عمان - الأردن · العملة: الدينار الأردني' : 'Amman, Jordan · Currency: JOD'}</p>
      </footer>

      {cartOpen && <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setCartOpen(false)}>
        <aside onClick={e => e.stopPropagation()} className="absolute inset-y-0 left-0 flex w-full max-w-md flex-col bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b p-5"><h3 className="text-xl font-extrabold">{ar ? 'سلة مشترياتك' : 'Your cart'} ({count})</h3><button onClick={() => setCartOpen(false)} aria-label="Close"><X /></button></div>
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {!lines.length ? <p className="py-12 text-center text-slate-500">{ar ? 'السلة فارغة حالياً' : 'Your cart is empty'}</p> : lines.map(line => <div key={line.product.id} className="flex items-center gap-3 border-b pb-4">
              <div className="grid h-14 w-14 place-items-center rounded-xl bg-emerald-50 text-2xl">🛍️</div>
              <div className="min-w-0 flex-1"><b className="line-clamp-1">{ar ? line.product.name_ar : (line.product.name_en || line.product.name_ar)}</b><p className="text-sm text-slate-500">{money(Number(line.product.price))}</p></div>
              <div className="flex items-center gap-2"><button onClick={() => changeQty(line.product, -1)} className="rounded-lg border p-1"><Minus size={15}/></button><b>{line.quantity}</b><button onClick={() => changeQty(line.product, 1)} disabled={line.quantity >= line.product.stock} className="rounded-lg border p-1 disabled:opacity-30"><Plus size={15}/></button></div>
            </div>)}
          </div>
          <div className="space-y-2 border-t p-5 text-sm">
            <div className="flex justify-between"><span>{ar ? 'المجموع الفرعي' : 'Subtotal'}</span><b>{money(subtotal)}</b></div>
            <div className="flex justify-between"><span>{ar ? 'التوصيل' : 'Delivery'}</span><b>{delivery ? money(delivery) : (ar ? 'مجاني' : 'Free')}</b></div>
            <div className="flex justify-between border-t pt-2 text-lg"><b>{ar ? 'الإجمالي' : 'Total'}</b><b className="text-emerald-800">{money(total)}</b></div>
            {subtotal > 0 && subtotal < FREE_DELIVERY && <p className="text-xs text-emerald-700">{ar ? `أضف ${money(FREE_DELIVERY - subtotal)} لتحصل على توصيل مجاني` : `Add ${money(FREE_DELIVERY - subtotal)} for free delivery`}</p>}
            <button disabled={!count} onClick={() => setCheckoutOpen(true)} className="w-full rounded-xl bg-emerald-800 py-3 font-bold text-white disabled:bg-slate-300">{ar ? 'إتمام الطلب' : 'Checkout'}</button>
          </div>
        </aside>
      </div>}

      {checkoutOpen && <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4">
        <form onSubmit={placeOrder} className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl">
          <div className="flex items-center justify-between"><h3 className="text-xl font-extrabold">{ar ? 'بيانات التوصيل' : 'Delivery details'}</h3><button type="button" onClick={() => setCheckoutOpen(false)}><X /></button></div>
          <input required maxLength={100} value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })} placeholder={ar ? 'الاسم الكامل' : 'Full name'} className="w-full rounded-xl border p-3" />
          <input required type="tel" maxLength={20} value={customer.phone} onChange={e => setCustomer({ ...customer, phone: e.target.value })} placeholder={ar ? 'رقم الهاتف' : 'Phone number'} className="w-full rounded-xl border p-3" />
          <textarea required maxLength={500} value={customer.address} onChange={e => setCustomer({ ...customer, address: e.target.value })} placeholder={ar ? 'العنوان بالتفصيل' : 'Full delivery address'} className="min-h-24 w-full rounded-xl border p-3" />
          <div className="rounded-xl bg-emerald-50 p-3 text-sm"><div className="flex justify-between"><span>{ar ? 'الإجمالي عند الاستلام' : 'Total due on delivery'}</span><b>{money(total)}</b></div><p className="mt-1 text-slate-500">{ar ? 'الدفع عند الاستلام' : 'Cash on delivery'}</p></div>
          {notice && <p role="alert" className="text-sm text-rose-700">{notice}</p>}
          <button disabled={sending} className="w-full rounded-xl bg-emerald-800 py-3 font-bold text-white disabled:opacity-60">{sending ? (ar ? 'جارٍ إرسال الطلب...' : 'Submitting...') : (ar ? 'تأكيد الطلب' : 'Confirm order')}</button>
        </form>
      </div>}
    </main>
  );
}
