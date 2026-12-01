"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { useSunroom } from "@/context/SunroomContext";

export function WelcomeWipeOverlay() {
  const { welcomeWipeName } = useSunroom();
  const reducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {welcomeWipeName !== null && (
        <motion.div
          key="welcome-wipe"
          role="status"
          aria-live="polite"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reducedMotion ? 0.15 : 0.35 } }}
          className="pointer-events-auto fixed inset-0 z-[2000] overflow-hidden"
        >
          {reducedMotion ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex h-full w-full flex-col items-center justify-center bg-[#F7F8F7] px-6 text-center"
            >
              <SunroomLogo size="lg" pulsing />
              <p className="font-display mt-5 text-2xl font-extrabold tracking-[-0.02em] text-[#172623]">
                Welcome to the neighborhood, {welcomeWipeName}
              </p>
            </motion.div>
          ) : (
            <>
              {/* Sunlit terracotta-amber leading sweep */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: ["-100%", "0%", "0%", "100%"] }}
                transition={{
                  duration: 1.5,
                  times: [0, 0.38, 0.68, 1],
                  ease: [0.65, 0, 0.35, 1],
                }}
                className="absolute inset-0 bg-[#D95D24]"
              />

              {/* Warm coastal mist secondary sweep */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: ["-100%", "0%", "0%", "100%"] }}
                transition={{
                  duration: 1.5,
                  times: [0, 0.44, 0.72, 1],
                  ease: [0.65, 0, 0.35, 1],
                }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-[#F7F8F7] px-6 text-center"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: [0, 1, 1, 0], scale: [0.92, 1, 1, 0.96] }}
                  transition={{
                    duration: 1.5,
                    times: [0.25, 0.48, 0.72, 0.9],
                  }}
                  className="flex flex-col items-center"
                >
                  <SunroomLogo size="lg" pulsing />
                  <p className="font-display mt-5 text-2xl font-extrabold tracking-[-0.02em] text-[#172623] sm:text-3xl">
                    Welcome to the neighborhood, {welcomeWipeName}
                  </p>
                </motion.div>
              </motion.div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
