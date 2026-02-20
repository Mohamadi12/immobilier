import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const MovingBorder = ({
  children,
  duration = 2000,
  className,
  containerClassName,
  borderClassName,
  as: Component = "button",
  ...otherProps
}: {
  children: React.ReactNode;
  duration?: number;
  className?: string;
  containerClassName?: string;
  borderClassName?: string;
  as?: React.ElementType;
  [key: string]: unknown;
}) => {
  return (
    <Component
      className={cn(
        "relative overflow-hidden bg-transparent p-[1px] text-foreground",
        containerClassName,
      )}
      {...otherProps}
    >
      <div
        className={cn("absolute inset-0", borderClassName)}
        style={{ borderRadius: "inherit" }}
      >
        <motion.div
          className="absolute h-20 w-20 bg-[radial-gradient(var(--immo-blue)_40%,transparent_60%)] opacity-80"
          animate={{
            x: ["-20%", "120%", "120%", "-20%"],
            y: ["-20%", "-20%", "120%", "120%"],
          }}
          transition={{
            duration: duration / 1000,
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear",
          }}
        />
      </div>
      <div
        className={cn(
          "relative flex items-center justify-center gap-2 bg-card px-4 py-2 text-sm font-medium backdrop-blur-xl rounded-lg",
          className,
        )}
      >
        {children}
      </div>
    </Component>
  );
};

export default MovingBorder;
