import React from 'react';

export const MasterAILogo = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 500 500" className={className} xmlns="http://www.w3.org/2000/svg">
    <circle cx="250" cy="250" r="240" fill="black"/>
    <circle cx="250" cy="250" r="235" fill="none" stroke="white" strokeWidth="5"/>
    <circle cx="250" cy="250" r="248" fill="none" stroke="white" strokeWidth="4"/>
    
    <g transform="translate(0, -30)">
       <path d="M 120 310 L 120 160 L 170 160 L 250 240 L 330 160 L 380 160 L 380 310 L 330 310 L 330 220 L 250 290 L 170 220 L 170 310 Z" fill="white" />
       {/* Swoosh cutting through MA */}
       <path d="M 100 290 Q 250 230 400 230 C 430 230 450 245 450 245 C 450 245 350 260 250 260 Q 150 260 100 310 Z" fill="black" stroke="black" strokeWidth="5" />
       {/* Ensure the bottom right of A is still white with the swoosh below it maybe? */}
    </g>
    <text x="250" y="360" fill="white" fontSize="42" fontFamily="Arial, sans-serif" fontWeight="900" letterSpacing="6" textAnchor="middle">
      MASTER AI
    </text>
  </svg>
);
