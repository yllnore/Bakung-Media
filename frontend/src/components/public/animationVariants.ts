import type { Variants } from 'framer-motion';

const easeOutSmooth = [0.22, 1, 0.36, 1] as const;
const easeInSmooth = [0.4, 0, 1, 1] as const;

export const panelVariants: Variants = {
  hidden: { opacity: 0, y: -8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: easeOutSmooth,
      when: 'beforeChildren',
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.2,
      ease: easeInSmooth,
      when: 'afterChildren',
    },
  },
};

export const listVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.08,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.02,
      staggerDirection: -1,
    },
  },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: easeOutSmooth,
    },
  },
  exit: {
    opacity: 0,
    y: 4,
    transition: {
      duration: 0.12,
      ease: easeInSmooth,
    },
  },
};

export const utilityVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.22,
      delay: 0.14,
      ease: easeOutSmooth,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.1,
      ease: easeInSmooth,
    },
  },
};

export const socialVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.22,
      delay: 0.2,
      ease: easeOutSmooth,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.1,
      ease: easeInSmooth,
    },
  },
};
