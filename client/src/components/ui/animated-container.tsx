import { motion, AnimatePresence } from "framer-motion";
import { ReactNode } from "react";

interface AnimatedContainerProps {
  children: ReactNode;
  isVisible?: boolean;
  animation?: "fadeIn" | "slideIn" | "scale" | "bounce" | "staggered";
  duration?: number;
  delay?: number;
  className?: string;
  onClick?: () => void;
}

export default function AnimatedContainer({
  children,
  isVisible = true,
  animation = "fadeIn",
  duration = 0.3,
  delay = 0,
  className = "",
  onClick
}: AnimatedContainerProps) {
  
  // Animation variants based on the selected animation type
  const getAnimationVariant = () => {
    switch (animation) {
      case "fadeIn":
        return {
          hidden: { opacity: 0 },
          visible: { opacity: 1 },
          exit: { opacity: 0 }
        };
      case "slideIn":
        return {
          hidden: { x: -20, opacity: 0 },
          visible: { x: 0, opacity: 1 },
          exit: { x: 20, opacity: 0 }
        };
      case "scale":
        return {
          hidden: { scale: 0.8, opacity: 0 },
          visible: { scale: 1, opacity: 1 },
          exit: { scale: 0.8, opacity: 0 }
        };
      case "bounce":
        return {
          hidden: { y: 20, opacity: 0 },
          visible: { y: 0, opacity: 1 },
          exit: { y: -20, opacity: 0 }
        };
      case "staggered":
        return {
          hidden: { opacity: 0, y: 10 },
          visible: { opacity: 1, y: 0 },
          exit: { opacity: 0 }
        };
      default:
        return {
          hidden: { opacity: 0 },
          visible: { opacity: 1 },
          exit: { opacity: 0 }
        };
    }
  };
  
  // Get proper transition based on animation type
  const getTransition = () => {
    switch (animation) {
      case "slideIn":
        return {
          type: "spring",
          stiffness: 300,
          damping: 24,
          duration,
          delay
        };
      case "scale":
        return {
          type: "spring",
          stiffness: 500,
          damping: 25,
          duration,
          delay
        };
      case "bounce":
        return {
          type: "spring",
          stiffness: 400,
          damping: 10,
          duration,
          delay
        };
      case "staggered":
        return {
          duration,
          delay,
          staggerChildren: 0.1
        };
      default:
        return {
          duration,
          delay
        };
    }
  };
  
  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div 
          className={className}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={getAnimationVariant()}
          transition={getTransition()}
          onClick={onClick}
          style={{ originX: 0.5, originY: 0.5 }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// For creating animated lists where each item animates individually
export function AnimatedListItem({
  children,
  animation = "fadeIn",
  className = "",
  onClick
}: Omit<AnimatedContainerProps, "isVisible" | "duration" | "delay">) {
  
  const getAnimationVariant = () => {
    switch (animation) {
      case "fadeIn":
        return {
          hidden: { opacity: 0 },
          visible: { opacity: 1 },
          exit: { opacity: 0 }
        };
      case "slideIn":
        return {
          hidden: { x: -20, opacity: 0 },
          visible: { x: 0, opacity: 1 },
          exit: { x: 20, opacity: 0 }
        };
      case "scale":
        return {
          hidden: { scale: 0.8, opacity: 0 },
          visible: { scale: 1, opacity: 1 },
          exit: { scale: 0.8, opacity: 0 }
        };
      case "bounce":
        return {
          hidden: { y: 20, opacity: 0 },
          visible: { y: 0, opacity: 1 },
          exit: { y: -20, opacity: 0 }
        };
      case "staggered":
        return {
          hidden: { opacity: 0, y: 10 },
          visible: { opacity: 1, y: 0 },
          exit: { opacity: 0 }
        };
      default:
        return {
          hidden: { opacity: 0 },
          visible: { opacity: 1 },
          exit: { opacity: 0 }
        };
    }
  };
  
  return (
    <motion.div
      className={className}
      variants={getAnimationVariant()}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}