"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { motion } from "framer-motion";
import { ArrowRight, Move3D, Play, Sparkles } from "lucide-react";

function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [shouldPlay, setShouldPlay] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const mediaQueryRef = useRef<MediaQueryList | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    mediaQueryRef.current = mediaQuery;

    const handleChange = () => {
      setReducedMotion(mediaQuery.matches);
      if (mediaQuery.matches && videoRef.current) {
        videoRef.current.pause();
      }
    };

    mediaQuery.addEventListener?.("change", handleChange);
    return () => mediaQuery.removeEventListener?.("change", handleChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: "100px", threshold: 0.1 }
    );

    observerRef.current.observe(container);
    return () => observerRef.current?.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (reducedMotion) {
      video.pause();
      setShouldPlay(false);
      return;
    }

    if (isVisible && !shouldPlay) {
      setShouldPlay(true);
      video.play().catch(() => {});
    } else if (!isVisible && shouldPlay) {
      video.pause();
      setShouldPlay(false);
    }
  }, [isVisible, reducedMotion, shouldPlay]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden rounded-[48px]"
      aria-hidden="true"
    >
      <video
        ref={videoRef}
        src="/images/Freshmart_Storefront_Animation_Journey.webm"
        poster="/images/Freshmart_Storefront_Animation_Journey_poster.webp"
        className="h-full w-full object-cover object-center"
        autoPlay
        muted
        playsInline
        loop
        preload="metadata"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
      >
        <source
          src="/images/Freshmart_Storefront_Animation_Journey.webm"
          type="video/webm"
        />
        <source
          src="/images/Freshmart_Storefront_Animation_Journey.mp4"
          type="video/mp4"
        />
      </video>
      {reducedMotion && (
        <img
          src="/images/Freshmart_Storefront_Animation_Journey_poster.webp"
          alt="Freshmart storefront"
          className="h-full w-full object-cover object-center"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".hero-line", {
        yPercent: 110,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: "power4.out",
        delay: 0.15,
      });
      gsap.from(".hero-fade", {
        y: 22,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.6,
      });
      gsap.from(".hero-scene", {
        scale: 0.88,
        opacity: 0,
        rotate: -4,
        duration: 1.2,
        ease: "power3.out",
        delay: 0.35,
      });
    }, root);
    return () => context.revert();
  }, []);

  return (
    <div ref={root} className="relative overflow-hidden pb-16 pt-28 sm:pt-32">
      <div className="absolute inset-0 bg-cream-grid [background-size:44px_44px] opacity-60" />
      <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-lime-300/30 blur-[100px]" />
      <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-forest-200/50 blur-[110px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-[1.02fr_1fr] lg:gap-6 lg:px-8">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="hero-fade mb-6 inline-flex items-center gap-2 rounded-full border border-forest-100 bg-white/80 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-forest-600 shadow-sm"
          >
            <Sparkles size={13} className="text-lime-600" />
            A new way to grocery shop
          </motion.div>

          <h1 className="font-display text-[clamp(3rem,7.4vw,6rem)] font-black leading-[0.98] tracking-[-0.055em] text-forest-800">
            <span className="block overflow-hidden">
              <span className="hero-line block">Your market.</span>
            </span>
            <span className="block overflow-hidden">
              <span className="hero-line block text-forest-500">Your world.</span>
            </span>
          </h1>

          <p className="hero-fade mt-6 max-w-lg text-[15px] leading-relaxed text-forest-500 sm:text-base">
            Step inside a vibrant virtual supermarket. Push your trolley through
            real aisles, pick fresh products from the shelves and watch them fly
            straight into your cart.
          </p>

          <div className="hero-fade mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="group flex items-center gap-2.5 rounded-2xl border-2 border-forest-700 bg-forest px-5 py-3.5 text-sm font-black text-white shadow-[0_14px_30px_-12px_rgba(18,58,32,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:border-lime-300 hover:bg-forest-700 hover:shadow-[0_18px_34px_-12px_rgba(18,58,32,0.95)]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-lime-300 text-forest-900 shadow-sm transition-transform duration-200 group-hover:scale-110">
                <Play size={12} className="fill-forest-900 text-forest-900" />
              </span>
              Start shopping
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="#experience"
              className="flex items-center gap-2 rounded-2xl border border-forest-200 bg-white/70 px-6 py-4 text-sm font-bold text-forest-700 transition hover:border-forest-400 hover:bg-white"
            >
              <Move3D size={16} /> Explore store
            </Link>
          </div>

          <div className="hero-fade mt-10 flex flex-wrap gap-x-8 gap-y-4">
            {[
              { value: "11", label: "Interactive aisles" },
              { value: "50+", label: "3D products" },
              { value: "24/7", label: "Open whenever you are" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-2xl font-black text-forest-800">{stat.value}</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-forest-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-scene relative h-[360px] sm:h-[460px] lg:h-[600px]">
          <div className="absolute inset-0 rounded-[48px] bg-gradient-to-br from-[#F7EDD7] via-[#FFFDF7] to-[#E4F0CF] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]" />
          <HeroVideo />
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
            className="glass absolute bottom-6 left-4 flex items-center gap-3 rounded-2xl px-4 py-3 shadow-card sm:left-6"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-300/60 text-forest-700">
              <Move3D size={18} />
            </span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-forest-400">
                Storefront journey
              </p>
              <p className="text-xs font-bold text-forest-800">Walk. Pick. Shop.</p>
            </div>
          </motion.div>
          <div className="glass absolute right-4 top-6 rounded-2xl px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-forest-600 shadow-card sm:right-6">
            Welcome to Freshmart
          </div>
        </div>
      </div>
    </div>
  );
}