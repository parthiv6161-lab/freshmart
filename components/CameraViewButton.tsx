"use client";

import { motion } from "framer-motion";
import { Camera } from "lucide-react";
import { CAMERA_MODE_LABELS, type CameraMode } from "@/lib/storeNavigation";

interface CameraViewButtonProps {
  mode: CameraMode;
  onClick: () => void;
}

export function CameraViewButton({ mode, onClick }: CameraViewButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      aria-label={`Camera view: ${CAMERA_MODE_LABELS[mode]}. Switch view.`}
      title={`Camera: ${CAMERA_MODE_LABELS[mode]}`}
      className="glass pointer-events-auto absolute right-3 top-[132px] z-[45] flex h-10 w-10 items-center justify-center rounded-full text-forest-700 shadow-[0_12px_30px_-14px_rgba(12,41,24,0.8)] lg:right-6 lg:top-[132px]"
    >
      <Camera size={19} />
    </motion.button>
  );
}
