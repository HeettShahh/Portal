import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from './ThemeProvider';

/**
 * Enhanced Cursor: Merges theme-aware ambient glows
 * with portal energy trails and rotating vortex rings.
 */
export default function Cursor() {
  const { theme } = useTheme();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  // Trail state
  // FIX: Explicitly typed the ID as a string because we are appending Math.random()
  const [trail, setTrail] = useState<Array<{ id: string; x: number; y: number }>>([]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX: x, clientY: y } = e;
      setMousePosition({ x, y });
      setIsVisible(true);

      // --- THE FIX IS HERE ---
      // We combine Date.now() with Math.random() to guarantee a unique ID
      // This prevents the "Encountered two children with the same key" crash
      const uniqueId = `${Date.now()}-${Math.random()}`;

      const newTrailPoint = { id: uniqueId, x, y };
      setTrail((prev) => [...prev.slice(-8), newTrailPoint]);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const isDarkMode = theme === 'dark';

  // --- Dynamic Theme Colors ---
  const mainGlowColor = isDarkMode
    ? 'rgba(139, 92, 246, 0.1)'
    : 'rgba(139, 92, 246, 0.15)';

  const secondaryGlowColor = isDarkMode
    ? 'rgba(96, 165, 250, 0.06)'
    : 'rgba(96, 165, 250, 0.1)';

  const innerGlowOpacity = isDarkMode ? 0.3 : 0.5;

  return (
    <>
      {/* 1. Portal Energy Trail */}
      <AnimatePresence>
        {trail.map((point, index) => (
          <motion.div
            key={point.id} // This is now safe and unique
            className="pointer-events-none fixed w-2 h-2 rounded-full z-50"
            initial={{
              x: point.x - 4,
              y: point.y - 4,
              opacity: 0.6,
              scale: 1,
            }}
            animate={{
              opacity: 0,
              scale: 0.5,
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.8,
              delay: index * 0.02,
            }}
            style={{
              background: `radial-gradient(circle, rgba(139, 92, 246, ${0.8 - index * 0.1}), transparent 70%)`,
              boxShadow: `0 0 ${10 - index}px rgba(139, 92, 246, ${0.6 - index * 0.08})`,
            }}
          />
        ))}
      </AnimatePresence>

      {/* 2. Main Large Glow */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-50"
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        style={{
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, ${mainGlowColor}, transparent 40%)`,
        }}
      />
      
      {/* 3. Secondary Blue Glow */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-50"
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{
          background: `radial-gradient(400px circle at ${mousePosition.x}px ${mousePosition.y}px, ${secondaryGlowColor}, transparent 40%)`,
        }}
      />

      {/* 4. Rotating Portal Ring */}
      <motion.div
        className="pointer-events-none fixed w-12 h-12 rounded-full z-50 border-2"
        animate={{
          x: mousePosition.x - 24,
          y: mousePosition.y - 24,
          opacity: isVisible ? 0.4 : 0,
          rotate: 360,
        }}
        transition={{
          x: { type: 'spring', damping: 30, stiffness: 200, mass: 0.5 },
          y: { type: 'spring', damping: 30, stiffness: 200, mass: 0.5 },
          rotate: { duration: 4, repeat: Infinity, ease: 'linear' },
        }}
        style={{
          borderColor: isDarkMode ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.4)',
          boxShadow: '0 0 10px rgba(139, 92, 246, 0.2)',
        }}
      />

      {/* 5. Inner Pulsing Energy Core */}
      <motion.div
        className="pointer-events-none fixed w-8 h-8 rounded-full z-50"
        animate={{
          x: mousePosition.x - 16,
          y: mousePosition.y - 16,
          opacity: isVisible ? innerGlowOpacity : 0,
          scale: [1, 1.3, 1],
        }}
        transition={{
          x: { type: 'spring', damping: 30, stiffness: 200, mass: 0.5 },
          y: { type: 'spring', damping: 30, stiffness: 200, mass: 0.5 },
          scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
        }}
        style={{
          background: `radial-gradient(circle, rgba(167, 139, 250, ${isDarkMode ? 0.4 : 0.6}), transparent 70%)`,
          filter: 'blur(6px)',
          boxShadow: `0 0 20px rgba(167, 139, 250, ${isDarkMode ? 0.3 : 0.5})`,
        }}
      />
    </>
  );
}