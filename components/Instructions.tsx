
import React from 'react';

interface InstructionsProps {
  onClose: () => void;
}

const Instructions: React.FC<InstructionsProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-md">
      <div className="bg-zinc-900 border-4 border-cyan-500 p-10 max-w-xl w-full flex flex-col items-center text-center shadow-[0_0_100px_rgba(6,182,212,0.2)] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500 animate-pulse" />
        
        <h2 className="text-cyan-400 text-4xl font-black mb-8 italic tracking-tighter uppercase" style={{ fontFamily: 'Permanent Marker' }}>
          CONTESTANT BRIEFING
        </h2>
        
        <div className="text-left w-full space-y-8 mb-6">
          <div className="flex gap-6 items-start">
            <div className="bg-cyan-500 text-black font-black px-3 py-1 text-sm">01</div>
            <p className="text-zinc-300 text-sm leading-relaxed">
              <strong className="text-white uppercase block mb-1">Type to Feed:</strong> 
              When a <span className="text-pink-500 font-bold italic">PINK WORD</span> appears, type it exactly on your keyboard. Speed is vital.
            </p>
          </div>
          
          <div className="flex gap-6 items-start">
            <div className="bg-pink-600 text-white font-black px-3 py-1 text-sm">02</div>
            <p className="text-zinc-300 text-sm leading-relaxed">
              <strong className="text-white uppercase block mb-1">Turbo Swallow:</strong> 
              Every 10 donuts, your throat clogs. You must <span className="text-red-500 font-bold">TAP SPACEBAR RAPIDLY</span> (15 times) to force the food down.
            </p>
          </div>
          
          <div className="flex gap-6 items-start">
            <div className="bg-yellow-500 text-black font-black px-3 py-1 text-sm">03</div>
            <p className="text-zinc-300 text-sm leading-relaxed">
              <strong className="text-white uppercase block mb-1">Bloat Factor:</strong> 
              You will grow larger. The more you eat, the faster the timer runs and the harder the words become.
            </p>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="w-full py-5 bg-cyan-600 hover:bg-cyan-500 text-white font-black text-2xl transition-all active:scale-95 shadow-[8px_8px_0px_#fff] uppercase italic mb-6"
        >
          START EATING
        </button>

        <div className="w-full border-t border-zinc-800 pt-4 opacity-40 hover:opacity-100 transition-opacity">
           <p className="text-[7px] text-zinc-500 font-mono text-left uppercase leading-tight tracking-tighter">
             [LOG_77A] SYSTEM WARNING: PHYSICAL MASS EXCEEDING LIMITS. <br/>
             <span className="text-red-900 bg-red-900 select-none">REDACTED</span> destabalization detected. <br/>
             Avoid typing <span className="text-red-500 font-bold">"G-R-A-V-I-T-Y"</span> to prevent core collapse.
           </p>
        </div>
      </div>
    </div>
  );
};

export default Instructions;
