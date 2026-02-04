
import React from 'react';

interface GameOverProps {
  score: number;
  streak: number;
  onRestart: () => void;
  onClose: () => void;
}

const GameOver: React.FC<GameOverProps> = ({ score, streak, onRestart, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
      <div className="bg-zinc-900 border-4 border-red-600 p-8 max-w-md w-full flex flex-col items-center text-center shadow-[0_0_50px_rgba(220,38,38,0.5)] relative">
        {/* Close Button / X */}
        <button 
          onClick={onClose}
          className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center text-red-600 hover:text-white hover:bg-red-600 transition-colors border border-red-900 text-xs font-bold"
          title="Abort Protocol"
        >
          ✕
        </button>

        <h2 className="text-red-600 text-4xl font-bold mb-2 glitch-animation uppercase italic">SUGAR CRASH</h2>
        <p className="text-zinc-400 text-[10px] mb-8 tracking-[0.3em] uppercase">The heart has ceased function</p>
        
        <div className="w-full bg-black p-6 mb-8 border border-zinc-800">
          <div className="flex justify-between mb-4">
            <span className="text-zinc-500 text-[10px]">DONUTS EATEN:</span>
            <span className="text-white text-xl font-mono">{score}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500 text-[10px]">MAX STREAK:</span>
            <span className="text-pink-500 text-xl font-bold font-mono">{streak}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4 w-full">
          <button 
            onClick={onRestart}
            className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-bold text-xl transition-all active:scale-95 shadow-[4px_4px_0px_#fff] uppercase italic"
          >
            REBOOT SYSTEM
          </button>
          
          <button 
            onClick={onClose}
            className="w-full py-2 bg-transparent hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 text-[10px] transition-all uppercase tracking-widest border border-zinc-800"
          >
            RETURN TO MAIN MENU
          </button>
        </div>

        <p className="mt-6 text-[8px] text-zinc-700 italic">
          "D'OH!" - ANCIENT PROVERB
        </p>
      </div>
    </div>
  );
};

export default GameOver;
