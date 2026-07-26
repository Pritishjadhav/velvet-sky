"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";

interface LoadingScreenProps {
  onComplete: () => void;
}

const MESSAGES = [
  "Aligning the stars...",
  "Gathering smiles...",
  "Unfolding law journals...",
  "Placing gold accents...",
  "Sprinkling magical dust...",
  "Ready to celebrate Khushi ❤️"
];

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [messageIdx, setMessageIdx] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Increment progress bar
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setIsLoaded(true);
          return 100;
        }
        // Speed up near the end
        const step = prev < 70 ? Math.random() * 8 + 4 : Math.random() * 4 + 2;
        return Math.min(prev + step, 100);
      });
    }, 150);

    // Rotate messages
    const messageInterval = setInterval(() => {
      setMessageIdx((prev) => (prev < MESSAGES.length - 1 ? prev + 1 : prev));
    }, 1800);

    return () => {
      clearInterval(progressInterval);
      clearInterval(messageInterval);
    };
  }, []);

  const handleStart = () => {
    // Emit global event to start the music player
    window.dispatchEvent(new Event("start-birthday-music"));
    onComplete();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-[#0a0516] via-[#1c0c2d] to-[#04010a] text-pink-100 overflow-hidden"
      >
        {/* Particle circles in background */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-500 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "1.5s" }} />
        </div>

        <div className="relative z-10 flex flex-col items-center max-w-md w-full px-8 text-center">
          {/* Pulsing Heart Icon */}
          <motion.div
            animate={{
              scale: [1, 1.15, 1],
              rotate: [0, -3, 3, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="mb-8 cursor-pointer relative"
          >
            <Heart className="w-20 h-20 text-pink-500 fill-pink-500 filter drop-shadow-[0_0_20px_rgba(244,114,182,0.8)]" />
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white select-none">
              {Math.round(progress)}%
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold tracking-wider text-pink-200 mb-2 font-serif"
          >
            Happy Birthday Khushi
          </motion.h2>

          {/* Subtitle Message */}
          <div className="h-8 mb-8 flex items-center justify-center">
            <motion.p
              key={messageIdx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.3 }}
              className="text-pink-300/80 font-medium tracking-wide text-sm"
            >
              {MESSAGES[messageIdx]}
            </motion.p>
          </div>

          {/* Progress Bar Container */}
          <div className="w-full h-1.5 bg-purple-950/50 rounded-full overflow-hidden border border-purple-800/20 mb-8">
            <motion.div
              className="h-full bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 rounded-full shadow-[0_0_8px_#ec4899]"
              animate={{ width: `${progress}%` }}
              transition={{ ease: "easeOut" }}
            />
          </div>

          {/* Action Button once Loaded */}
          <div className="h-14 flex items-center justify-center">
            {isLoaded && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStart}
                className="px-8 py-3 bg-gradient-to-r from-pink-500 via-fuchsia-600 to-purple-600 text-white rounded-full font-semibold tracking-wide shadow-[0_0_20px_rgba(236,72,153,0.5)] cursor-pointer transition-shadow hover:shadow-[0_0_30px_rgba(236,72,153,0.8)]"
              >
                Open Birthday Garden ❤️
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
