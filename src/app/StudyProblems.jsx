'use client';

import { motion, useReducedMotion } from 'framer-motion';

const sceneLoop = { duration: 0.9, repeat: Infinity, repeatType: 'reverse', repeatDelay: 0.65, ease: 'easeInOut' };

function BackPainScene() {
  return (
    <>
      <div className="absolute bottom-3 left-5 h-11 w-12 rounded-bl-md border-b-[5px] border-l-[5px] border-mid" />
      <div className="absolute bottom-0 left-6 h-4 w-9 border-x-[3px] border-mid" />
      <motion.div
        className="absolute bottom-4 left-8 h-14 w-12 origin-bottom-left"
        variants={{ hidden: { rotate: 0 }, visible: { rotate: [0, 11, 7], transition: sceneLoop }, still: { rotate: 7 } }}
      >
        <div className="absolute left-2 top-0 h-4 w-4 rounded-full bg-sand-dark" />
        <div className="absolute bottom-0 left-1 h-9 w-6 rounded-t-[12px] rounded-bl-lg bg-deep" />
        <div className="absolute bottom-0 left-4 h-3 w-7 rounded-tr-md bg-deep" />
        <div className="absolute -bottom-3 left-9 h-5 w-3 rounded-b-sm bg-deep" />
        <motion.div
          className="absolute bottom-1 -left-0.5 h-3 w-3 rounded-full border-2 border-terra bg-terra-light"
          variants={{
            hidden: { scale: 0, opacity: 0 },
            visible: { scale: [0, 0, 1.55, 1], opacity: [0, 0, 1, 1], transition: { ...sceneLoop, times: [0, 0.3, 0.7, 1] } },
            still: { scale: 1, opacity: 1 },
          }}
        />
      </motion.div>
    </>
  );
}

function FocusScene() {
  return (
    <>
      <div className="absolute inset-x-2 top-5 h-12 -rotate-6 rounded-md border border-sand-dark bg-white shadow-sm">
        <div className="absolute inset-y-0 left-1/2 border-l border-sand" />
        <div className="absolute inset-x-2 top-3 space-y-1.5">
          <div className="h-px bg-sand" />
          <div className="h-px bg-sand" />
          <motion.div
            className="h-[2px] w-6 origin-left rounded-full bg-terra"
            variants={{
              hidden: { scaleX: 0, opacity: 1 },
              visible: { scaleX: [0, 1, 1], opacity: [1, 1, 0.45], transition: { ...sceneLoop, times: [0, 0.55, 1] } },
              still: { scaleX: 1, opacity: 0.45 },
            }}
          />
        </div>
      </div>
      <motion.div
        className="absolute bottom-5 left-[30px] h-1.5 w-7 origin-left -rotate-45 rounded-r-sm bg-deep before:absolute before:-left-1 before:border-y-[3px] before:border-r-[5px] before:border-y-transparent before:border-r-sand-dark"
        variants={{
          hidden: { x: -19, y: 0 },
          visible: { x: [-19, 0, 1], y: [0, 0, -5], transition: { ...sceneLoop, times: [0, 0.55, 1] } },
          still: { x: 1, y: -5 },
        }}
      />
    </>
  );
}

function Chair({ className, seatClassName }) {
  return (
    <div className={`absolute bottom-1 h-10 w-7 ${className}`}>
      <div className={`absolute inset-x-1 top-0 h-5 rounded-t-md border-2 ${seatClassName}`} />
      <div className={`absolute inset-x-0 bottom-3 h-1.5 rounded-full border-2 ${seatClassName}`} />
      <div className={`absolute inset-x-1 bottom-0 h-3 border-x-2 ${seatClassName}`} />
    </div>
  );
}

function TravelScene() {
  return (
    <>
      <Chair className="right-1" seatClassName="border-mid" />
      <Chair className="left-1" seatClassName="border-sand-dark" />
      <div className="absolute inset-x-4 top-8 border-t border-dashed border-terra/60" />
      <motion.div
        className="absolute left-[7px] top-[21px] h-5 w-[22px] rounded-t-md rounded-b-sm bg-deep shadow-sm before:absolute before:-top-1 before:left-2 before:h-1.5 before:w-1.5 before:rounded-t-full before:border before:border-deep after:absolute after:inset-x-1 after:bottom-1 after:h-1 after:rounded-sm after:bg-light"
        variants={{
          hidden: { x: 62, y: 0 },
          visible: { x: [62, 31, 0], y: [0, -8, 0], transition: sceneLoop },
          still: { x: 0, y: 0 },
        }}
      />
    </>
  );
}

const problems = [
  { Scene: BackPainScene, title: 'تعب في الظهر', description: 'الجلوس الطويل من غير دعم بيسبب ألم مزمن يأثر على تركيزك' },
  { Scene: FocusScene, title: 'قلة التركيز', description: 'لما جسمك مش مرتاح، دماغك بتفضل تفكر في الألم مش في المذاكرة' },
  { Scene: TravelScene, title: 'السنتر والبيت', description: 'بتتنقل بين أماكن كتير وكل مكان فيه مقعد مختلف ومش مريح' },
];

export default function StudyProblems() {
  const reduceMotion = useReducedMotion();

  return (
    <section aria-labelledby="study-problems" className="mx-auto max-w-[1100px] px-6 py-16 md:px-[5%]">
      <h2 id="study-problems" className="mb-8 text-center text-[28px] leading-[1.3] text-deep md:mb-10 md:text-[30px]">
        4 – 8 ساعات يومياً على مقاعد مش مريحة
      </h2>
      <div className="grid gap-3 md:grid-cols-3 md:gap-5">
        {problems.map(({ Scene, title, description }) => (
          <motion.article
            key={title}
            initial={reduceMotion ? false : 'hidden'}
            animate={reduceMotion ? 'still' : 'hidden'}
            whileInView={reduceMotion ? undefined : 'visible'}
            viewport={{ amount: 0.45 }}
            className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-sand bg-white p-3 md:grid-cols-1 md:grid-rows-[auto_1fr] md:items-start md:gap-4 md:p-4"
          >
            <div aria-hidden="true" className="grid h-24 place-items-center rounded-xl bg-cream md:h-36">
              <div dir="ltr" className="relative h-[78px] w-[96px] md:scale-125">
                <Scene />
              </div>
            </div>
            <div className="min-w-0 text-right">
              <h3 className="mb-1 font-cairo text-base font-semibold text-deep">{title}</h3>
              <p className="text-[13px] leading-relaxed text-muted">{description}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
