import { motion } from "motion/react";

/**
 * Scroll-triggered fade/slide-up reveal. Wrap any block of content that
 * should animate into place the first time it enters the viewport.
 */
export default function Reveal({ children, delay = 0, y = 24, className, style, as = "div", ...rest }) {
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}
