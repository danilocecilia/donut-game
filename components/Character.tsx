
import React from 'react';

interface CharacterProps {
  isEating: boolean;
  isDead: boolean;
  isGravityActive?: boolean;
  targetPosition?: { x: number; y: number };
  bloatScale: number;
}

const Character: React.FC<CharacterProps> = ({ isEating, isDead, isGravityActive, targetPosition, bloatScale }) => {
  const getPupilOffset = () => {
    if (isDead || isGravityActive) return { dx: 0, dy: 0 };
    if (!targetPosition) return { dx: 2, dy: 2 };

    const dx = (targetPosition.x - 50) / 8; 
    const dy = (targetPosition.y - 50) / 8;
    const maxOffset = 5;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const scale = distance > maxOffset ? maxOffset / distance : 1;
    
    return { dx: dx * scale, dy: dy * scale };
  };

  const { dx, dy } = getPupilOffset();

  return (
    <div 
      className={`relative flex items-center justify-center transition-all duration-300 
        ${isDead ? 'shake grayscale brightness-50' : ''}
        ${isGravityActive ? 'scale-y-[0.7] translate-y-4' : ''}
      `}
      style={{ 
        width: `${bloatScale * 256}px`, 
        height: `${bloatScale * 256}px`,
        maxWidth: '85vh',
        maxHeight: '85vh'
      }}
    >
      <svg 
        viewBox="0 0 100 100" 
        className={`w-full h-full transition-transform duration-100 
          ${isEating ? 'scale-105' : 'scale-100'}
          ${isGravityActive ? 'animate-pulse' : ''}
        `}
      >
        <defs>
          <radialGradient id="faceGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f8d12d" />
            <stop offset="100%" stopColor="#d4b100" />
          </radialGradient>
        </defs>

        {/* Head */}
        <circle cx="50" cy="50" r="48" fill="url(#faceGrad)" stroke="#000" strokeWidth="1" />
        
        {/* Mouth */}
        {isEating ? (
          <ellipse cx="50" cy="72" rx="20" ry="12" fill="#4a1a0a" stroke="#000" strokeWidth="2" />
        ) : (
          <path d="M30 75 Q50 82 70 75" stroke="#000" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}

        {/* Eyes */}
        <circle cx="32" cy="38" r="11" fill="white" stroke="black" strokeWidth="1.5" />
        <circle cx="68" cy="38" r="11" fill="white" stroke="black" strokeWidth="1.5" />
        
        {!isDead && !isGravityActive && (
          <>
            <circle cx={32 + dx} cy={38 + dy} r="4" fill="black" className="transition-all duration-75 ease-out" />
            <circle cx={68 + dx} cy={38 + dy} r="4" fill="black" className="transition-all duration-75 ease-out" />
            <circle cx={32 + dx - 1} cy={38 + dy - 1} r="1" fill="white" opacity="0.6" />
            <circle cx={68 + dx - 1} cy={38 + dy - 1} r="1" fill="white" opacity="0.6" />
          </>
        )}

        {(isDead || isGravityActive) && (
          <g className="font-bold" transform="translate(0, 5)">
            <text x="26" y="38" fontSize="16" fill="black" className={isGravityActive ? 'animate-spin origin-[32px_38px]' : ''}>
              {isGravityActive ? '@' : 'X'}
            </text>
            <text x="62" y="38" fontSize="16" fill="black" className={isGravityActive ? 'animate-spin origin-[68px_38px]' : ''}>
              {isGravityActive ? '@' : 'X'}
            </text>
          </g>
        )}
      </svg>

      {/* Massive Donut for eating feedback */}
      {isEating && (
        <div className="absolute z-50 animate-ping">
           <div className="w-20 h-20 rounded-full border-[15px] border-pink-500 shadow-[0_0_20px_#ec4899]" />
        </div>
      )}
    </div>
  );
};

export default Character;
