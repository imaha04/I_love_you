'use client';

import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';

export default function Response({ content }) {
  const [noCount, setNoCount] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const reduceMotion = useReducedMotion();
  const yesScale = reduceMotion ? 1 : 1 + noCount * 0.14;

  return (
    <section className="grain relative isolate flex min-h-[80svh] items-center justify-center overflow-hidden bg-paper px-[var(--page-gutter)] py-[clamp(7rem,14vw,12rem)] text-center">
      <div
        className="pointer-events-none absolute inset-[clamp(1rem,3vw,2.25rem)] border border-gold/25"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-24 w-px bg-gradient-to-b from-gold/0 to-gold/45"
        aria-hidden="true"
      />

      <AnimatePresence mode="wait">
        {accepted ? (
          <m.output
            key="accepted"
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto max-w-3xl"
            aria-live="polite"
          >
            <p className="text-[0.7rem] font-semibold tracking-[0.42em] text-gold">
              {content.response.acceptedLabel}
            </p>
            <h2 className="editorial-serif mt-8 text-balance text-[clamp(4rem,10vw,8.5rem)] font-normal italic leading-[0.84] tracking-[-0.055em]">
              {content.response.acceptedTitle}
            </h2>
            <p className="mx-auto mt-10 max-w-xl text-base leading-8 text-ink-muted sm:text-lg">
              {content.response.acceptedText}
            </p>
            <span className="mt-10 inline-block text-2xl text-gold" aria-hidden="true">
              ♡
            </span>
          </m.output>
        ) : (
          <m.div
            key="question"
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center"
          >
            <p className="text-[0.7rem] font-semibold tracking-[0.42em] text-gold">
              {content.response.label}
            </p>
            <h2 className="editorial-serif mt-8 max-w-4xl text-balance text-[clamp(3.6rem,9vw,8rem)] font-normal leading-[0.86] tracking-[-0.055em]">
              {content.response.title}
            </h2>
            <p className="mt-8 max-w-xl text-base leading-8 text-ink-muted sm:text-lg">
              {content.response.note}
            </p>

            <div className="mt-14 flex min-h-32 w-full flex-wrap items-center justify-center gap-5 sm:gap-8">
              <m.button
                type="button"
                onClick={() => setAccepted(true)}
                animate={{ scale: yesScale }}
                transition={{ type: 'spring', stiffness: 190, damping: 18 }}
                className="relative z-20 min-h-14 min-w-36 rounded-full border border-charcoal bg-charcoal px-10 py-4 text-sm font-semibold uppercase tracking-[0.3em] text-ivory shadow-[0_18px_50px_rgba(37,35,31,0.16)] transition-colors hover:bg-[#38352f] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                {content.response.yesLabel}
              </m.button>
              <button
                type="button"
                onClick={() => setNoCount((count) => count + 1)}
                className="relative z-10 min-h-14 min-w-36 rounded-full border border-charcoal/35 bg-transparent px-10 py-4 text-sm font-semibold uppercase tracking-[0.3em] text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal/5 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                {content.response.noLabel}
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}
