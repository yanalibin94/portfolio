"use client";

import {
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";

import { VeraxWindow } from "@/components/VeraxWindow";
import { WorkSticker } from "@/components/WorkSticker";
import { site } from "@/content/site";

function FloatItem({
  children,
  className,
  rotate = 0,
  parallax = 18,
  mouse = 12,
  zIndex = 3,
}: {
  children: ReactNode;
  className?: string;
  rotate?: number;
  parallax?: number;
  mouse?: number;
  zIndex?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [parallax, -parallax]);
  const hoverX = useSpring(0, { stiffness: 120, damping: 22, mass: 0.45 });
  const hoverY = useSpring(0, { stiffness: 120, damping: 22, mass: 0.45 });
  const y = useTransform([parallaxY, hoverY], ([p, h]) => Number(p) + Number(h));

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    hoverX.set(((event.clientX - rect.left) / rect.width - 0.5) * mouse);
    hoverY.set(((event.clientY - rect.top) / rect.height - 0.5) * mouse);
  };

  const onPointerLeave = () => {
    hoverX.set(0);
    hoverY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x: hoverX, y, rotate, zIndex }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerMove}
      onMouseMove={(event) => event.stopPropagation()}
    >
      {children}
    </motion.div>
  );
}

export function FloatingUseCases() {
  const { useCases, slider } = site;

  return (
    <div className="pointer-events-none absolute inset-0 z-[6] overflow-visible">
      <FloatItem
        rotate={12.04}
        parallax={16}
        mouse={10}
        zIndex={4}
        className="pointer-events-auto absolute -top-[8%] w-[20%] max-w-[120px] origin-center left-[max(-10%,calc(2.5rem-(100vw-100%)/2))] sm:-top-[13%] sm:w-[21%] sm:max-w-[168px] md:-top-[17%] md:w-[22%] md:max-w-[210px]"
      >
        <WorkSticker
          src={useCases.cd.src}
          alt={useCases.cd.alt}
          name={useCases.cd.name}
          product={useCases.cd.product}
          years={useCases.cd.years}
          work={useCases.cd.work}
          acquired={useCases.cd.acquired}
        />
      </FloatItem>

      <FloatItem
        rotate={-18.55}
        parallax={14}
        mouse={10}
        zIndex={3}
        className="pointer-events-auto absolute right-[30%] bottom-[2%] w-[44%] origin-center sm:right-[12%] sm:bottom-[-1%] sm:w-[36%] md:right-[9%] md:bottom-[1%] md:w-[34%]"
      >
        <img
          src={slider.sticker.src}
          alt={slider.sticker.alt}
          draggable={false}
          className="h-auto w-full select-none"
        />
      </FloatItem>

      <FloatItem
        rotate={-15}
        parallax={20}
        mouse={12}
        zIndex={5}
        className="pointer-events-auto absolute -bottom-[12%] w-[26%] max-w-[88px] origin-center -right-[4%] sm:-bottom-[16%] sm:w-[24%] sm:max-w-[160px] sm:right-[max(-10%,calc(1.25rem-(100vw-100%)/2))] md:-bottom-[20%] md:w-[23%] md:max-w-[210px] md:right-[max(-16%,calc(1.25rem-(100vw-100%)/2))]"
      >
        <WorkSticker
          src={useCases.tamagotchi.src}
          alt={useCases.tamagotchi.alt}
          name={useCases.tamagotchi.name}
          product={useCases.tamagotchi.product}
          years={useCases.tamagotchi.years}
          work={useCases.tamagotchi.work}
          acquired={useCases.tamagotchi.acquired}
        />
      </FloatItem>

      <FloatItem
        parallax={12}
        mouse={8}
        zIndex={7}
        className="pointer-events-auto absolute top-[96%] left-1 w-[82%] max-w-[250px] md:top-auto md:-bottom-[8%] md:left-[max(-16%,calc(3.25rem-(100vw-100%)/2))] md:w-[33%] md:max-w-[350px]"
      >
        <VeraxWindow
          src={useCases.href}
          windowTitle={useCases.windowTitle}
          heading={useCases.title}
          body={useCases.body}
        />
      </FloatItem>
    </div>
  );
}
