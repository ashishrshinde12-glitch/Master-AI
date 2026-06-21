import React from 'react';
import { motion } from 'motion/react';

export default function DeveloperIllustration() {
  const floatAnimation = (delay: number, yDir: number = -10, duration: number = 4) => ({
    animate: {
      y: [0, yDir, 0],
      transition: {
        duration,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: "easeInOut",
        delay,
      }
    }
  });

  return (
    <div className="relative w-full aspect-square max-w-[280px] mx-auto flex items-center justify-center select-none">
      
      {/* Soft blue glowing backdrop */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] rounded-full bg-blue-600/15 blur-[60px] pointer-events-none" />

      {/* Main vector graphic */}
      <div className="w-[85%] h-[85%] relative z-10 flex items-center justify-center">
        <svg
          viewBox="0 0 400 400"
          className="w-full h-full drop-shadow-[0_10px_25px_rgba(30,144,255,0.15)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Desk / Table */}
          <rect x="20" y="320" width="360" height="15" fill="#0A0A16" />
          <rect x="20" y="320" width="360" height="2" fill="#1C1B2E" />

          {/* Chair back */}
          <path d="M120 230 C120 180, 160 180, 160 230 L160 320 L120 320 Z" fill="#121225" />

          {/* Developer Avatar */}
          {/* Purple Hoodie Torso */}
          <path d="M120 320 C120 230, 260 230, 260 320 Z" fill="#4B33A6" />
          
          {/* Hood collar fold & highlights */}
          <path d="M150 250 C170 230, 210 230, 230 250 C210 260, 170 260, 150 250 Z" fill="#3D298D" />
          <path d="M175 252 L175 285" stroke="#715BC7" strokeWidth="4" strokeLinecap="round" />
          <path d="M205 252 L205 285" stroke="#715BC7" strokeWidth="4" strokeLinecap="round" />

          {/* Neck */}
          <rect x="180" y="215" width="20" height="25" rx="2" fill="#F4B084" />
          <path d="M180 228 C185 233, 195 233, 200 228" fill="#D39268" />

          {/* Face */}
          <circle cx="190" cy="190" r="32" fill="#F5B285" />

          {/* Hair (Black, clean, dynamic sweep style) */}
          <path d="M158 190 C158 152, 222 152, 222 190 C222 175, 215 162, 195 158 C175 158, 165 168, 158 190 Z" fill="#141419" />
          <path d="M165 180 Q190 162 215 178" stroke="#121215" strokeWidth="4" strokeLinecap="round" />

          {/* Black Glasses (Thick frame, geek styling) */}
          <rect x="166" y="180" width="20" height="15" rx="3" fill="none" stroke="#1A1A1E" strokeWidth="3" />
          <rect x="194" y="180" width="20" height="15" rx="3" fill="none" stroke="#1A1A1E" strokeWidth="3" />
          <line x1="186" y1="187" x2="194" y2="187" stroke="#1A1A1E" strokeWidth="3" />
          {/* Ears */}
          <circle cx="157" cy="190" r="5" fill="#F5B285" />
          <circle cx="223" cy="190" r="5" fill="#F5B285" />

          {/* Eyes behind glasses */}
          <circle cx="176" cy="187" r="2.5" fill="#1A1A1E" />
          <circle cx="204" cy="187" r="2.5" fill="#1A1A1E" />

          {/* Nose */}
          <path d="M190 190 Q193 194 190 196" stroke="#D39268" strokeWidth="2" strokeLinecap="round" fill="none" />

          {/* Smile */}
          <path d="M184 204 Q190 208 196 204" stroke="#1C1B2E" strokeWidth="2" strokeLinecap="round" fill="none" />

          {/* Dark Laptop with Apple Logo on back or just sleek modern mockup */}
          {/* Laptop Base */}
          <path d="M260 320 L350 320 L360 324 L250 324 Z" fill="#2E3440" />
          {/* Laptop Lid/Screen showing slightly from side */}
          <path d="M300 320 L380 320 L400 240 L320 240 Z" fill="#1F232A" stroke="#2E3440" strokeWidth="2" strokeLinejoin="round" />
          
          {/* Soft white glowing logo on laptop lid */}
          <circle cx="360" cy="280" r="4" fill="#D8DEE9" opacity="0.8" />
          <path d="M360 274 Q361 276 363 276" stroke="#D8DEE9" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />

          {/* Dark apple silhouette on desk */}
          <circle cx="345" cy="315" r="5" fill="#1E1E2F" />
          <path d="M345 310 Q347 308 348 306" stroke="#2A2A3E" strokeWidth="1" strokeLinecap="round" />

          {/* Hands typing */}
          <path d="M160 305 Q190 290, 220 310" stroke="#4B33A6" strokeWidth="16" strokeLinecap="round" fill="none" />
          <path d="M200 305 Q220 290, 245 310" stroke="#4B33A6" strokeWidth="16" strokeLinecap="round" fill="none" />
          <circle cx="222" cy="311" r="5.5" fill="#F5B285" />
          <circle cx="247" cy="311" r="5.5" fill="#F5B285" />
        </svg>
      </div>

      {/* Speech bubble badges with perfect floating animations and tails! */}
      {/* 1. HTML Badge (top left) */}
      <motion.div
        variants={floatAnimation(0.2, -8, 3.8)}
        animate="animate"
        className="absolute top-[18px] left-[15px] z-20 flex flex-col items-center"
      >
        <div className="bg-[#4833A5] text-white px-3.5 py-1.5 rounded-lg text-xs font-mono font-extrabold tracking-wider shadow-lg flex items-center justify-center min-w-[62px]">
          HTML
        </div>
        {/* Triangle pointer */}
        <div className="w-0 h-0 border-t-[6px] border-t-[#4833A5] border-x-[5px] border-x-transparent -mt-[1px] ml-[-12px] self-start" />
      </motion.div>

      {/* 2. CSS Badge (top right) */}
      <motion.div
        variants={floatAnimation(0.8, -10, 4.2)}
        animate="animate"
        className="absolute top-[20px] right-[25px] z-20 flex flex-col items-center"
      >
        <div className="bg-[#0066FF] text-white px-3.5 py-1.5 rounded-lg text-xs font-mono font-extrabold tracking-wider shadow-lg flex items-center justify-center min-w-[62px]">
          CSS
        </div>
        {/* Triangle pointer */}
        <div className="w-0 h-0 border-t-[6px] border-t-[#0066FF] border-x-[5px] border-x-transparent -mt-[1px] mr-[-12px] self-end" />
      </motion.div>

      {/* 3. </> Badge (middle left) */}
      <motion.div
        variants={floatAnimation(1.4, -7, 4.0)}
        animate="animate"
        className="absolute bottom-[115px] left-[5px] z-20 flex flex-col items-center"
      >
        <div className="bg-[#3D228E] text-white px-3.5 py-1.5 rounded-lg text-xs font-mono font-extrabold tracking-wider shadow-lg flex items-center justify-center min-w-[55px]">
          &lt;/&gt;
        </div>
        {/* Triangle pointer */}
        <div className="w-0 h-0 border-t-[6px] border-t-[#3D228E] border-x-[5px] border-x-transparent -mt-[1px] ml-[15px]" />
      </motion.div>

      {/* 4. PHP Badge (middle right) */}
      <motion.div
        variants={floatAnimation(2.0, -9, 3.6)}
        animate="animate"
        className="absolute bottom-[105px] right-[5px] z-20 flex flex-col items-center"
      >
        <div className="bg-[#004ACC] text-white px-4 py-1.5 rounded-lg text-xs font-mono font-extrabold tracking-wider shadow-lg flex items-center justify-center min-w-[55px]">
          PHP
        </div>
        {/* Triangle pointer */}
        <div className="w-0 h-0 border-t-[6px] border-t-[#004ACC] border-x-[5px] border-x-transparent -mt-[1px] mr-[15px]" />
      </motion.div>

    </div>
  );
}
