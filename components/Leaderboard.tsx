
import React from 'react';
import { ScoreEntry } from '../types';

interface LeaderboardProps {
  entries: ScoreEntry[];
}

const Leaderboard: React.FC<LeaderboardProps> = ({ entries }) => {
  return (
    <div className="flex flex-col h-full">
      <h2 className="text-pink-500 text-lg mb-6 flex items-center gap-2">
        <span className="block w-2 h-2 bg-pink-500 animate-pulse"></span>
        TOP GLUTTONS
      </h2>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
        {entries.length === 0 ? (
          <p className="text-zinc-600 text-xs italic">WAITING FOR CONTESTANTS...</p>
        ) : (
          <ul className="space-y-4">
            {entries.map((entry, idx) => (
              <li 
                key={entry.date}
                className={`flex justify-between items-center p-2 border-b border-zinc-800 ${idx === 0 ? 'text-yellow-400' : 'text-zinc-400'}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] w-4">{idx + 1}.</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold truncate w-32">{entry.name}</span>
                    <span className="text-[8px] text-zinc-600">
                      {new Date(entry.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <span className="text-sm font-bold">{entry.score}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 pt-6 border-t border-zinc-800">
        <p className="text-[8px] text-zinc-600 uppercase leading-relaxed">
          The Gluttony Protocol is an automated scoring system. Failure results in permanent starvation.
        </p>
      </div>
    </div>
  );
};

export default Leaderboard;
