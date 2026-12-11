'use client';

import { useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'framer-motion';

const maxGrowthSteps = 6;

export default function Response({ copy, acceptedTitle }) {
  const [refusals, setRefusals] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [delivery, setDelivery] = useState({});
  const attempted = useRef(new Set());
  const sendQueue = useRef(Promise.resolve());
  const headingRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const accepted = answer === 'yes';
  const status = delivery[answer];
  const growth = Math.min(refusals, maxGrowthSteps);

  useEffect(() => {
    if (accepted) headingRef.current?.focus({ preventScroll: true });
  }, [accepted]);

  function send(choice) {
    if (attempted.current.has(choice)) return;
    attempted.current.add(choice);
    setDelivery((current) => ({ ...current, [choice]: 'sending' }));

    sendQueue.current = sendQueue.current.then(async () => {
      try {
        const response = await fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answer: choice }),
          signal: AbortSignal.timeout(8500),
        });
        if (!response.ok || (await response.json()).ok !== true) {
          throw new Error('RSVP delivery failed');
        }
        setDelivery((current) => ({ ...current, [choice]: 'sent' }));
      } catch {
        attempted.current.delete(choice);
        setDelivery((current) => ({ ...current, [choice]: 'error' }));
      }
    });
  }

  function decline() {
    setRefusals((count) => Math.min(count + 1, maxGrowthSteps));
    setAnswer('no');
    if (refusals === 0) send('no');
  }

  function accept() {
    setAnswer('yes');
    send('yes');
  }

  return (
    <div className="mx-auto flex w-full flex-col items-center">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="editorial-serif max-w-[17ch] text-balance text-[clamp(2.8rem,9vw,7.2rem)] font-normal italic leading-[0.93] tracking-[-0.05em]"
      >
        <m.span
          key={accepted ? 'accepted' : 'question'}
          initial={accepted && !reduceMotion ? { opacity: 0, y: 10 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="block"
        >
          {accepted ? acceptedTitle : copy.title}
        </m.span>
      </h2>

      {!accepted && (
        <>
          <div className="mt-8 flex w-full flex-wrap items-center justify-center gap-3 sm:mt-10 sm:gap-4">
            <button
              type="button"
              onClick={accept}
              style={{ width: `${6 + growth * 0.7}rem`, minHeight: `${3 + growth * 0.2}rem` }}
              className="max-w-full rounded-full border border-champagne bg-champagne px-4 text-sm font-semibold tracking-[0.12em] text-charcoal transition-[width,min-height,background-color] duration-300 hover:bg-paper focus-visible:outline-paper motion-reduce:transition-none"
            >
              {copy.yesLabel}
            </button>
            <button
              type="button"
              onClick={decline}
              className="min-h-12 w-24 max-w-full rounded-full border border-champagne/65 bg-charcoal/35 px-4 text-sm font-semibold tracking-[0.12em] text-ivory transition-colors hover:bg-charcoal focus-visible:outline-paper"
            >
              {copy.noLabel}
            </button>
          </div>
          {answer === null && <p className="mt-4 text-sm text-ivory/85">{copy.recipientNote}</p>}
        </>
      )}

      <output className="mt-4 text-sm text-ivory/85 empty:hidden" aria-live="polite">
        {status === 'sending' && copy.sendingText}
        {status === 'sent' && copy.sentText}
        {status === 'error' && copy.errorText}
      </output>
      {status === 'error' && (
        <button
          type="button"
          className="min-h-11 px-3 text-sm text-champagne underline decoration-champagne/60 underline-offset-4 focus-visible:outline-paper"
          onClick={() => send(answer)}
        >
          {copy.retryLabel}
        </button>
      )}
    </div>
  );
}
