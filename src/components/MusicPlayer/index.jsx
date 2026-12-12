'use client';

import { useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';

export default function MusicPlayer({ content }) {
  const { music } = content;
  const audioRef = useRef(null);
  const [status, setStatus] = useState('paused');
  const reduceMotion = useReducedMotion();
  const playing = status === 'playing';

  useEffect(() => {
    const audio = audioRef.current;
    let active = true;

    audio.play().then(() => {
      if (active && !audio.paused) setStatus('playing');
    }).catch((error) => {
      if (active && audio.paused && error.name !== 'AbortError') {
        setStatus(error.name === 'NotAllowedError' ? 'blocked' : 'unavailable');
      }
    });

    return () => { active = false; };
  }, [music.src]);

  const toggle = async () => {
    const audio = audioRef.current;

    if (!audio.paused) {
      audio.pause();
      setStatus('paused');
      return;
    }

    try {
      await audio.play();
    } catch (error) {
      if (audio.paused && error.name !== 'AbortError') {
        setStatus(error.name === 'NotAllowedError' ? 'blocked' : 'unavailable');
      }
    }
  };

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-50 sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:left-[max(1.5rem,env(safe-area-inset-left))]">
      <audio
        ref={audioRef}
        src={music.src}
        autoPlay
        preload="metadata"
        loop
        onPlaying={() => setStatus('playing')}
        onPause={() => setStatus((current) => current === 'playing' ? 'paused' : current)}
        onError={() => setStatus('unavailable')}
      >
        <track kind="captions" />
      </audio>
      <m.button
        type="button"
        onClick={toggle}
        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
        className="group flex min-h-12 items-center gap-3 rounded-full border border-white/20 bg-charcoal/90 p-1.5 pr-4 text-ivory shadow-[0_10px_35px_rgba(0,0,0,.2)] backdrop-blur-md"
        aria-label={playing ? music.pauseLabel : music.playLabel}
        title={status === 'unavailable' ? music.unavailableLabel : undefined}
      >
        <span className="grid h-9 w-9 place-items-center rounded-full bg-paper text-charcoal">
          {playing ? <Volume2 size={16} strokeWidth={1.5} /> : <VolumeX size={16} strokeWidth={1.5} />}
        </span>
        <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em]">
          {playing ? music.labelOn : status === 'blocked' ? music.playLabel : music.labelOff}
        </span>
      </m.button>
    </div>
  );
}
