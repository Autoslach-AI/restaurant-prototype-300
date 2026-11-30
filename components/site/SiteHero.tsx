'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import type { Business } from '@/lib/types';
import { getSiteHero, buildWhatsappUrl } from '@/lib/site-config';

interface SiteHeroProps {
  business: Business;
}

export default function SiteHero({ business }: SiteHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const hero = getSiteHero(business);
  const whatsappUrl = buildWhatsappUrl(
    business.whatsapp_number,
    hero.quote_message
  );

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.65],
    [1, 0]
  );
  const contentY = useTransform(
    scrollYProgress,
    [0, 0.65],
    [0, -48]
  );

  return (
    <div ref={containerRef} className="relative h-[120vh]">
      <section className="sticky top-0 h-[100svh] min-h-[560px] w-full overflow-hidden bg-black text-white">
        {/* Background */}
        {hero.video_url ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={hero.poster_url}
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source src={hero.video_url} />
          </video>
        ) : (
          <div className="absolute inset-0 bg-[#0B0A09]" />
        )}

        {/* Dark gradient overlay at bottom for readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"
        />

        {/* Content bottom-left (centered on mobile) */}
        <motion.div
          style={{
            opacity: shouldReduceMotion ? 1 : contentOpacity,
            y: shouldReduceMotion ? 0 : contentY,
          }}
          className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center p-6 text-center sm:items-start sm:p-12 sm:text-left md:p-16"
        >
          {hero.eyebrow ? (
            <p className="mb-2 text-xs font-semibold tracking-widest text-zinc-400 uppercase sm:text-sm">
              {hero.eyebrow}
            </p>
          ) : null}

          {hero.title ? (
            <h1 className="max-w-4xl text-3xl font-extrabold tracking-tight sm:text-5xl md:text-7xl">
              {hero.title}
            </h1>
          ) : null}

          {hero.subtitle ? (
            <p className="mt-3 max-w-2xl text-base text-zinc-300 sm:text-lg">
              {hero.subtitle}
            </p>
          ) : null}

          {/* Action buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:justify-start">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                {hero.primary_label}
              </a>
            ) : null}

            {hero.secondary_label ? (
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center justify-center px-3 text-sm font-medium text-zinc-300 underline underline-offset-4 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:text-base"
              >
                {hero.secondary_label}
              </Link>
            ) : null}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
