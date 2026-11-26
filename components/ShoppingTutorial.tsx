"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CircleHelp,
  Compass,
  Mouse,
  MousePointerClick,
  ShoppingCart,
  Smartphone,
  X,
  ZoomIn,
} from "lucide-react";

interface ShoppingTutorialProps {
  open: boolean;
  onDismiss: (remember: boolean) => void;
}

interface ControlRow {
  icon: ReactNode;
  title: string;
  detail: string;
}

const desktopControls: ControlRow[] = [
  {
    icon: <MousePointerClick size={20} />,
    title: "Click the floor → Go there",
    detail: "Click any walkable floor tile. Your trolley turns and rolls straight to that spot, then stops.",
  },
  {
    icon: <Mouse size={20} />,
    title: "Drag → Rotate camera",
    detail: "Drag anywhere on the store to look around. The camera settles back behind your trolley.",
  },
  {
    icon: <ZoomIn size={20} />,
    title: "Scroll → Zoom",
    detail: "Bring the camera closer or further back while keeping the trolley in view.",
  },
  {
    icon: <ShoppingCart size={20} />,
    title: "Click a product → Collect it",
    detail: "Point at any item on a shelf and click to drop it straight into your trolley.",
  },
  {
    icon: <Compass size={20} />,
    title: "Category buttons → Visit an aisle",
    detail: "Pick a category and we'll roll you smoothly to the right shelves.",
  },
];

const mobileControls: ControlRow[] = [
  {
    icon: <Smartphone size={20} />,
    title: "Tap the floor → Go there",
    detail: "Tap any walkable floor tile. Tap somewhere else to change destination while rolling.",
  },
  {
    icon: <Mouse size={20} />,
    title: "Swipe → Rotate camera",
    detail: "Swipe on the store with one finger to look around your trolley.",
  },
  {
    icon: <ZoomIn size={20} />,
    title: "Pinch → Zoom",
    detail: "Pinch with two fingers to move the camera closer or further away.",
  },
  {
    icon: <ShoppingCart size={20} />,
    title: "Tap a product → Collect it",
    detail: "Tap any item on a shelf to add it to your trolley.",
  },
  {
    icon: <Compass size={20} />,
    title: "Category buttons → Visit an aisle",
    detail: "Pick a category and we'll roll you smoothly to the right shelves.",
  },
];

export function ShoppingTutorial({ open, onDismiss }: ShoppingTutorialProps) {
  const [touchDevice, setTouchDevice] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const fine = window.matchMedia("(pointer: fine)").matches;
      setTouchDevice(coarse || (navigator.maxTouchPoints > 0 && !fine));
    };
    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onDismiss]);

  const rows = touchDevice ? mobileControls : desktopControls;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="absolute inset-0 z-[70] flex items-center justify-center bg-forest-900/65 px-3 py-5 backdrop-blur-md sm:px-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="freshmart-tutorial-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="glass relative max-h-full w-full max-w-[540px] overflow-y-auto rounded-[30px] border border-white/90 bg-[#FFFDF7]/95 shadow-[0_36px_90px_-30px_rgba(6,30,15,0.8)] sm:rounded-[34px]"
          >
            <button
              type="button"
              onClick={() => onDismiss(true)}
              aria-label="Close controls guide"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
            >
              <X size={17} />
            </button>

            <div className="relative overflow-hidden rounded-t-[30px] bg-gradient-to-br from-forest-800 via-forest-700 to-forest-500 px-6 pb-6 pt-7 text-white sm:rounded-t-[34px] sm:px-8 sm:pb-7 sm:pt-8">
              <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border border-lime-300/20" />
              <div className="pointer-events-none absolute -bottom-24 right-16 h-52 w-52 rounded-full bg-lime-300/10 blur-2xl" />
              <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-lime-300">
                <ShoppingCart size={13} /> Freshmart · Virtual Store
              </p>
              <h2
                id="freshmart-tutorial-title"
                className="mt-3 max-w-[380px] font-display text-[27px] font-black leading-[1.08] tracking-tight sm:text-[34px]"
              >
                WELCOME TO FRESHMART
              </h2>
              <p className="mt-3 max-w-[400px] text-[12px] leading-relaxed text-white/80 sm:text-[13px]">
                Explore the supermarket, collect products, and fill your trolley. Your camera
                follows right behind you, just like pushing a real trolley.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-lime-300 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-forest-800">
                {touchDevice ? <Smartphone size={13} /> : <Mouse size={13} />}
                {touchDevice ? "Touch controls ready" : "Mouse controls ready"}
              </span>
            </div>

            <div className="px-5 pb-6 pt-5 sm:px-8 sm:pb-7">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 rounded-full bg-lime-400" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.24em] text-forest-400">
                  Controls
                </h3>
                <span className="h-[2px] flex-1 rounded-full bg-forest-100" />
              </div>

              <div className="mt-4 space-y-2">
                {rows.map((row) => (
                  <div
                    key={row.title}
                    className="flex items-start gap-3 rounded-2xl border border-forest-100/80 bg-white/70 px-3 py-2.5"
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-600">
                      {row.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12px] font-black text-forest-800 sm:text-[13px]">
                        {row.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-forest-500 sm:text-[12px]">
                        {row.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onDismiss(true)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest px-5 py-3.5 text-[12px] font-black uppercase tracking-[0.18em] text-white shadow-[0_14px_30px_-14px_rgba(18,58,32,0.9)] transition hover:bg-forest-700 active:scale-[0.98]"
              >
                Start Shopping <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => onDismiss(true)}
                className="mt-3 w-full py-1 text-center text-[11px] font-bold text-forest-400 underline-offset-4 transition hover:text-forest-700 hover:underline"
              >
                Skip tutorial
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function TutorialHelpButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      aria-label="Open controls guide"
      title="Controls guide"
      className="glass pointer-events-auto absolute right-3 top-[84px] z-[45] flex h-10 w-10 items-center justify-center rounded-full text-forest-700 shadow-[0_12px_30px_-14px_rgba(12,41,24,0.8)] lg:right-6 lg:top-24"
    >
      <CircleHelp size={19} />
    </motion.button>
  );
}
