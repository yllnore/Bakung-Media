'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AtSign,
  Globe,
  X as XIcon,
  Play,
  Music2,
} from 'lucide-react';
import type { ComponentType } from 'react';
import {
  itemVariants,
  listVariants,
  panelVariants,
  socialVariants,
  utilityVariants,
} from './animationVariants';

export type MenuItem = {
  label: string;
  href: string;
};

export type SocialItem = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
};

type OverlayMenuProps = {
  isOpen: boolean;
  onClose: () => void;
  mainMenuItems: MenuItem[];
  categoryMenuItems: MenuItem[];
  companyMenuItems: MenuItem[];
  utilityItems: MenuItem[];
  socialItems: SocialItem[];
};

export const defaultSocialItems: SocialItem[] = [
  { label: 'Instagram', href: '#', icon: AtSign },
  { label: 'X / Twitter', href: '#', icon: XIcon },
  { label: 'Facebook', href: '#', icon: Globe },
  { label: 'YouTube', href: '#', icon: Play },
  { label: 'TikTok', href: '#', icon: Music2 },
];

export default function OverlayMenu({
  isOpen,
  onClose,
  mainMenuItems,
  categoryMenuItems,
  companyMenuItems,
  utilityItems,
  socialItems,
}: OverlayMenuProps) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="menu-panel"
          className="fixed left-0 right-0 z-[150] bg-[#f7f6f4] text-[var(--color-ink)] shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
          style={{ top: 'var(--header-offset, 148px)' }}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi utama"
        >
          <div className="max-h-[75vh] overflow-y-auto custom-scrollbar py-10 sm:py-12 lg:py-14">
            <div className="w-full pl-4 sm:pl-6 lg:pl-[280px] pr-6 sm:pr-8 lg:pr-12">
              
              {/* ─── MENU UTAMA ─── */}
              <motion.div variants={itemVariants} className="mb-8 sm:mb-10">
                <h3 className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.25em] text-[var(--color-ink-muted)] mb-4">
                  Menu Utama
                </h3>
                <nav aria-label="Menu utama portal berita">
                  <motion.ul className="space-y-[0.3rem]" variants={listVariants}>
                    {mainMenuItems.map((item) => (
                      <motion.li key={item.href} variants={itemVariants}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className="group flex items-center text-[1.45rem] sm:text-[1.6rem] lg:text-[1.75rem] font-display font-semibold leading-[1.15] tracking-[-0.012em] hover:text-[var(--color-accent)] transition-colors duration-200"
                        >
                          <span className="w-0 group-hover:w-4 transition-all duration-200 overflow-hidden">
                            <span className="text-[var(--color-accent)] mr-2">—</span>
                          </span>
                          {item.label}
                        </Link>
                      </motion.li>
                    ))}
                  </motion.ul>
                </nav>
              </motion.div>

              {/* ─── FOOTER AREA ─── */}

              {/* Separator 1 */}
              <motion.div
                variants={itemVariants}
                className="border-t border-[var(--color-rule)] mb-6 sm:mb-8"
              />

              {/* Utility Links - left aligned, vertical */}
              <motion.div variants={utilityVariants} className="mb-6 sm:mb-8">
                <ul className="flex flex-col gap-2">
                  {utilityItems.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className="text-[13px] sm:text-[14px] font-display text-[var(--color-ink-soft)] hover:text-[var(--color-accent)] transition-colors duration-200"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Separator 2 */}
              <motion.div
                variants={itemVariants}
                className="border-t border-[var(--color-rule)] mb-6 sm:mb-8"
              />

              {/* Social Icons - centered */}
              <motion.div variants={socialVariants} className="text-center">
                <div className="flex items-center justify-center gap-6 sm:gap-8">
                  {socialItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={onClose}
                        aria-label={item.label}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[var(--color-paper-dark)]/50 text-[var(--color-ink-soft)] hover:bg-[var(--color-accent)] hover:text-white transition-all duration-200"
                      >
                        <Icon className="h-[18px] w-[18px]" />
                      </Link>
                    );
                  })}
                </div>
              </motion.div>

            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
