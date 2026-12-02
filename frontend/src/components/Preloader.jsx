import { motion } from "framer-motion";
import { useEffect } from "react";
import { FaBriefcase } from "react-icons/fa"; // Using the briefcase icon

export default function Preloader({ onComplete }) {
  useEffect(() => {
    // Keep the animation on screen for 2.8 seconds
    const timer = setTimeout(() => {
      onComplete();
    }, 2800); 
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f8fafc] overflow-hidden"
    >
      {/* Background Ambient Glow */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="absolute w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-3xl"
      />

      <div className="relative flex items-center gap-4 z-10">
        {/* Animated Icon Box */}
        <motion.div
          initial={{ scale: 0, rotate: -45, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
          className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-500/30"
        >
          <FaBriefcase className="text-white text-4xl" />
        </motion.div>

        {/* Animated Text */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
          className="text-3xl sm:text-4xl font-bold tracking-tight"
        >
          {/* Text Mask Reveal Effect */}
          <motion.span
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: 0.8, delay: 0.8, ease: "easeInOut" }}
            className="text-slate-900"
          >
            JobConnect{" "}
          </motion.span>
          
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.4 }}
            className="text-blue-600"
          >
            Nepal
          </motion.span>
        </motion.div>
      </div>

      {/* Animated Progress Bar */}
      <motion.div 
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: "200px", opacity: 1 }}
        transition={{ duration: 0.5, delay: 1.5 }}
        className="mt-8 h-1 bg-slate-200 rounded-full overflow-hidden"
      >
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.2, delay: 1.7, ease: "easeInOut" }}
          className="h-full bg-blue-600 rounded-full"
        />
      </motion.div>
    </motion.div>
  );
}