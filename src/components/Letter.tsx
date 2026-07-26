"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";

interface LetterProps {
  onNext: () => void;
}

export default function Letter({ onNext }: LetterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: number; x: number; size: number; delay: number; duration: number; emoji: string }[]>([]);

  useEffect(() => {
    const emojisList = ["❤️", "💖", "💕", "💝", "🌸", "🥰", "😍", "🧸", "✨", "💓", "💘"];
    setFloatingEmojis(
      Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 10 + 16, // 16px to 26px
        delay: Math.random() * 5,
        duration: Math.random() * 6 + 8, // 8s to 14s
        emoji: emojisList[i % emojisList.length],
      }))
    );
  }, []);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      // Trigger subtle spark when opened
      window.dispatchEvent(
        new CustomEvent("trigger-fireworks", {
          detail: { x: window.innerWidth / 2, y: window.innerHeight / 3 },
        })
      );
    }
  };

  return (
    <section id="letter-section" className="relative py-24 px-4 overflow-hidden bg-gradient-to-b from-[#0a0518] via-[#140628] to-[#080311] min-h-[600px] flex flex-col items-center justify-center">
      {/* Floating Emojis (Rising upwards) */}
      {floatingEmojis.map((item) => (
        <motion.div
          key={`emoji-${item.id}`}
          className="absolute pointer-events-none select-none z-0"
          style={{
            left: `${item.x}%`,
            bottom: `-${item.size}px`,
            fontSize: `${item.size}px`,
          }}
          animate={{
            y: ["0vh", "-110vh"],
            x: ["0px", `${Math.sin(item.id) * 35}px`, "0px"],
            rotate: [0, 360 * (item.id % 2 === 0 ? 1 : -1)],
            opacity: [0, 0.75, 0.75, 0],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {item.emoji}
        </motion.div>
      ))}

      <div className="max-w-4xl w-full text-center flex flex-col items-center relative z-10">
        <div className="text-center mb-16">
          {/* Beating heart emblem above title */}
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
            className="w-12 h-12 bg-pink-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-pink-400/20"
          >
            <Heart className="w-6 h-6 text-pink-500 fill-pink-500" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-extrabold font-serif mb-4"
          >
            A Message <span className="text-gradient">For You</span>
          </motion.h2>

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100px" }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="h-1 bg-gradient-to-r from-pink-500 to-purple-500 mx-auto rounded-full mt-4"
          />

          <p className="text-pink-400/80 text-sm md:text-base max-w-md mx-auto font-serif italic mt-5">
            "Click on the envelope below to read a heartfelt note of appreciation."
          </p>
        </div>

        {/* Envelope Animation Container */}
        <div className="w-full flex items-center justify-center h-[500px]">
          <div
            className={`letter-envelope ${isOpen ? "letter-envelope-open" : ""} shadow-[0_15px_40px_rgba(244,114,182,0.2)] hover:scale-[1.01] transition-transform`}
            onClick={handleToggle}
          >
            {/* Top Flap SVG */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute top-0 left-0 w-full h-1/2 origin-top transition-all duration-500 transform-gpu"
              style={{
                transform: isOpen ? "rotateX(180deg)" : "rotateX(0deg)",
                zIndex: isOpen ? 1 : 4,
                transformStyle: "preserve-3d",
              }}
            >
              <polygon points="0,0 100,0 50,100" fill={isOpen ? "#ec4899" : "#f472b6"} />
            </svg>

            {/* Letter Paper inside Envelope */}
            <div className="letter-envelope-paper bg-gradient-to-b from-[#fffbf5] to-[#fffdfa] border-2 border-pink-200/50 p-6 md:p-8 rounded-2xl font-serif select-text relative">
              {/* Corner Hearts */}
              <div className="absolute top-2 left-2 text-pink-300/60"><Heart className="w-3.5 h-3.5 fill-current" /></div>
              <div className="absolute top-2 right-2 text-pink-300/60"><Heart className="w-3.5 h-3.5 fill-current" /></div>
              <div className="absolute bottom-2 left-2 text-pink-300/60"><Heart className="w-3.5 h-3.5 fill-current" /></div>
              <div className="absolute bottom-2 right-2 text-pink-300/60"><Heart className="w-3.5 h-3.5 fill-current" /></div>

              <h3 className="text-xl md:text-2xl font-bold font-serif text-pink-700 mb-4 flex items-center gap-2 border-b border-pink-100 pb-3 justify-center">
                <span>Dearest Khushi,</span>
                <Heart className="w-5 h-5 fill-current text-pink-500 animate-pulse" />
              </h3>

              <div className="text-xs md:text-sm text-pink-950 leading-relaxed space-y-4 text-left font-sans font-medium">
                <p>
                  Today is a celebration of the day you came into this world. I wanted to take a moment to tell you how incredibly special you are in my eyes.
                </p>
                <p>
                  Watching your kindness, your lovely laughter, and the beautiful focus of your mind is truly inspiring. You possess a unique combination of sweetness, intelligence, and grace that captivates me completely.
                </p>
                <p>
                  Beyond everything else, it is the genuine warmth of your soul and the bright sparkle of your smile that make my world a better, happier place. You bring joy effortlessly wherever you go.
                </p>
                <p>
                  May this birthday bring you infinite joy, lovely surprises, and the fulfillment of every dream you carry in your heart. You deserve the absolute best that this world can offer.
                </p>
              </div>

              <div className="mt-8 text-right font-serif border-t border-pink-100 pt-4 flex flex-col items-end">
                <span className="text-sm font-bold text-pink-700">With all my love and admiration,</span>
                <span className="text-xs italic text-pink-500/80 mt-1 flex items-center gap-1">Always Yours ❤️</span>
              </div>
            </div>

            {/* Envelope Pocket Cover Front */}
            <div className="absolute inset-0 z-3 bg-gradient-to-tr from-[#ec4899] to-[#db2777] rounded-b-xl border-t border-white/10 shadow-inner flex items-center justify-center pointer-events-none">
              {!isOpen ? (
                <div className="flex flex-col items-center text-white/95">
                  {/* Wax Seal */}
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="w-16 h-16 rounded-full bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg border-2 border-pink-300/30 mb-3 cursor-pointer"
                  >
                    <Heart className="w-7 h-7 fill-white text-white" />
                  </motion.div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest bg-black/20 px-3 py-1.5 rounded-full border border-white/10">
                    Tap Seal to Open
                  </span>
                </div>
              ) : (
                <div className="absolute bottom-4 right-4 text-white/50 text-[10px] uppercase font-bold tracking-widest">
                  Opened 💖
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Thematic Continue Button - only visible once envelope is opened */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="flex justify-center mt-12 z-10"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onNext}
              className="group px-8 py-3.5 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full font-bold text-sm tracking-wider shadow-[0_0_20px_rgba(236,72,153,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] transition-all flex items-center gap-2.5 cursor-pointer border border-pink-300/20"
            >
              <span>Join the Grand Celebration!</span>
              <Heart className="w-4 h-4 fill-white text-white group-hover:scale-125 transition-transform animate-pulse" />
            </motion.button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
