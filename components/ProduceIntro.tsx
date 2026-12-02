"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const ProduceIntroScene = dynamic(() => import("@/components/three/ProduceIntroScene"), {
  ssr: false,
  loading: () => null,
});

const INTRO_DURATION = 7.2;
const REVEAL_DURATION = 0.42;
const READY_FALLBACK = 1600;
const HARD_DEADLINE = INTRO_DURATION * 1000 + 4000;

type IntroPhase = "loading" | "playing" | "revealing" | "done";

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!context) return false;
    (context as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function ProduceIntro() {
  const [phase, setPhase] = useState<IntroPhase>("loading");
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const phaseRef = useRef<IntroPhase>("loading");
  const doneRef = useRef(false);
  const completionTimer = useRef<number | null>(null);
  const revealTimer = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const setIntroPhase = useCallback((next: IntroPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const forceDone = useCallback(() => {
    if (phaseRef.current === "done") return;
    if (revealTimer.current !== null) {
      window.clearTimeout(revealTimer.current);
      revealTimer.current = null;
    }
    doneRef.current = true;
    setActive(false);
    setIntroPhase("done");
  }, [setIntroPhase]);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setActive(false);
    setIntroPhase("revealing");
    revealTimer.current = window.setTimeout(() => {
      revealTimer.current = null;
      setIntroPhase("done");
    }, REVEAL_DURATION * 1000);
  }, [setIntroPhase]);

  const handleReady = useCallback(() => {
    if (doneRef.current || phaseRef.current !== "loading") return;
    setActive(true);
    setIntroPhase("playing");
  }, [setIntroPhase]);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    setMobile(mobileQuery.matches);

    if (motionQuery.matches || !supportsWebGL()) {
      forceDone();
      return;
    }

    const onMotionChange = () => {
      if (motionQuery.matches) forceDone();
    };
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener("change", onMotionChange);
      return () => motionQuery.removeEventListener("change", onMotionChange);
    }
    motionQuery.addListener(onMotionChange);
    return () => motionQuery.removeListener(onMotionChange);
  }, [forceDone]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: "50px", threshold: 0.1 }
    );

    observerRef.current.observe(container);
    return () => observerRef.current?.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== "loading") return;
    const readyTimer = window.setTimeout(handleReady, READY_FALLBACK);
    return () => window.clearTimeout(readyTimer);
  }, [phase, handleReady]);

  useEffect(() => {
    if (!active || !isVisible) return;
    completionTimer.current = window.setTimeout(finish, INTRO_DURATION * 1000);
    return () => {
      if (completionTimer.current !== null) {
        window.clearTimeout(completionTimer.current);
        completionTimer.current = null;
      }
    };
  }, [active, isVisible, finish]);

  useEffect(() => {
    const deadlineTimer = window.setTimeout(forceDone, HARD_DEADLINE);
    return () => window.clearTimeout(deadlineTimer);
  }, [forceDone]);

  useEffect(
    () => () => {
      if (completionTimer.current !== null) window.clearTimeout(completionTimer.current);
      if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
    },
    [],
  );

  return (
    <>
      {phase !== "done" && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === "revealing" ? 0 : 1 }}
          transition={{ duration: phase === "revealing" ? REVEAL_DURATION : 0.45, ease: "easeInOut" }}
          className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
          style={{ background: "radial-gradient(circle at 50% 32%, #fffdf7 0%, #f2ede1 55%, #e4dccd 100%)" }}
          role="region"
          aria-label="Freshmart produce intro animation"
        >
          <div className="absolute inset-0 opacity-90">
            <SceneBoundary onError={forceDone}>
              <ProduceIntroScene mobile={mobile} active={active && isVisible} onReady={handleReady} onError={forceDone} />
            </SceneBoundary>
          </div>

          <div className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-lime-200/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-forest-300/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/70 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#e4dccd]/95 to-transparent" />

          <div className="pointer-events-none absolute inset-x-0 top-[9vh] px-5 text-center sm:top-[11vh]">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.12 }}
              className="text-[10px] font-black uppercase tracking-[0.42em] text-forest-500 sm:text-xs"
            >
              Fresh from nature
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 22, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
              className="mt-2 font-display text-[44px] font-black leading-none tracking-[-0.055em] text-forest-800 drop-shadow-[0_10px_30px_rgba(255,255,255,0.9)] sm:text-[72px]"
            >
              FRESHMART
            </motion.h1>
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.5 }}
              className="mx-auto mt-3 h-[3px] w-16 rounded-full bg-lime-400"
            />
          </div>

          {phase !== "revealing" && (
            <motion.button
              type="button"
              onClick={finish}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="pointer-events-auto absolute bottom-6 right-5 z-10 rounded-full border border-forest-800/10 bg-white/75 px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-forest-700 shadow-[0_12px_30px_-16px_rgba(12,41,24,0.85)] backdrop-blur-md transition hover:bg-white sm:bottom-8 sm:right-8"
            >
              Skip Intro
            </motion.button>
          )}

          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-forest-800/10">
            <motion.div
              key={active ? "running" : "waiting"}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: active ? 1 : 0 }}
              transition={{ duration: active ? INTRO_DURATION : 0, ease: "linear" }}
              className="h-full origin-left bg-lime-400"
            />
          </div>
        </motion.div>
      )}
    </>
  );
}