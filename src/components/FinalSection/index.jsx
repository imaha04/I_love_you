'use client';

import { useRef } from 'react';
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Response from '@/src/components/Response';
import ResponsiveImage from '@/src/components/ui/ResponsiveImage';

export default function FinalSection({ content }) {
  const sectionRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);

  return (
    <section
      id="reply"
      ref={sectionRef}
      className="grain relative isolate flex min-h-screen min-h-[100svh] items-center justify-center overflow-hidden bg-charcoal px-[var(--page-gutter)] py-24 text-center text-ivory"
    >
      <m.div className="absolute -inset-y-[6%] inset-x-0 -z-20" style={reduceMotion ? undefined : { y: imageY }}>
        <ResponsiveImage
          image={content.final.image}
          sizes="100vw"
          className="h-full w-full object-cover object-[50%_62%]"
        />
      </m.div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(14,14,12,.4),rgba(14,14,12,.68)_50%,rgba(14,14,12,.73))]" />

      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
        <p className="mb-7 text-[0.85rem] font-semibold tracking-[0.36em] text-champagne sm:mb-10">
          {content.dateSpaced}
        </p>
        <Response copy={content.response} acceptedTitle={content.final.title} />
        <div className="mt-8 h-px w-8 bg-champagne/60" aria-hidden="true" />
        <p className="editorial-serif mt-6 text-[clamp(1.8rem,5vw,3.2rem)] italic">
          {content.couple.name1} & {content.couple.name2}
        </p>
        <p className="editorial-serif mt-3 text-lg italic text-ivory/85 sm:text-2xl">
          {content.final.quote}
        </p>
        <span className="mt-6 text-2xl text-champagne" aria-hidden="true">
          ♡
        </span>
      </div>
    </section>
  );
}
