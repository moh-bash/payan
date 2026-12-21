import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface EducationalRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Lightweight pedagogical reveal wrapper that automatically disables transform motion
 * when the learner prefers reduced motion.
 */
export const EducationalReveal: React.FC<EducationalRevealProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.24, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StepSequenceItemProps {
  stepKey: string | number;
  children: React.ReactNode;
  className?: string;
  index?: number;
}

/**
 * Animates a single pedagogical step (letter transformation, sentence slot, conjugation shift).
 */
export const StepSequenceItem: React.FC<StepSequenceItemProps> = ({
  stepKey,
  children,
  className = '',
  index = 0,
}) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      key={stepKey}
      layout={!reduceMotion}
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.22, delay: Math.min(index * 0.05, 0.3), ease: [0.16, 1, 0.3, 1] }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface LetterFormMorphProps {
  formKey: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Smooth cross-fade container for transitioning between Arabic letter forms, harakat, or meanings.
 */
export const LetterFormMorph: React.FC<LetterFormMorphProps> = ({
  formKey,
  children,
  className = '',
}) => {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={formKey}
        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.16 }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};
