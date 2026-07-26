"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Heart, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";

interface SurpriseProps {
  onNext: () => void;
}

export default function Surprise({ onNext }: SurpriseProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenGift = (e: React.MouseEvent) => {
    if (isOpen) return;
    setIsOpen(true);

    // Confetti burst
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
      colors: ["#fda4af", "#f43f5e", "#fbbf24", "#a78bfa"],
    });

    // Spawn fireworks
    window.dispatchEvent(
      new CustomEvent("trigger-fireworks", {
        detail: { x: e.clientX, y: e.clientY },
      })
    );

    // Secondary delay confetti
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#fda4af", "#f472b6"],
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#a78bfa", "#f472b6"],
      });
    }, 400);
  };

  const handleReadLetter = () => {
    onNext();
  };

  return (
    <section className="relative py-24 px-4 overflow-hidden bg-gradient-to-b from-[#0a0516]/5 to-transparent">
      {/* Sparkles background */}
      <div className="absolute top-1/3 left-[15%] text-pink-500 pointer-events-none opacity-20 float-slow">
        <Heart className="w-12 h-12 fill-current" />
      </div>
      <div className="absolute bottom-1/3 right-[15%] text-purple-500 pointer-events-none opacity-20 float-medium">
        <Heart className="w-16 h-16 fill-current" />
      </div>

      <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-extrabold font-serif mb-4"
          >
            An Interactive <span className="text-gradient">Surprise</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-pink-900/60 dark:text-pink-200/60 text-sm md:text-base max-w-md mx-auto font-light"
          >
            "A small mystery box waiting for you. Click below to unwrap the magic."
          </motion.p>
        </div>

        {/* Gift Box Container */}
        <div className="relative h-96 flex items-center justify-center w-full max-w-sm">
          <AnimatePresence mode="wait">
            {!isOpen ? (
              /* Closed Box */
              <motion.div
                key="closed"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                whileHover={{ scale: 1.05 }}
                onClick={handleOpenGift}
                className="glass border-pink-400/40 bg-gradient-to-br from-pink-500/25 to-purple-600/25 p-12 rounded-3xl cursor-pointer flex flex-col items-center justify-center shadow-xl group border glow-primary h-64 w-64 select-none"
              >
                <div className="relative mb-6">
                  {/* Floating Gift Box Icon */}
                  <Gift className="w-20 h-20 text-pink-500 dark:text-pink-400 group-hover:rotate-6 transition-transform filter drop-shadow-[0_0_8px_rgba(244,114,182,0.6)]" />
                  <Sparkles className="absolute -top-3 -right-3 w-6 h-6 text-yellow-400 animate-spin" />
                </div>
                
                <span className="text-base font-bold text-pink-900 dark:text-pink-100 font-serif">
                  Tap to Open Gift 🎁
                </span>
                <span className="text-[10px] text-pink-600/70 dark:text-pink-300/70 uppercase tracking-widest mt-1.5 font-bold">
                  Surprise Inside
                </span>
              </motion.div>
            ) : (
              /* Opened Gift Popup */
              <motion.div
                key="opened"
                initial={{ scale: 0.8, opacity: 0, y: 30 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ type: "spring", damping: 15 }}
                className="glass border-pink-400/40 bg-gradient-to-br from-pink-50/80 to-purple-50/70 dark:from-[#150a25]/90 dark:to-[#0c0419]/90 p-8 rounded-3xl border shadow-2xl flex flex-col items-center justify-center w-full max-w-md relative overflow-hidden"
              >
                {/* Gold ring sparkles decoration */}
                <div className="absolute -right-8 -top-8 w-24 h-24 bg-yellow-500/10 rounded-full blur-xl" />

                <div className="w-16 h-16 rounded-full bg-pink-500/10 border border-pink-500/25 flex items-center justify-center text-pink-500 mb-6 animate-bounce">
                  <Heart className="w-8 h-8 fill-current" />
                </div>

                <h3 className="text-2xl font-bold font-serif text-pink-950 dark:text-pink-100 mb-3 text-center">
                  You Opened the Box! 🎉
                </h3>
                
                <p className="text-sm leading-relaxed text-pink-900/80 dark:text-pink-200/80 text-center mb-6">
                  "Behind this box is a small letter written just for you. Take a deep breath and open it below."
                </p>

                <button
                  onClick={handleReadLetter}
                  className="px-6 py-2.5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full text-xs font-semibold cursor-pointer tracking-wider shadow-md transition-all hover:scale-105"
                >
                  Read My Letter ✉️
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
