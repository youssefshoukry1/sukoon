'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, Truck, ThumbsUp, CheckCircle2 } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import Image from "next/image";
import StudyProblems from './StudyProblems';
import CushionFeatures from './CushionFeatures';

function HeroPhoto({ className, optionNumber, ...imageProps }) {
  const [status, setStatus] = useState('loading');

  return (
    <span data-cushion={optionNumber} className="relative block overflow-hidden bg-sand">
      {status === 'loading' && (
        <span aria-hidden="true" className="absolute inset-0 bg-terra/30 motion-safe:animate-pulse" />
      )}
      <Image
        {...imageProps}
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
        className={`relative ${className} motion-safe:transition-[opacity,transform] motion-safe:duration-500 ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`}
      />
    </span>
  );
}

export default function Home() {
  const heroSwiper = useRef(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [productData, setProductData] = useState(null);
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [zoomedSubImage, setZoomedSubImage] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch('https://sukoon-api-w5fb.onrender.com/api/product');
        const data = await res.json();
        if (data.success && data.data && data.data.length > 0) {
          setProductData(data.data.find(product => product.optionNumber === 1));
        }
      } catch (error) {
        console.error("Failed to fetch product:", error);
      }
    };
    fetchProduct();
  }, []);

  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const Main_Image_Link = "/new_product/sukoon-bag-orange.webp";

  const heroImages = [Main_Image_Link, "/new_product/newproduct2-orange.webp"];

  const Sub_Images_Links = [
    'https://res.cloudinary.com/dgksfb9g4/image/upload/f_auto,q_auto/v1782316916/Artboard_3_ip10hj.png',
    "https://res.cloudinary.com/dgksfb9g4/image/upload/f_auto,q_auto/Artboard_1_jq0wjt.png",
    "https://res.cloudinary.com/dgksfb9g4/image/upload/f_auto,q_auto/v1782316907/Artboard_2_vtw2sp.png",
    "https://res.cloudinary.com/dgksfb9g4/image/upload/f_auto,q_auto/v1782316907/Artboard_4_li9ewb.png"
  ]
  return (  
    <div
      className="overflow-x-hidden"
      onClick={() => {
        if (isImageZoomed) setIsImageZoomed(false);
      }}
    >
      {/* NAV */}
      <nav className="bg-deep px-6 md:px-[5%] flex justify-between items-center h-16 sticky top-0 z-50 shadow-md">
        <Link href="/" className="font-playfair text-[22px] tracking-[5px] text-cream">
          Sukoon
        </Link>
        <span className="text-[12px] text-light tracking-[1px] hidden md:inline">
          راحة لتركيز يدوم
        </span>
        <Link
          href="/order"
          className="bg-terra text-white rounded-md px-4 py-2 font-cairo text-[13px] font-semibold transition-opacity hover:opacity-90"
        >
          اطلب دلوقتي
        </Link>
      </nav>

      {/* HERO */}
      <section className="bg-cream">
        <div className="py-10 md:py-16 px-6 md:px-[5%] grid grid-cols-1 md:grid-cols-2 gap-10 items-center max-w-[1100px] mx-auto text-center md:text-right">
          <motion.div
            className="order-2 md:order-1"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div variants={fadeUp} className="text-[11px] tracking-[3px] uppercase text-terra font-bold mb-3">
              كوشن طبي محمول
            </motion.div>
            <motion.h1 variants={fadeUp} className="font-playfair text-[24px] md:text-[42px] text-deep leading-[1.3] md:leading-[1.2] mb-4">
              اقعد <span className="text-terra">براحة</span>،<br />وذاكر بثقة
            </motion.h1>
            <motion.p variants={fadeUp} className="text-[14px] md:text-[17px] text-muted mb-6 leading-[1.7]">
              مصنوع خصيصاً لطلاب الثانوية العامة —<br />
              لاتكس طبيعي + كتان فاخر + سهل الحمل
            </motion.p>
            <motion.div variants={fadeUp} className="mb-3 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 rounded-xl border border-sand px-3 py-2 md:justify-start">
              <span className="basis-full text-sm font-semibold text-deep"><bdi>Sukoon</bdi></span>
              <span className="text-[18px] text-[#bbb] line-through">397 ج</span>
              <span className="text-[24px] md:text-[36px] font-semibold text-deep">{productData?.price ? productData.price : 297} ج</span>
              <span className="bg-terra-light text-terra text-[12px] font-semibold px-3 py-1 rounded-full">وفر {productData?.price ? 397 - productData.price : 100} ج</span>
            </motion.div>
            <motion.div variants={fadeUp} className="mb-8 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 rounded-xl border border-sand px-3 py-2 md:justify-start">
              <span className="basis-full text-sm font-semibold text-deep"><bdi>Sukoon Max</bdi></span>
              <span className="text-[18px] text-[#bbb] line-through">1400 ج</span>
              <span className="text-[24px] md:text-[36px] font-semibold text-deep">750 ج</span>
              <span className="bg-terra-light text-terra text-[12px] font-semibold px-3 py-1 rounded-full">وفر 650 ج</span>
            </motion.div>
            <motion.div variants={fadeUp} className="flex justify-center md:justify-start gap-3 flex-wrap">
              <Link href="/order" className="bg-deep text-cream rounded-lg px-8 py-3 font-semibold transition-transform hover:-translate-y-1 shadow-sm">
                اطلب دلوقتي
              </Link>
              <a href="#features" className="bg-transparent text-deep border-[1.5px] border-deep rounded-lg px-6 py-3 font-medium transition-colors hover:bg-deep hover:text-cream">
                اعرف أكتر
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            className="flex flex-col justify-center items-center relative order-1 md:order-2"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="relative w-[220px] h-[220px] sm:w-[260px] sm:h-[260px] md:w-[320px] md:h-[320px] bg-sand rounded-full flex items-center justify-center mb-6 md:mb-8 transition-all">
              <div className={`relative w-[170px] sm:w-[200px] md:w-[240px] ${isImageZoomed ? "z-30" : "z-10"}`}>
                <Swiper
                  modules={[Autoplay]}
                  autoplay={{ delay: 2500, disableOnInteraction: false }}
                  loop
                  onSwiper={(swiper) => { heroSwiper.current = swiper; }}
                  onSlideChange={(swiper) => {
                    setHeroIndex(swiper.realIndex);
                    setIsImageZoomed(false);
                  }}
                  className={`rounded-[24px] sm:rounded-[30px] md:rounded-[40px] shadow-lg transition-transform duration-500 ${isImageZoomed ? "scale-150" : ""}`}
                >
                  {heroImages.map((src, index) => (
                    <SwiperSlide key={src}>
                      <button
                        type="button"
                        tabIndex={heroIndex === index ? 0 : -1}
                        aria-pressed={isImageZoomed && heroIndex === index}
                        aria-label={`تكبير صورة المنتج ${index + 1}`}
                        className="block w-full cursor-zoom-in"
                        onClick={(event) => {
                          event.stopPropagation();
                          if (heroSwiper.current?.allowClick) setIsImageZoomed(value => !value);
                        }}
                      >
                        <HeroPhoto src={src} optionNumber={index + 1} alt={index === 0 ? "Sukoon في الحقيبة" : "Sukoon Max من الأمام"}
                          width={240} height={150} quality={100} priority={index === 0}
                          className="w-full h-[100px] sm:h-[120px] md:h-[150px] object-cover" />
                      </button>
                    </SwiperSlide>
                  ))}
                </Swiper>
                <div role="group" aria-label="صور المنتج" className="absolute top-full left-1/2 -translate-x-1/2 flex">
                  {heroImages.map((src, index) => (
                    <button key={src} type="button" aria-label={`عرض الصورة ${index + 1}`}
                      aria-current={heroIndex === index ? "true" : undefined}
                      onClick={() => heroSwiper.current?.slideToLoop(index)}
                      className="flex h-6 min-w-6 items-center justify-center cursor-pointer">
                      <span className={`h-2 rounded-full bg-mid transition-all ${heroIndex === index ? "w-6" : "w-2 opacity-40"}`} />
                    </button>
                  ))}
                </div>
              </div>

              
                <motion.div
                  className="absolute top-4 sm:top-8 md:top-10 left-0 sm:left-2 md:left-5 bg-deep text-cream text-[10px] md:text-[11px] font-semibold px-3 py-1.5 rounded-full whitespace-nowrap shadow-md z-20"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                >
                  {heroIndex === 1 ? 'Sukoon Max' : 'Sukoon'}
                </motion.div>
              

              
                <motion.div
                  className="absolute bottom-4 sm:bottom-8 md:bottom-10 right-0 sm:right-2 md:right-5 bg-deep text-cream text-[10px] md:text-[11px] font-semibold px-3 py-1.5 rounded-full whitespace-nowrap shadow-md z-20"
                  animate={{ y: [0, 8, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                >
                  { "معمول علشانك"}
                </motion.div>
            </div>

            {/* Sub Images Swiper */}
            
              <div className="w-full max-w-[280px] sm:max-w-[300px] md:max-w-[340px] mt-2 md:mt-4 z-20 px-2">
                <Swiper
                  modules={[Autoplay]}
                  spaceBetween={12}
                  slidesPerView={2}
                  autoplay={{ delay: 2500, disableOnInteraction: false }}
                  className="w-full"
                >{ 
                  Sub_Images_Links.map((img_v, index) => (
                    <SwiperSlide key={index}>
                      <div
                        className="group overflow-hidden rounded-2xl shadow-md border-2 border-cream/80 relative cursor-pointer"
                        onClick={(e) => { e.stopPropagation(); setZoomedSubImage(img_v); }}
                      >
                        <HeroPhoto
                          src={img_v}
                          alt={`sub-image`}
                          width={280}
                          height={140}
                          quality={100}
                          className="w-full h-[100px] sm:h-[120px] md:h-[140px] object-cover motion-safe:group-hover:scale-110"
                        />
                      </div>
                    </SwiperSlide>
                  ))
                }

                </Swiper>
              </div>
          </motion.div>
        </div>
      </section>

      <section dir="rtl" aria-labelledby="max-title" className="mx-auto max-w-[1100px] px-6 py-8 md:px-[5%]">
        <div className="grid items-center gap-x-10 gap-y-6 rounded-3xl bg-deep p-6 text-cream sm:p-9 md:grid-cols-2">
          <div>
            <h2 id="max-title" className="text-2xl md:text-3xl">سكون ماكس، مساحة أوسع</h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/85">بمقاس <bdi>٤٣ × ٣٤</bdi> سم، سكون ماكس يستحمل عدد ساعات أكبر من القعدة.</p>
          </div>
          <figure className="mx-auto w-full max-w-[320px] md:col-start-2 md:row-span-2 md:row-start-1">
            <div className="relative mr-7">
              <div className="mb-2 border-b border-light/60 pb-1 text-center text-xs">٤٣ سم</div>
              <div className="absolute -right-7 top-1/2 text-xs [writing-mode:vertical-rl]">٣٤ سم</div>
              <div className="relative aspect-[43/34]">
                <div aria-hidden="true" className="absolute inset-0 bg-[url('/new_product/newproduct2-orange.webp')] bg-center bg-no-repeat"
                  style={{ backgroundSize: '152% 130%', clipPath: 'polygon(0 60%,3% 39%,10% 19%,16% 6%,23% 1%,30% 2%,36% 9%,44% 23%,49% 25%,54% 22%,63% 6%,69% 1%,76% 1%,84% 7%,91% 22%,97% 50%,100% 76%,98% 90%,92% 97%,75% 100%,19% 100%,7% 97%,2% 89%)' }} />
                <div className="absolute inset-0 grid place-items-center">
                  <motion.div initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.7 }}
                    variants={{ hidden: { opacity: 0, scaleX: 0.92 }, shown: { opacity: 1, scaleX: 1 } }}
                    transition={{ duration: 0.7 }}
                    className="h-[64.7059%] w-[74.4186%] rounded-[15%] border-2 border-dashed border-cream/90 motion-reduce:!transform-none motion-reduce:!opacity-100" />
                </div>
              </div>
            </div>
            <figcaption className="mt-3 flex items-center justify-center gap-2 text-xs">
              <span aria-hidden="true" className="w-6 border-t-2 border-dashed border-cream/90" />
              <bdi>Sukoon · 32 × 22 cm</bdi>
            </figcaption>
          </figure>
          <Link href="/order?product=max" className="justify-self-start rounded-lg bg-terra px-6 py-3 text-sm font-semibold text-white md:col-start-1">
            اطلب <bdi>Sukoon Max</bdi> بـ 750 ج
          </Link>
        </div>
      </section>

      {/* LIGHTBOX for Sub Images */}
      {zoomedSubImage && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-dark/80 backdrop-blur-sm"
          onClick={() => setZoomedSubImage(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[90vw] max-h-[85vh]"
          >
            <img
              src={zoomedSubImage}
              alt="zoomed"
              className="max-w-full max-h-[80vh] rounded-2xl shadow-2xl border-4 border-cream/20 object-contain"
            />
            <button
              onClick={() => setZoomedSubImage(null)}
              className="absolute -top-3 -right-3 w-8 h-8 bg-terra text-white rounded-full flex items-center justify-center text-lg font-bold shadow-lg hover:bg-deep transition-colors"
            >
              ×
            </button>
          </motion.div>
        </div>
      )}

      {/* TRUST STRIP */}
      <div className="bg-deep py-4 px-4 md:px-[5%] flex justify-center gap-4 md:gap-10 flex-wrap">
        {[
          { text: 'شحن لكل المحافظات', icon: Truck },
          { text: 'الدفع عند الاستلام', icon: ShieldCheck },
          { text: 'لاتكس طبيعي 100%', icon: CheckCircle2 },
          { text: 'ضمان رضا تام', icon: ThumbsUp },
        ].map((item, idx) => (
          <div key={idx} className="flex items-center gap-2 text-light text-[12px] md:text-[13px]">
            <div className="w-5 h-5 rounded-full bg-mid flex items-center justify-center shrink-0">
              <item.icon size={12} color="var(--color-cream)" />
            </div>
            {item.text}
          </div>
        ))}
      </div>

      <StudyProblems />

      {/* FEATURES */}
      <div id="features" className="pb-16 px-6 md:px-[5%] max-w-[1100px] mx-auto">
        <CushionFeatures />

        {/* SPECS */}
        <motion.div
          className="bg-white rounded-2xl border border-sand p-8 mt-10"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x-reverse md:divide-x divide-sand text-center">
            <div className="py-4 md:py-0 md:px-5">
              <div className="text-sm font-semibold text-deep">Sukoon · <bdi>32 × 22 cm</bdi></div>
              <div className="text-sm font-semibold text-deep">Sukoon Max · <bdi>43 × 34 cm</bdi></div>
            </div>
            <div className="py-4 md:py-0 md:px-5">
              <div className="text-[22px] font-semibold text-deep mb-1">اقل من 500 g</div>
              <div className="text-[12px] text-muted">خفيف جداً</div>
            </div>
            <div className="py-4 md:py-0 md:px-5">
              <div className="text-[22px] font-semibold text-deep mb-1">Latex</div>
              <div className="text-[12px] text-muted">المادة الداخلية</div>
            </div>
          </div>
        </motion.div>
      </div>

<footer className="bg-dark py-8 px-6 text-center relative overflow-hidden">
  {/* Glow Effect */}
  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-px bg-gradient-to-r from-transparent via-cream/30 to-transparent opacity-50" />

  <div className="max-w-7xl mx-auto flex flex-col items-center gap-4">
    {/* Branding */}
    <div>
      <div className="font-playfair text-[20px] tracking-[4px] text-cream mb-1">Sukoon</div>
      <div className="text-[12px] text-muted mb-2">راحة لتركيز يدوم</div>
    </div>

    {/* Youssef Shoukry First */}
    <p className="font-light text-xs text-muted tracking-wide flex items-center justify-center flex-wrap gap-1">
      <a
        href="https://youssef-portfolio-1.vercel.app"
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center gap-1.5 mr-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(245,245,220,0.1)]"
      >
        <span className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cream to-amber-200 group-hover:from-white group-hover:to-white transition-all">
          Youssef Shoukry
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-3 h-3 text-white/50 group-hover:text-white transition-colors"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
          />
        </svg>
      </a>{" "}
      Designed & Developed by
    </p>

    {/* Copyright */}
    <div className="text-[11px] text-[#3D5A4A]">
      © {new Date().getFullYear()} Sukoon. All rights reserved.
    </div>
  </div>
</footer>
    </div>
  );
}
