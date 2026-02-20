"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const AnimatedCounter = ({
  value,
  suffix = "",
  prefix = "",
  className,
  format = "number",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  format?: "number" | "currency" | "percent";
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (isInView) {
      const duration = 1000;
      const startTime = Date.now();
      const timer = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayValue(Math.floor(eased * value));
        if (progress >= 1) clearInterval(timer);
      }, 16);
      return () => clearInterval(timer);
    }
  }, [isInView, value]);

  return (
    <motion.span
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 10 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5 }}
    >
      {prefix}
      {format === "currency"
        ? new Intl.NumberFormat("fr-FR", {
            notation: "compact",
            compactDisplay: "short",
          }).format(displayValue)
        : displayValue.toLocaleString("fr-FR")}
      {format === "currency" ? " FCFA" : suffix}
    </motion.span>
  );
};

export default AnimatedCounter;
