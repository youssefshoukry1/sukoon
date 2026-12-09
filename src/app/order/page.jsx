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
const optionLabel = product => product.optionNumber
  ? `الخيار ${product.optionNumber.toLocaleString('ar-EG')}` : product.name;
const checkoutName = product => product.optionNumber ? 'كوشن Sukoon' : product.name;

export default function OrderPage() {
  const reduceMotion = useReducedMotion();
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [catalogState, setCatalogState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const selected = products.find(product => product._id === productId) ?? products[0];
  useEffect(() => {
    const controller = new AbortController();
    axios.get(`${API}/product`, { signal: controller.signal }).then(({ data }) => {
      setProducts(data.data.slice().sort((a, b) => (a.optionNumber ?? Infinity) - (b.optionNumber ?? Infinity)));
      setCatalogState('ready');
    }).catch(() => {
      if (!controller.signal.aborted) setCatalogState('error');
    });
    return () => controller.abort();
  }, [attempt]);
  const [loading, setLoading] = useState(false);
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
      try {
        await axios.post('https://api.emailjs.com/api/v1.0/email/send', {
          service_id: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
          template_id: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
          user_id: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
          template_params: {
            customerName: formData.customerName,
            phoneNumber: formData.phoneNumber,
            location: formData.location,
            productName: order.productName,
            productOption: optionLabel({ ...order, name: order.productName }),
            productId: order.productId,
            unitPrice: order.unitPrice,
            // The existing hosted template renders the quantity line.
            quantity: `${order.quantity} × ${optionLabel({ ...order, name: order.productName })}`,
            totalPrice: order.totalPrice,
          }
        });
      } catch (emailErr) {
        console.error("Failed to send EmailJS notification:", emailErr);
      }

      toast.success('تم تسجيل طلبك بنجاح! هنتواصل معاك قريب.');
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
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl border border-sand p-6 md:p-8 shadow-sm order-2 lg:order-1"
        >
          <h1 className="font-playfair text-[28px] text-deep mb-2">إتمام الطلب</h1>
          <p className="text-[13px] text-muted mb-8">أدخل بياناتك وسيتم التواصل معك لتأكيد الشحن</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <fieldset disabled={loading}>
              <legend className="mb-3 font-semibold text-deep">اختر المنتج</legend>
              <div className="grid grid-cols-2 gap-3">
                {products.map(product => (
                  <label key={product._id} className="relative cursor-pointer">
                    <input type="radio" name="productId" value={product._id} required
                      aria-label={product.optionNumber === 1 ? 'كوشن Sukoon المستطيل' : product.optionNumber === 2 ? 'كوشن Sukoon المنحني' : product.name}
                      checked={selected?._id === product._id} onChange={() => setProductId(product._id)}
                      className="peer sr-only" />
                    <span className="relative flex h-full flex-col overflow-hidden rounded-xl border-2 border-sand transition-shadow peer-checked:border-deep peer-checked:bg-deep/5 peer-checked:ring-2 peer-checked:ring-deep peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-deep">
                      {product.image && <img src={product.image} alt="" className="aspect-[8/5] w-full object-cover" />}
                      <span className="p-2 text-sm">{checkoutName(product)} · {product.price} ج</span>
                    </span>
                    {selected?._id === product._id && (
                      <CheckCircle2 aria-hidden="true" size={26} className="pointer-events-none absolute -top-2 -left-2 rounded-full bg-deep p-1 text-white shadow-sm" />
                    )}
                  </label>
                ))}
              </div>
              {catalogState === 'loading' && <p role="status">جارٍ تحميل المنتجات…</p>}
              {catalogState === 'error' && <button type="button" onClick={() => { setCatalogState('loading'); setAttempt(n => n + 1); }}>تعذّر تحميل المنتجات. أعد المحاولة</button>}
              {catalogState === 'ready' && !products.length && <p>لا توجد منتجات متاحة حاليًا</p>}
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
        </motion.div>

        {/* ORDER SUMMARY */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="order-1 rounded-2xl bg-deep p-5 text-cream shadow-lg md:p-8 lg:order-2"
        >
          <h2 className="text-[16px] md:text-[18px] font-semibold mb-4 md:mb-6 flex items-center gap-2 border-b border-mid pb-3 md:pb-4">
            <CheckCircle2 size={18} className="text-terra" />
            ملخص الطلب
          </h2>

          {selected ? <>
          <div className="flex justify-between items-center mb-5 md:mb-6">
            <div className="flex items-center gap-3">
              {/* Real product image from API */}
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border-2 border-mid flex-shrink-0 bg-dark/30">
               
                  {selected.image && <img src={selected.image} alt={checkoutName(selected)} className="w-full h-full object-cover" />}
                
              </div>
              <div>
                <div className="text-[14px] font-semibold">{checkoutName(selected)}</div>
                {/* Real price from API */}

              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-dark/40 rounded-lg p-1">
              <button 
                type="button"
                onClick={() => setFormData(p => ({...p, quantity: Math.max(1, p.quantity - 1)}))}
                className="w-7 h-7 rounded flex items-center justify-center bg-transparent hover:bg-mid transition-colors text-cream"
              >-</button>
              <span className="text-[13px] w-4 text-center">{formData.quantity}</span>
              <button 
                type="button"
                onClick={() => setFormData(p => ({...p, quantity: p.quantity + 1}))}
                className="w-7 h-7 rounded flex items-center justify-center bg-transparent hover:bg-mid transition-colors text-cream"
              >+</button>
            </div>
          </div>

          <div className="space-y-2 md:space-y-3 text-[12px] md:text-[13px] mb-4 md:mb-6 border-b border-mid pb-4 md:pb-6">
            <div className="flex justify-between">
              <span className="text-light">السعر</span>
              <span>{pricePerUnit * formData.quantity} ج</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light">مصاريف الشحن</span>
              <span>{SHIPPING_COST} ج</span>
            </div>
          </div>

          <div className="flex justify-between items-center mt-2 md:mt-0">
            <span className="text-[14px] md:text-[15px] font-semibold text-light">الإجمالي</span>
            <span className="text-[20px] md:text-[24px] font-bold text-white">{totalPrice} ج</span>
          </div>
          </> : <p className="text-sm text-light">اختر المنتج لعرض ملخص الطلب</p>}

        </motion.div>
      </div>
    </div>
  );
}
