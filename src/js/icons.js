import {
  createElement,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Sparkles,
  Star,
  Heart,
  Flame,
  Mic,
  Gift,
  Mail,
  RotateCcw,
  Send,
  X,
  Crown,
  Scale,
  BookOpen,
  PartyPopper,
  Sun,
  Wand2,
  Coffee,
  Cake,
  Lock,
  LockOpen,
} from "lucide";

export const ICONS = {
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Sparkles,
  Star,
  Heart,
  Flame,
  Mic,
  Gift,
  Mail,
  RotateCcw,
  Send,
  X,
  Crown,
  Scale,
  BookOpen,
  PartyPopper,
  Sun,
  Wand2,
  Coffee,
  Cake,
  Lock,
  LockOpen,
};

/**
 * Renders a Lucide SVG icon as an HTML string for clean template interpolation.
 */
export function iconSvg(iconDef, size = 18, className = "") {
  const el = createElement(iconDef, {
    width: size,
    height: size,
    "stroke-width": 2,
    class: `lucide-icon ${className}`.trim(),
    "aria-hidden": "true",
  });
  return el.outerHTML;
}
