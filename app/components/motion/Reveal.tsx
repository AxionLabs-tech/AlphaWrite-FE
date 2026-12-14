"use client";

import { motion, type HTMLMotionProps, type Variants } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE },
  },
};

const itemVariant: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

type RevealAs = "div" | "section" | "header" | "article" | "span" | "ol" | "ul";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  once?: boolean;
  as?: RevealAs;
};

export function Reveal({
  delay = 0,
  once = true,
  as = "div",
  ...rest
}: RevealProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Comp = motion[as] as any;
  return (
    <Comp
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-80px" }}
      transition={{ delay, duration: 0.7, ease: EASE }}
      {...rest}
    />
  );
}

type StaggerGroupProps = HTMLMotionProps<"div"> & {
  once?: boolean;
  as?: RevealAs;
  staggerChildren?: number;
  delayChildren?: number;
};

export function StaggerGroup({
  once = true,
  as = "div",
  staggerChildren = 0.08,
  delayChildren = 0.05,
  ...rest
}: StaggerGroupProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Comp = motion[as] as any;
  return (
    <Comp
      variants={{
        hidden: {},
        show: { transition: { staggerChildren, delayChildren } },
      }}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-80px" }}
      {...rest}
    />
  );
}

type StaggerItemProps = HTMLMotionProps<"div"> & {
  as?: "div" | "li" | "article" | "section";
};

export function StaggerItem({ as = "div", ...rest }: StaggerItemProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Comp = motion[as] as any;
  return <Comp variants={itemVariant} {...rest} />;
}

export { fadeUp, itemVariant };
