
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, ScoreEntry, CALORIE_POOL, COMMENTARY_LEVELS } from './types';
import Leaderboard from './components/Leaderboard';
import Character from './components/Character';
import GameOverModal from './components/GameOver';
import Instructions from './components/Instructions';
import { sfx } from './utils/audio';

// Helper to shuffle arrays
const shuffle = <T,>(array: T[]): T[] => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

const App: React.FC = () => {
  // UI State
  const [gameState, setGameStateUI] = useState<GameState>(GameState.IDLE);
  const [showInstructions, setShowInstructions] = useState(false);
  const [score, setScoreUI] = useState(0);
  const [streak, setStreakUI] = useState(0);
  const [targetWord, setTargetWord] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState(3000); 
  const [feedback, setFeedback] = useState<string | null>(null);
  const [numberPosition, setNumberPosition] = useState({ x: 50, y: 30 });
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const [leaderboard, setLeaderboard] = useState<ScoreEntry[]>([]);
  const [mashCount, setMashCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showToasty, setShowToasty] = useState(false);
  
  // Easter Egg State
  const [isGravityActive, setIsGravityActive] = useState(false);
  const secretBuffer = useRef<string>('');

  // Logic Refs
  const gameStateRef = useRef<GameState>(GameState.IDLE);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const nextSpawnRef = useRef<number | null>(null);

  // Word Cycling Decks (Prevents repetition)
  const decksRef = useRef<Record<string, string[]>>({
    EASY: [],
    MEDIUM: [],
    HARD: [],
    EXTREME: []
  });
  const deckIndicesRef = useRef<Record<string, number>>({
    EASY: 0,
    MEDIUM: 0,
    HARD: 0,
    EXTREME: 0
  });

  // Sync refs with UI state
  const setGameState = (s: GameState) => {
    gameStateRef.current = s;
    setGameStateUI(s);
  };

  const setScore = (s: number | ((prev: number) => number)) => {
    const nextScore = typeof s === 'function' ? s(scoreRef.current) : s;
    scoreRef.current = nextScore;
    setScoreUI(nextScore);
  };

  const setStreak = (s: number | ((prev: number) => number)) => {
    const nextStreak = typeof s === 'function' ? s(streakRef.current) : s;
    streakRef.current = nextStreak;
    setStreakUI(nextStreak);
  };

  useEffect(() => {
    const saved = localStorage.getItem('donut-doom-scores');
    if (saved) setLeaderboard(JSON.parse(saved));
    sfx.init(); 
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (gameStateRef.current === GameState.IDLE) {
        setMousePosition({
          x: (e.clientX / window.innerWidth) * 100,
          y: (e.clientY / window.innerHeight) * 100
        });
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const updateLeaderboard = useCallback((finalScore: number) => {
    if (finalScore <= 0) return; 
    const newEntry: ScoreEntry = {
      name: `GLUTTON_${Math.floor(Math.random() * 9000) + 1000}`,
      score: finalScore,
      date: Date.now(),
    };
    const updated = [...leaderboard, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    setLeaderboard(updated);
    localStorage.setItem('donut-doom-scores', JSON.stringify(updated));
  }, [leaderboard]);

  const failGame = useCallback(() => {
    if (gameStateRef.current === GameState.GAMEOVER) return;
    
    if (timerRef.current) clearInterval(timerRef.current);
    if (nextSpawnRef.current) clearTimeout(nextSpawnRef.current);
    
    setGameState(GameState.GAMEOVER);
    setFeedback(null); 
    setTargetWord('');
    
    sfx.playCrash();
    setShowToasty(true);
    setTimeout(() => setShowToasty(false), 2000);

    updateLeaderboard(scoreRef.current);
  }, [updateLeaderboard]);

  const startMashPhase = useCallback(() => {
    setGameState(GameState.MASHING);
    setMashCount(0);
    setTimeLeft(5000); 
    setFeedback("TURBO SWALLOW!");

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 10) {
          failGame();
          return 0;
        }
        return prev - 10;
      });
    }, 10);
  }, [failGame]);

  const spawnTarget = useCallback(() => {
    if (gameStateRef.current === GameState.GAMEOVER || gameStateRef.current === GameState.IDLE) return;

    // Trigger Mash Phase every 10 points
    if (scoreRef.current > 0 && scoreRef.current % 10 === 0 && gameStateRef.current !== GameState.MASHING) {
      startMashPhase();
      return;
    }

    // Determine category
    let category: keyof typeof CALORIE_POOL = 'EASY';
    if (scoreRef.current >= 40) category = 'EXTREME';
    else if (scoreRef.current >= 25) category = 'HARD';
    else if (scoreRef.current >= 10) category = 'MEDIUM';

    // Get word from shuffled deck
    if (deckIndicesRef.current[category] >= decksRef.current[category].length) {
      decksRef.current[category] = shuffle(CALORIE_POOL[category]);
      deckIndicesRef.current[category] = 0;
    }

    const word = decksRef.current[category][deckIndicesRef.current[category]];
    deckIndicesRef.current[category]++;

    setTargetWord(word.toUpperCase());
    setCurrentInput('');
    
    // Difficulty scaling
    const baseTime = 3000;
    const difficultyReduction = Math.min(1500, scoreRef.current * 25);
    const calculatedTime = baseTime - difficultyReduction;
    setTimeLeft(calculatedTime); 
    
    setGameState(GameState.PLAYING);
    setNumberPosition({
      x: 20 + (Math.random() * 60), 
      y: 20 + (Math.random() * 60)
    });

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 10) {
          failGame();
          return 0;
        }
        return prev - 10;
      });
    }, 10);
  }, [failGame, startMashPhase]);

  const handleSuccess = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    setScore(prev => prev + 1);
    setStreak(prev => prev + 1);
    
    sfx.playChomp();
    if (streakRef.current % 10 === 0) sfx.playLevelUp();

    const successMsg = ['DELICIOUS!', 'OH GOD YES!', 'MORE SLOP!', 'SUCCULENT!'][Math.floor(Math.random() * 4)];
    setFeedback(successMsg);
    
    setTimeout(() => {
      if (gameStateRef.current !== GameState.GAMEOVER) {
        setFeedback(prev => (prev === successMsg || prev === "TURBO SWALLOW!" || prev === "SYSTEM RECOVERING...") ? null : prev);
      }
    }, 600);
    
    setTargetWord('');
    
    if (nextSpawnRef.current) clearTimeout(nextSpawnRef.current);
    
    // Check if we just finished mashing
    const justMashed = (scoreRef.current % 10 === 0 && scoreRef.current > 0);
    
    if (justMashed) {
      setFeedback("SYSTEM RECOVERING...");
    }

    const delay = justMashed ? 1500 : 400;
    
    nextSpawnRef.current = window.setTimeout(() => {
      if (gameStateRef.current !== GameState.GAMEOVER) {
        spawnTarget();
      }
    }, delay);
  }, [spawnTarget]);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    // Secret Code Logic
    secretBuffer.current = (secretBuffer.current + e.key.toLowerCase()).slice(-7);
    if (secretBuffer.current === 'gravity') {
      setIsGravityActive(true);
      sfx.playLevelUp(); // Use level up sound as feedback for trigger
      setTimeout(() => {
        setIsGravityActive(false);
      }, 5000);
    }

    if (gameStateRef.current === GameState.MASHING) {
      if (e.code === 'Space') {
        setMashCount(prev => {
          const next = prev + 1;
          sfx.playMash();
          if (next >= 15) {
            setFeedback(null);
            handleSuccess();
          }
          return next;
        });
      }
      return;
    }

    if (gameStateRef.current !== GameState.PLAYING) return;
    
    const char = e.key.toUpperCase();
    if (/^[A-Z]$/.test(char)) {
      setCurrentInput(prev => {
        const newInput = prev + char;
        sfx.playBlip();

        if (newInput === targetWord) {
          handleSuccess();
        } else if (!targetWord.startsWith(newInput)) {
          failGame();
        }
        return newInput;
      });
    }
  }, [targetWord, handleSuccess, failGame]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const toggleSound = () => {
    setSoundEnabled(sfx.toggle());
  };

  const startGame = () => {
    sfx.init();
    setScore(0);
    setStreak(0);
    setTargetWord('');
    setCurrentInput('');
    setFeedback(null);
    setShowInstructions(false);
    
    // Reset word decks
    decksRef.current = { EASY: [], MEDIUM: [], HARD: [], EXTREME: [] };
    deckIndicesRef.current = { EASY: 0, MEDIUM: 0, HARD: 0, EXTREME: 0 };

    if (timerRef.current) clearInterval(timerRef.current);
    if (nextSpawnRef.current) clearTimeout(nextSpawnRef.current);
    
    setGameState(GameState.PLAYING);
    spawnTarget();
  };

  const backToMenu = () => {
    setGameState(GameState.IDLE);
    setFeedback(null);
  };

  const getCommentary = () => {
    const active = [...COMMENTARY_LEVELS].reverse().find(lvl => streak >= lvl.threshold);
    return active ? active.text : "READY?";
  };

  const bloatScale = 1 + (score * 0.012);

  return (
    <div 
      className={`relative w-screen h-screen flex overflow-hidden select-none bg-black 
        ${feedback && feedback !== "TURBO SWALLOW!" && feedback !== "SYSTEM RECOVERING..." ? 'shake' : ''}
        ${isGravityActive ? 'gravity-mode' : ''}
      `}
      style={{ 
        filter: streak > 20 ? `contrast(1.2) saturate(1.5)` : 'none'
      }}
    >
      {streak > 30 && (
        <div className="absolute inset-0 pointer-events-none z-50 opacity-30 mix-blend-screen bg-[url('https://media.giphy.com/media/oEI9uWUicW9kA/giphy.gif')] bg-cover" />
      )}

      {/* TOASTY VISUAL */}
      <div className={`absolute bottom-0 right-0 z-[100] transition-all duration-300 pointer-events-none ${showToasty ? 'translate-x-0 translate-y-0' : 'translate-x-full translate-y-full'}`}>
        <div className="relative">
          <div className="absolute -top-12 left-0 w-full text-center">
             <span className="text-pink-500 font-black text-2xl italic animate-bounce shadow-black drop-shadow-lg" style={{ fontFamily: 'Permanent Marker' }}>TOASTY!</span>
          </div>
          <svg width="150" height="150" viewBox="0 0 100 100">
             <circle cx="50" cy="50" r="45" fill="#f8d12d" stroke="black" strokeWidth="2" />
             <circle cx="35" cy="40" r="5" fill="black" />
             <circle cx="65" cy="40" r="5" fill="black" />
             <path d="M30 75 Q50 90 70 75" fill="none" stroke="black" strokeWidth="3" strokeLinecap="round" />
             <rect x="70" y="20" width="30" height="30" fill="#fbcfe8" rx="5" />
             <text x="75" y="40" fontSize="10" fill="black">#</text>
          </svg>
        </div>
      </div>

      <main className="flex-1 relative flex flex-col items-center z-10 p-4 lg:p-8">
        <header className="w-full flex flex-col items-center gap-2 pointer-events-none z-20 shrink-0">
          <div className="w-full flex justify-between items-center pointer-events-auto">
             <div className="w-24"></div>
             <h1 className="text-pink-500 text-2xl lg:text-4xl tracking-tighter retro-text font-bold italic">
               DONUT DOOM
             </h1>
             <button 
                onClick={toggleSound}
                className="w-24 p-2 border border-zinc-800 text-[8px] text-zinc-500 hover:text-white transition-colors"
             >
               AUDIO: {soundEnabled ? 'ON' : 'OFF'}
             </button>
          </div>
          <p className="text-yellow-400 text-[8px] lg:text-xs tracking-widest uppercase mb-4">The Gluttony Protocol</p>
          
          <div className="flex gap-8 lg:gap-16 items-start justify-center w-full max-w-2xl bg-zinc-900/40 p-4 border-y border-zinc-800 backdrop-blur-sm">
            <div className="text-center">
              <p className="text-zinc-500 text-[8px] lg:text-[10px] mb-1 uppercase font-bold tracking-widest">Lard Count</p>
              <p className="text-white text-xl lg:text-3xl font-mono">{score.toString().padStart(4, '0')}</p>
            </div>
            <div className="text-center">
              <p className="text-zinc-500 text-[8px] lg:text-[10px] mb-1 uppercase font-bold tracking-widest">Sugar Streak</p>
              <p className="text-pink-500 text-2xl lg:text-4xl font-bold font-mono">{streak}</p>
            </div>
          </div>
          
          <p className={`mt-4 text-[10px] lg:text-xs font-bold tracking-[0.2em] transition-all duration-300 min-h-[1.5rem] ${streak > 25 ? 'animate-pulse text-red-500 scale-110' : 'text-cyan-400'}`}>
            {getCommentary()}
          </p>
        </header>

        <div className="flex-1 w-full flex items-center justify-center relative overflow-hidden min-h-0">
          <Character 
            isEating={!!feedback && feedback !== "TURBO SWALLOW!" && feedback !== "SYSTEM RECOVERING..."} 
            isDead={gameState === GameState.GAMEOVER} 
            isGravityActive={isGravityActive}
            targetPosition={
              (gameState === GameState.PLAYING || gameState === GameState.MASHING) 
                ? numberPosition 
                : (gameState === GameState.IDLE ? mousePosition : undefined)
            }
            bloatScale={bloatScale}
          />
        </div>

        {gameState === GameState.PLAYING && targetWord && (
          <div 
            className="absolute z-40 flex flex-col items-center pointer-events-none"
            style={{ left: `${numberPosition.x}%`, top: `${numberPosition.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div className="relative group">
              <div className="absolute inset-0 bg-pink-500 blur-xl opacity-20" />
              <div className="relative flex flex-col items-center bg-black/90 p-4 lg:p-6 border-2 border-white/20 shadow-[8px_8px_0px_#ec4899]">
                <span className="text-3xl lg:text-6xl text-white font-black tracking-[0.2em] mb-2 italic" style={{ fontFamily: 'Permanent Marker' }}>
                  {targetWord}
                </span>
                <div className="w-full h-2 bg-zinc-900 overflow-hidden border border-zinc-700">
                  <div 
                    className={`h-full transition-all duration-75 ${timeLeft < 1000 ? 'bg-red-500 animate-pulse' : 'bg-cyan-500'}`}
                    style={{ width: `${(timeLeft / 3000) * 100}%` }}
                  />
                </div>
              </div>
            </div>
            {currentInput && (
               <span className="mt-4 text-yellow-300 text-2xl lg:text-4xl font-black italic drop-shadow-lg animate-bounce">{currentInput}</span>
            )}
          </div>
        )}

        {gameState === GameState.MASHING && (
          <div className="absolute z-50 flex flex-col items-center pointer-events-none top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
             <div className="bg-red-600 text-white p-6 lg:p-10 border-4 border-white animate-bounce shadow-[0_0_60px_#ff0000]">
                <h3 className="text-3xl lg:text-5xl font-black mb-1 italic tracking-tight">CLOGGED!</h3>
                <h4 className="text-xl lg:text-3xl font-black mb-4 animate-pulse">MASH SPACEBAR</h4>
                
                <div className="bg-white/10 p-4 rounded-lg mb-4 flex flex-col items-center border border-white/20">
                  <div className="flex gap-1 mb-2">
                    {[...Array(15)].map((_, i) => (
                      <div key={i} className={`w-3 h-6 border border-white ${i < mashCount ? 'bg-yellow-400' : 'bg-black'}`} />
                    ))}
                  </div>
                  <div className="text-center text-xl lg:text-2xl font-mono">{mashCount} / 15</div>
                </div>

                <div className="w-full h-4 bg-black border border-white mb-2">
                   <div className="h-full bg-cyan-400 transition-all duration-100" style={{ width: `${(timeLeft / 5000) * 100}%` }} />
                </div>
                <div className="text-[10px] text-center font-mono opacity-80 uppercase tracking-widest">
                  HEART FAILURE IN: {(timeLeft / 1000).toFixed(1)}s
                </div>
             </div>
          </div>
        )}

        {feedback && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] pointer-events-none">
            <span className={`text-5xl lg:text-8xl font-black italic tracking-tighter whitespace-nowrap ${feedback === "SYSTEM RECOVERING..." ? 'text-yellow-400 text-3xl lg:text-5xl animate-pulse' : 'text-green-400 glitch-animation drop-shadow-[0_0_40px_#4ade80]'}`} style={{ fontFamily: 'Permanent Marker' }}>
              {feedback}
            </span>
          </div>
        )}

        <footer className="w-full flex flex-col items-center gap-4 z-30 mb-4 shrink-0">
          {gameState === GameState.IDLE && (
            <div className="flex flex-col gap-4 w-full max-w-sm">
              <button 
                onClick={startGame}
                className="px-8 py-4 lg:py-6 bg-pink-600 hover:bg-pink-500 border-4 border-white text-white font-black text-xl lg:text-2xl hover:scale-105 transition-all shadow-[8px_8px_0px_#fff] uppercase italic"
              >
                ACCEPT THE PROTOCOL
              </button>
              <button 
                onClick={() => setShowInstructions(true)}
                className="px-8 py-2 bg-zinc-900/80 hover:bg-zinc-800 border-2 border-cyan-600 text-cyan-400 font-bold text-[10px] uppercase tracking-[0.3em] transition-colors"
              >
                Safety Manual
              </button>
            </div>
          )}
        </footer>

        {showInstructions && <Instructions onClose={() => setShowInstructions(false)} />}

        {gameState === GameState.GAMEOVER && (
          <GameOverModal score={score} streak={streak} onRestart={startGame} onClose={backToMenu} />
        )}
      </main>

      <aside className="hidden xl:flex w-80 bg-zinc-950/90 border-l-2 border-zinc-800 flex-col p-6 z-20 backdrop-blur-md shrink-0">
        <Leaderboard entries={leaderboard} />
      </aside>
    </div>
  );
};

export default App;
