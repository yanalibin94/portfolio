"use client";

import { motion } from "motion/react";

import { openContact } from "@/components/MsnContact";
import { site } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 flex h-[clamp(4.5rem,5.5vw,6.625rem)] w-full min-w-0 items-center justify-between bg-transparent px-page">
      <a
        href="#top"
        className="font-mono text-[16px] font-bold leading-[1.6] text-ink transition-opacity hover:opacity-60"
      >
        {site.name}
      </a>

      <motion.button
        type="button"
        onClick={openContact}
        className="flex h-[42px] min-w-[126px] items-center justify-center rounded-full border border-ink px-6 text-base font-medium text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
        whileHover={{ y: -1 }}
        whileTap={{ y: 0, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
      >
        Contact
      </motion.button>
    </header>
  );
}
