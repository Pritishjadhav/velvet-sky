"use client";

import { useState, useEffect } from "react";
import { Moon, Sun, Heart, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import LoadingScreen from "@/components/LoadingScreen";
import MagicCanvas from "@/components/MagicCanvas";
import CustomCursor from "@/components/CustomCursor";
import Hero from "@/components/Hero";
import Wishes from "@/components/Wishes";
import WhySpecial from "@/components/WhySpecial";
import MemoryWall from "@/components/MemoryWall";
import ComplimentCarousel from "@/components/ComplimentCarousel";
import Surprise from "@/components/Surprise";
import Letter from "@/components/Letter";
import GrandCelebration from "@/components/GrandCelebration";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Set default dark theme on root HTML
    document.documentElement.classList.add("dark");
  }, []);

  const toggleTheme = () => {
    if (theme === "dark") {
      document.documentElement.classList.remove("dark");
      setTheme("light");
      themeLocalSet("light");
    } else {
      document.documentElement.classList.add("dark");
      setTheme("dark");
      themeLocalSet("dark");
    }
  };

  const themeLocalSet = (val: "dark" | "light") => {
    // optional helper
  };

  const handleNext = () => {
    window.dispatchEvent(new CustomEvent("trigger-heart-shower"));
    setStep((prev) => Math.min(prev + 1, 7));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    window.dispatchEvent(new CustomEvent("trigger-heart-shower"));
    setStep((prev) => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} />;
  }

  const renderStep = () => {
    switch (step) {
      case 0:
        return <Hero onNext={handleNext} />;
      case 1:
        return <Wishes onNext={handleNext} />;
      case 2:
        return <WhySpecial onNext={handleNext} />;
      case 3:
        return <MemoryWall onNext={handleNext} />;
      case 4:
        return <ComplimentCarousel onNext={handleNext} />;
      case 5:
        return <Surprise onNext={handleNext} />;
      case 6:
        return <Letter onNext={handleNext} />;
      case 7:
        return (
          <GrandCelebration
            onReset={() => {
              window.dispatchEvent(new CustomEvent("trigger-heart-shower"));
              setStep(0);
            }}
          />
        );
      default:
        return <Hero onNext={handleNext} />;
    }
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground transition-colors duration-500 flex flex-col overflow-x-hidden">
      {/* Background Interactive Particle Canvas */}
      <MagicCanvas />

      {/* Custom Sparkle Trail Cursor */}
      <CustomCursor />

      {/* Premium Header / Navigation */}
      <header className="fixed top-0 left-0 right-0 z-40 glass border-b border-pink-200/10 shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {step > 0 && (
              <button
                onClick={handleBack}
                className="p-1.5 rounded-full border border-pink-200/20 text-pink-600 dark:text-pink-400 hover:bg-pink-100/10 transition-colors cursor-pointer flex items-center justify-center"
                title="Go to previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-2 text-pink-600 dark:text-pink-400 font-bold tracking-wide select-none">
              <Heart className="w-5 h-5 fill-current animate-pulse text-pink-500" />
              <span className="font-serif text-lg">Khushi ❤️</span>
            </div>
          </div>

          {/* Elegant Progress Indicator Bar */}
          <div className="hidden sm:flex items-center gap-2 select-none">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all duration-500 ${
                  i === step
                    ? "bg-pink-500 scale-125 shadow-[0_0_8px_#ec4899]"
                    : i < step
                    ? "bg-pink-400/80"
                    : "bg-pink-200/20 dark:bg-pink-900/40"
                }`}
                title={`Step ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-full border border-pink-200/20 text-pink-600 dark:text-pink-400 hover:bg-pink-100/10 transition-colors cursor-pointer"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Single Page Content view with motion transitions */}
      <main className="flex-grow pt-24 pb-8 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, scale: 0.97, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -15 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="w-full flex-grow flex flex-col justify-center"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Premium Footer */}
      <footer className="glass border-t border-pink-200/10 py-6 text-center text-xs tracking-wider opacity-60">
        <div className="flex flex-col items-center gap-1.5">
          <p className="flex items-center gap-1.5 font-semibold">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 fill-pink-500 text-pink-500 animate-pulse" />
            <span>for Khushi</span>
          </p>
          <p className="text-[9px] uppercase font-bold tracking-widest text-pink-600 dark:text-pink-400">
            December 27 • All Dreams Shall Come True
          </p>
        </div>
      </footer>
    </div>
  );
}
