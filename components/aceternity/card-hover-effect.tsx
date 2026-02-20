import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import React, { useState } from 'react'


const Card = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  return (
    <div
      className={cn(
        "rounded-xl h-full w-full p-4 overflow-hidden bg-card border border-border relative z-20 transition-all duration-200 group-hover:border-primary/30 group-hover:shadow-md",
        className
      )}
    >
      <div className="relative z-50">{children}</div>
    </div>
  )
}

const CardTitle = ({ className, children }: { className?: string; children: React.ReactNode }) =>{
  return (
    <h4 className={cn("text-sm font-medium text-muted-foreground tracking-wide", className)}>
      {children}
    </h4>
  )
}

const CardDescription = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  return (
    <p className={cn("text-xs text-muted-foreground/70 mt-0.5", className)}>
      {children}
    </p>
  )
}


const HoverEffect = ({
  items,
  className,
}: {
  items: {
    title: string
    description: string
    value?: string
    icon?: React.ReactNode
    link?: string
  }[]
  className?: string
}) => {
     const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
 return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4", className)}>
      {items.map((item, idx) => (
        <div
          key={idx}
          className="relative group block p-2 h-full w-full"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                className="absolute inset-0 h-full w-full bg-primary/10 block rounded-xl"
                layoutId="hoverBackground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.15 } }}
                exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.2 } }}
              />
            )}
          </AnimatePresence>
          <Card>
            <div className="flex items-center gap-3">
              {item.icon && (
                <div className="flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  {item.icon}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </div>
            </div>
            {item.value && (
              <p className="mt-3 text-2xl font-bold text-foreground tracking-tight">
                {item.value}
              </p>
            )}
          </Card>
        </div>
      ))}
    </div>
  )
}

export default HoverEffect