import { motion } from "framer-motion";

interface TalkTrackLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

export function TalkTrackLogo({
  className = "",
  size = "md",
  animated = true,
}: TalkTrackLogoProps) {
  const sizes = {
    sm: { width: 32, height: 32, fontSize: 14 },
    md: { width: 40, height: 40, fontSize: 16 },
    lg: { width: 64, height: 64, fontSize: 24 },
  };

  const currentSize = sizes[size];

  const containerVariants = {
    initial: { scale: 0, rotate: -180 },
    animate: {
      scale: 1,
      rotate: 0,
      transition: {
        type: "spring" as const,
        stiffness: 260,
        damping: 20,
        duration: 0.8,
      },
    },
    hover: {
      scale: 1.1,
      rotate: 5,
      transition: { duration: 0.2 },
    },
  };

  const iconVariants = {
    initial: { pathLength: 0, opacity: 0 },
    animate: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { duration: 2, ease: "easeInOut" as const },
        opacity: { duration: 0.5 },
      },
    },
  };

  const chatBubbleVariants = {
    initial: { scale: 0, y: 10 },
    animate: {
      scale: 1,
      y: 0,
      transition: {
        delay: 0.3,
        type: "spring" as const,
        stiffness: 300,
        damping: 15,
      },
    },
  };

  return (
    <motion.div
      className={`relative ${className}`}
      style={{ width: currentSize.width, height: currentSize.height }}
      variants={animated ? containerVariants : undefined}
      initial={animated ? "initial" : "animate"}
      animate="animate"
      whileHover={animated ? "hover" : undefined}
    >
      <svg
        width={currentSize.width}
        height={currentSize.height}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-lg"
      >
        {/* Main Circle Background */}
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="url(#talktrackGradient)"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="2"
          variants={animated ? iconVariants : undefined}
        />

        {/* Chat Bubble 1 */}
        <motion.path
          d="M25 35 L45 35 Q50 35 50 40 L50 45 Q50 50 45 50 L30 50 L25 55 L25 40 Q25 35 30 35 Z"
          fill="rgba(255,255,255,0.9)"
          variants={animated ? chatBubbleVariants : undefined}
        />

        {/* Chat Bubble 2 */}
        <motion.path
          d="M55 25 L75 25 Q80 25 80 30 L80 35 Q80 40 75 40 L60 40 L55 45 L55 30 Q55 25 60 25 Z"
          fill="rgba(255,255,255,0.7)"
          variants={animated ? chatBubbleVariants : undefined}
          style={{ animationDelay: "0.1s" }}
        />

        {/* Analytics Lines */}
        <motion.path
          d="M20 65 L30 60 L40 68 L50 55 L60 62 L70 58 L80 65"
          stroke="rgba(255,255,255,0.8)"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={animated ? iconVariants : undefined}
        />

        {/* Data Points */}
        <motion.circle
          cx="30"
          cy="60"
          r="2"
          fill="rgba(255,255,255,0.9)"
          variants={animated ? chatBubbleVariants : undefined}
        />
        <motion.circle
          cx="40"
          cy="68"
          r="2"
          fill="rgba(255,255,255,0.9)"
          variants={animated ? chatBubbleVariants : undefined}
        />
        <motion.circle
          cx="50"
          cy="55"
          r="2"
          fill="rgba(255,255,255,0.9)"
          variants={animated ? chatBubbleVariants : undefined}
        />
        <motion.circle
          cx="60"
          cy="62"
          r="2"
          fill="rgba(255,255,255,0.9)"
          variants={animated ? chatBubbleVariants : undefined}
        />
        <motion.circle
          cx="70"
          cy="58"
          r="2"
          fill="rgba(255,255,255,0.9)"
          variants={animated ? chatBubbleVariants : undefined}
        />

        {/* Central T Letter */}
        <motion.text
          x="50"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          fill="rgba(255,255,255,0.95)"
          fontSize={currentSize.fontSize}
          fontWeight="bold"
          fontFamily="Arial, sans-serif"
          variants={animated ? chatBubbleVariants : undefined}
        >
          T
        </motion.text>

        {/* Gradient Definition */}
        <defs>
          <linearGradient
            id="talktrackGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>

          {/* Animated Gradient */}
          <motion.linearGradient
            id="animatedGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
            animate={
              animated
                ? {
                    x1: ["0%", "100%", "0%"],
                    y1: ["0%", "100%", "0%"],
                    x2: ["100%", "0%", "100%"],
                    y2: ["100%", "0%", "100%"],
                  }
                : undefined
            }
            transition={
              animated
                ? {
                    duration: 5,
                    repeat: Infinity,
                    ease: "linear",
                  }
                : undefined
            }
          >
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </motion.linearGradient>
        </defs>
      </svg>
    </motion.div>
  );
}
