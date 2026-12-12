'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Truck, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = process.env.NEXT_PUBLIC_API_URL || 'https://sukoon-api-w5fb.onrender.com/api';
const ORDER_API = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'development'
  ? 'http://localhost:4000/api' : API);
const checkoutName = product => product.optionNumber === 1 ? 'Sukoon' : product.name;

function ProductPhoto({ src, optionNumber }) {
  const [status, setStatus] = useState('loading');

  return (
    <span data-cushion={optionNumber} className="absolute inset-0 overflow-hidden">
      {status === 'loading' && (
        <span aria-hidden="true" className="absolute inset-0 bg-sand/40 motion-safe:animate-pulse" />
      )}
      <img
        src={src}
        alt=""
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
        className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`}
      />
    </span>
  );
}

function SummaryValue({ loading, children }) {
  return loading
    ? <span aria-hidden="true" className="inline-block h-[0.7em] w-[2.5em] rounded bg-cream/30 align-middle motion-safe:animate-pulse" />
    : children;
}

export default function OrderPage() {
  const reduceMotion = useReducedMotion();
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [catalogState, setCatalogState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const selected = products.find(product => product._id === productId) ?? products[0];
  useEffect(() => {
    const controller = new AbortController();
    axios.get(`${API}/product`, { signal: controller.signal, timeout: 15000 }).then(({ data }) => {
      const catalog = data.data.map(product =>
        product.optionNumber === 1 && !product.size ? { ...product, size: '32 × 22 cm' } : product
      );
      setProducts(catalog.sort((a, b) => (a.optionNumber ?? Infinity) - (b.optionNumber ?? Infinity)));
      if (new URLSearchParams(window.location.search).get('product') === 'max') {
        setProductId(catalog.find(product => product.optionNumber === 2)?._id ?? '');
      }
      setCatalogState('ready');
    }).catch(() => {
      if (!controller.signal.aborted) setCatalogState('error');
    });
    return () => controller.abort();
  }, [attempt]);
  const [loading, setLoading] = useState(false);
  const [celebration, setCelebration] = useState(null);
  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => setCelebration(null), 2300);
    return () => window.clearTimeout(timer);
  }, [celebration]);
  const SHIPPING_COST = 50;

  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    location: '',
    quantity: 1,
    paymentMethod: 'Cash on Delivery'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 1 : value
    }));
  };
  const pricePerUnit = selected?.price ?? 0;
  const totalPrice = (formData.quantity * pricePerUnit) + SHIPPING_COST;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selected || loading) return;
    setLoading(true);

    try {
      // Connect to the backend
      const { data: { data: order } } = await axios.post(`${ORDER_API}/orders`, {
        ...formData,
        productId: selected._id
      });

      // Send Email Notification via EmailJS
      toast.success('تم تسجيل طلبك بنجاح! هنتواصل معاك قريب.');
      if (!reduceMotion) setCelebration(order._id || Date.now());
      try {
        const productName = checkoutName({ ...selected, name: order.productName || selected.name });
        const productSize = order.productSize || selected.size;
        const emailLabel = productSize ? `${productName} (${productSize})` : productName;
        await axios.post('https://api.emailjs.com/api/v1.0/email/send', {
          service_id: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
          template_id: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
          user_id: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
          template_params: {
            customerName: formData.customerName,
            phoneNumber: formData.phoneNumber,
            location: formData.location,
            productName,
            productSize,
            productOption: emailLabel,
            productId: order.productId,
            unitPrice: order.unitPrice,
            // The existing hosted template renders the quantity line.
            quantity: `${order.quantity} × ${emailLabel}`,
            totalPrice: order.totalPrice,
          }
        });
      } catch (emailErr) {
        console.error("Failed to send EmailJS notification:", emailErr);
      }

      setProductId('');
      setFormData({
        customerName: '',
        phoneNumber: '',
        location: '',
        quantity: 1,
        paymentMethod: 'Cash on Delivery'
      });
    } catch (err) {
      toast.error('حصل مشكلة في تسجيل الطلب، يرجى المحاولة مرة تانية.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream font-cairo text-dark pb-20">
      {celebration && !reduceMotion && (
        <div key={celebration} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {Array.from({ length: 32 }, (_, i) => (
            <motion.span
              key={i}
              className="absolute -top-4 h-3 w-1.5 rounded-sm"
              style={{ left: `${(i * 37) % 100}%`, backgroundColor: ['#4a7c65', '#c4795a', '#e4bd71', '#8ab5a0'][i % 4] }}
              initial={{ opacity: 1, y: '0vh', rotate: i * 29 }}
              animate={{ opacity: [1, 1, 0], y: '94vh', x: [0, (i % 7 - 3) * 14, (i % 5 - 2) * 22], rotate: i * 29 + 230 }}
              transition={{ duration: 1.4 + (i % 4) * 0.15, delay: (i % 6) * 0.06, ease: 'easeIn' }}
            />
          ))}
        </div>
      )}
      {/* HEADER */}
      <nav className="bg-deep px-6 md:px-[5%] flex items-center h-16 sticky top-0 z-50 shadow-md">
        <Link href="/" className="flex items-center gap-2 text-cream hover:text-light transition-colors">
          <ChevronRight size={20} />
          <span className="text-[14px] font-semibold">رجوع للرئيسية</span>
        </Link>
        <div className="mx-auto font-playfair text-[20px] tracking-[4px] text-cream pr-8">
          Sukoon
        </div>
      </nav>

      <div className="pt-10 px-6 md:px-[5%] max-w-[1000px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-10 items-start">
        
        {/* FORM SECTION */}
        <div className="order-2 min-w-0 rounded-2xl border border-sand bg-white p-6 shadow-sm md:p-8 lg:order-1">
          <h1 className="font-playfair text-[28px] text-deep mb-2">إتمام الطلب</h1>
          <p className="text-[13px] text-muted mb-8">أدخل بياناتك وسيتم التواصل معك لتأكيد الشحن</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <fieldset disabled={loading}>
              <legend className="mb-3 font-semibold text-deep">اختر المنتج</legend>
              <div aria-busy={catalogState === 'loading'} className="relative grid grid-cols-2 gap-3">
                {!selected && [1, 2].map(slot => (
                  <div key={slot} aria-hidden="true" className={`overflow-hidden rounded-xl border-2 border-sand ${catalogState === 'loading' ? 'motion-safe:animate-pulse' : 'opacity-40'}`}>
                    <div className="aspect-[8/5] bg-sand/60" />
                    <div className="space-y-2 p-2">
                      <div className="h-4 w-3/4 rounded bg-sand/70" />
                      <div className="h-4 w-1/3 rounded bg-sand/70" />
                    </div>
                  </div>
                ))}
                {products.map(product => (
                  <label key={product._id} className="relative min-w-0 cursor-pointer">
                    <input type="radio" name="productId" value={product._id} required
                      aria-label={[checkoutName(product), product.size].filter(Boolean).join('، ')}
                      checked={selected?._id === product._id} onChange={() => setProductId(product._id)}
                      className="peer sr-only" />
                    <span className="relative flex h-full flex-col overflow-hidden rounded-xl border-2 border-sand transition-shadow peer-checked:border-deep peer-checked:bg-deep/5 peer-checked:ring-2 peer-checked:ring-deep peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-deep">
                      <span className="relative block aspect-[8/5] bg-sand/60">
                        {product.image && <ProductPhoto key={product.image} src={product.image} optionNumber={product.optionNumber} />}
                      </span>
                      <span className="block p-2 text-sm leading-5">
                        <span className="block truncate">{checkoutName(product)}</span>
                        {product.size && <bdi className="block text-xs text-muted" dir="ltr">{product.size}</bdi>}
                        <span className="block">{product.price} ج</span>
                      </span>
                    </span>
                    {selected?._id === product._id && (
                      <CheckCircle2 aria-hidden="true" size={26} className="pointer-events-none absolute -top-2 -left-2 rounded-full bg-deep p-1 text-white shadow-sm" />
                    )}
                  </label>
                ))}
                {!selected && catalogState !== 'loading' && (
                  <div className="absolute inset-0 grid place-items-center rounded-xl bg-white/90 px-3 text-center text-sm">
                    {catalogState === 'error'
                      ? <button type="button" className="text-deep underline" onClick={() => { setCatalogState('loading'); setAttempt(n => n + 1); }}>تعذّر تحميل المنتجات. أعد المحاولة</button>
                      : <p role="status">لا توجد منتجات متاحة حاليًا</p>}
                  </div>
                )}
              </div>
              {catalogState === 'loading' && <p role="status" className="sr-only">جارٍ تحميل المنتجات…</p>}
            </fieldset>
            <fieldset disabled={!selected || loading} className="space-y-5 disabled:opacity-60">
            <div>
              <label className="block text-[13px] text-muted mb-2 font-semibold">الاسم بالكامل</label>
              <input 
                type="text" 
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                required
                className="w-full bg-[#F7F1E4]/50 border border-sand rounded-lg px-4 py-3 text-[14px] text-dark outline-none focus:border-terra transition-colors"
                placeholder="مثال: أحمد محمد"
              />
            </div>

            <div>
              <label className="block text-[13px] text-muted mb-2 font-semibold">رقم الموبايل</label>
              <input 
                type="tel" 
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                required
                className="w-full bg-[#F7F1E4]/50 border border-sand rounded-lg px-4 py-3 text-[14px] text-dark outline-none focus:border-terra transition-colors text-left"
                placeholder="01xxxxxxxxx"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-[13px] text-muted mb-2 font-semibold">العنوان بالتفصيل (المحافظة، المنطقة، الشارع)</label>
              <textarea 
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                rows={3}
                className="w-full bg-[#F7F1E4]/50 border border-sand rounded-lg px-4 py-3 text-[14px] text-dark outline-none focus:border-terra transition-colors resize-none"
                placeholder="مثال: القاهرة، مدينة نصر، شارع عباس العقاد..."
              ></textarea>
            </div>

            <motion.p
              dir="rtl"
              initial={{ '--payment-progress': reduceMotion ? 1 : 0 }}
              whileInView={{ '--payment-progress': 1 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: reduceMotion ? 0 : 0.85, ease: 'easeInOut' }}
              className="flex items-center justify-between gap-2 text-[13px] font-semibold text-deep"
            >
              <span className="shrink-0">طريقة الدفع:</span>
              <span
                className="relative flex min-h-6 items-center"
                style={{ '--truck-offset': 'calc((100% - 24px) * var(--payment-progress))' }}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -translate-y-1/2 text-terra"
                  style={{ left: 'var(--truck-offset)' }}
                >
                  <Truck size={24} />
                </span>
                <span
                  className="pr-8 text-xs font-normal opacity-80"
                  style={{ clipPath: 'inset(0 calc(100% - var(--truck-offset)) 0 0)' }}
                >
                  الدفع عند الاستلام
                </span>
              </span>
            </motion.p>

            </fieldset>
            <button 
              type="submit" 
              disabled={!selected || loading}
              className="w-full bg-terra text-white rounded-xl py-4 font-semibold text-[16px] hover:bg-opacity-90 transition-opacity flex items-center justify-center gap-2 mt-8 disabled:opacity-70"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'تأكيد الطلب'}
            </button>
            <div className="text-center text-[11px] text-muted mt-4">
              بياناتك محمية ولن يتم مشاركتها مع أي طرف ثالث
            </div>
          </form>
        </div>

        {/* ORDER SUMMARY */}
        <div aria-busy={catalogState === 'loading'} className="order-1 min-w-0 rounded-2xl bg-deep p-5 text-cream shadow-lg md:p-8 lg:order-2">
          <h2 className="text-[16px] md:text-[18px] font-semibold mb-4 md:mb-6 flex items-center gap-2 border-b border-mid pb-3 md:pb-4">
            <CheckCircle2 size={18} className="text-terra" />
            ملخص الطلب
          </h2>

          <div className="mb-5 flex items-center justify-between gap-2 md:mb-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className={`relative aspect-[8/5] w-20 shrink-0 overflow-hidden rounded-xl border-2 border-mid bg-dark/30 md:w-24 ${catalogState === 'loading' ? 'motion-safe:animate-pulse' : ''}`}>
                {selected?.image && <ProductPhoto key={selected.image} src={selected.image} optionNumber={selected.optionNumber} />}
              </div>
              <div className="truncate text-[14px] font-semibold">
                <SummaryValue loading={catalogState === 'loading'}>{selected ? checkoutName(selected) : '—'}</SummaryValue>
                {selected?.size && <bdi dir="ltr" className="block text-xs text-light">{selected.size}</bdi>}
              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-dark/40 rounded-lg p-1">
              <button 
                type="button"
                disabled={!selected || loading}
                onClick={() => setFormData(p => ({...p, quantity: Math.max(1, p.quantity - 1)}))}
                className="w-7 h-7 rounded flex items-center justify-center bg-transparent hover:bg-mid transition-colors text-cream"
              >-</button>
              <span className="min-w-4 text-center text-[13px]">{selected ? formData.quantity : '—'}</span>
              <button 
                type="button"
                disabled={!selected || loading}
                onClick={() => setFormData(p => ({...p, quantity: p.quantity + 1}))}
                className="w-7 h-7 rounded flex items-center justify-center bg-transparent hover:bg-mid transition-colors text-cream"
              >+</button>
            </div>
          </div>

          <div className="space-y-2 md:space-y-3 text-[12px] md:text-[13px] mb-4 md:mb-6 border-b border-mid pb-4 md:pb-6">
            <div className="flex justify-between">
              <span className="text-light">السعر</span>
              <span><SummaryValue loading={catalogState === 'loading'}>{selected ? `${pricePerUnit * formData.quantity} ج` : '—'}</SummaryValue></span>
            </div>
            <div className="flex justify-between">
              <span className="text-light">مصاريف الشحن</span>
              <span><SummaryValue loading={catalogState === 'loading'}>{selected ? `${SHIPPING_COST} ج` : '—'}</SummaryValue></span>
            </div>
          </div>

          <div className="flex justify-between items-center mt-2 md:mt-0">
            <span className="text-[14px] md:text-[15px] font-semibold text-light">الإجمالي</span>
            <span className="text-[20px] font-bold text-white md:text-[24px]">
              <SummaryValue loading={catalogState === 'loading'}>{selected ? `${totalPrice} ج` : '—'}</SummaryValue>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
