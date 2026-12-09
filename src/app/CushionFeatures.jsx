'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useAnimationControls, useInView, useReducedMotion } from 'framer-motion';

const features = [
  {
    id: 'latex',
    label: 'اللاتكس الطبيعي',
    title: 'لاتكس طبيعي ١٠٠٪',
    description: 'الحشوة من لاتكس طبيعي بتوزّع ضغط جسمك بالتساوي وبتحافظ على شكلها لفترة طويلة.',
    animation: { scaleY: [1, 0.75, 1.05, 1], scaleX: [1, 1.06, 0.99, 1] },
  },
  {
    id: 'linen',
    label: 'غطاء الكتان',
    title: 'غطاء من الكتان الفاخر',
    description: 'غطاء ناعم ومضاد للتعرّق، تقدر تفكّه وتغسله بسهولة.',
    animation: { scale: [1, 2.35, 2.35, 1], y: ['0%', '18%', '18%', '0%'] },
  },
  {
    id: 'carry',
    label: 'سهولة الحمل',
    title: 'محمول وسهل الاستخدام',
    description: 'باليد المدمجة تقدر تاخده معاك السنتر أو تستخدمه في البيت على مكتبك.',
    animation: { y: ['0%', '-18%', '-18%', '0%'], rotate: [0, -11, -11, 0] },
  },
  {
    id: 'grip',
    label: 'قاعدة ثابتة',
    title: 'قاعدة غير قابلة للانزلاق',
    description: 'القاعدة بتساعد الكوشن يفضل ثابت على المقعد، سواء كان خشب أو بلاستيك.',
  },
];

export default function CushionFeatures() {
  const stage = useRef(null);
  const inView = useInView(stage, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const controls = useAnimationControls();
  const [active, setActive] = useState(features[0]);
  const [playCount, setPlayCount] = useState(0);
  const [photoReady, setPhotoReady] = useState(false);
  const [chairReady, setChairReady] = useState(false);
  const [cushionReady, setCushionReady] = useState(false);
  const gripReady = chairReady && cushionReady;
  const showChair = active.id === 'grip';
  const canPlay = inView && photoReady && !reduceMotion && !showChair;
  useEffect(() => {
    controls.set({ scale: 1, scaleX: 1, scaleY: 1, y: '0%', rotate: 0 });
    if (!canPlay) return;

    controls.start({
      ...active.animation,
      transition: { duration: 1.65, times: [0, 0.33, 0.65, 1], ease: 'easeInOut' },
    });
    return () => controls.stop();
  }, [active, canPlay, controls, playCount]);

  return (
    <>
      <h2 className="mb-6 text-center text-[28px] leading-[1.3] text-deep md:text-[30px] lg:text-right">
        Sukoon — صُمِّم عشانك إنت
      </h2>
      <div className="grid overflow-hidden rounded-3xl bg-deep text-cream lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div
          ref={stage}
          aria-hidden="true"
          className="relative isolate grid aspect-[5/4] place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_39%,#628471_0%,#365749_50%,#223b31_100%)] lg:order-2 lg:aspect-auto lg:min-h-[370px]"
          style={{ perspective: '650px' }}
        >
          <div className={`absolute right-1/2 h-[14%] translate-x-1/2 rounded-[100%] bg-dark/60 blur-lg ${showChair ? 'bottom-[4%] w-[45%]' : 'bottom-[16%] w-[69%]'}`} />
          {showChair && (
            <div className="absolute inset-x-6 inset-y-4 flex justify-center">
              <motion.div
                key={playCount}
                initial={{ scale: reduceMotion ? 1.8 : 1 }}
                animate={{ scale: gripReady || reduceMotion ? 1.8 : 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.65, ease: 'easeInOut' }}
                className="relative h-full aspect-[531/900] origin-[42%_53%] drop-shadow-xl"
              >
                <Image
                  src="/new_product/grip-empty-chair.webp" alt="" fill
                  sizes="(min-width: 1024px) 245px, 60vw"
                  onLoad={() => setChairReady(true)}
                />
                <motion.div
                  className="absolute inset-0"
                  animate={{ x: gripReady && !reduceMotion ? [0, -2.5, 2.5, 0] : 0 }}
                  transition={{ delay: 0.65, duration: 1.25, ease: 'easeInOut' }}
                >
                  <Image src="/new_product/grip-cushion.webp" alt="" fill sizes="(min-width: 1024px) 245px, 60vw" onLoad={() => setCushionReady(true)} />
                </motion.div>
                {gripReady && !reduceMotion && (
                  <>
                    {['left', 'right'].map(side => (
                      <motion.span
                        key={side}
                        dir="ltr"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 1, 1, 0], x: side === 'left' ? [-6, 0, 0, -6] : [6, 0, 0, 6] }}
                        transition={{ delay: side === 'left' ? 0.65 : 1.05, duration: 0.8 }}
                        className={`absolute top-[49%] text-lg leading-none text-cream drop-shadow ${side === 'left' ? 'right-[95%]' : 'left-[74%]'}`}
                      >
                        {side === 'left' ? '→' : '←'}
                      </motion.span>
                    ))}
                  </>
                )}
              </motion.div>
            </div>
          )}
          <motion.div
            initial={false}
            animate={controls}
            className={`relative -mt-2 w-[64%] max-w-[300px] origin-bottom drop-shadow-xl ${showChair ? 'invisible' : ''}`}
          >
            <Image
              src="/new_product/sukoon-feature-cutout.webp"
              alt=""
              width={850}
              height={619}
              sizes="(min-width: 1024px) 300px, 64vw"
              onLoad={() => setPhotoReady(true)}
              className="h-auto w-full"
            />
          </motion.div>
        </div>

        <div className="grid content-center gap-5 p-4 sm:p-6 lg:order-1 lg:p-8">
          <div id="cushion-feature-description" aria-live="polite" className="min-h-20 border-b border-light/30 pb-3 text-right">
            <h3 className="mb-1 font-cairo text-base font-semibold">{active.title}</h3>
            <p className="text-[13px] leading-relaxed text-cream/85">{active.description}</p>
          </div>
          <div role="group" aria-label="مميزات كوشن سكون" className="grid grid-cols-2 gap-2">
            {features.map(feature => (
              <button
                key={feature.id}
                type="button"
                aria-pressed={active.id === feature.id}
                aria-controls="cushion-feature-description"
                onClick={() => {
                  setActive(feature);
                  setPlayCount(count => count + 1);
                }}
                className="cursor-pointer rounded-lg border border-light/50 px-2 py-2.5 text-sm text-cream transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:font-semibold aria-pressed:text-deep"
              >
                {feature.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
