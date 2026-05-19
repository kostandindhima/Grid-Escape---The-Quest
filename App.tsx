/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { 
  Skull, 
  User, 
  FlaskRound as Flask, 
  Zap, 
  Biohazard, 
  Trophy, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  RefreshCcw,
  Terminal,
  Shield,
  Activity,
  Star,
  Swords,
  Wind,
  Layers,
  Search,
  X
} from "lucide-react";
import React, { useState, useCallback, useEffect, useRef } from "react";
import { GameLogic } from "./gameLogic";
import { MoveDirection, ItemType, SkillType, Skill } from "./types";

const GRID_SIZE = 11;
const ENEMIES_COUNT = 200;

const SKILLS: Skill[] = [
  {
    type: SkillType.CombatExpert,
    description: "Increases combat efficiency. (Passive)",
    cost: 1,
    icon: "Swords"
  },
  {
    type: SkillType.IronSkin,
    description: "Reduces damage taken by 20%.",
    cost: 2,
    icon: "Layers"
  },
  {
    type: SkillType.Agility,
    description: "40% chance to resist speed poison.",
    cost: 1,
    icon: "Wind"
  },
  {
    type: SkillType.Scavenger,
    description: "Elixirs provide 50% more strength.",
    cost: 2,
    icon: "Search"
  }
];

export default function App() {
  const [game, setGame] = useState(() => new GameLogic(GRID_SIZE, ENEMIES_COUNT));
  const [lastAction, setLastAction] = useState<number>(0);
  const [showSkillTree, setShowSkillTree] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  const forceUpdate = useCallback(() => setLastAction(Date.now()), []);

  const handleMove = useCallback((dir: MoveDirection) => {
    if (game.isGameOver() || game.isWin()) return;
    game.movePlayer(dir);
    forceUpdate();
  }, [game, forceUpdate]);

  const handleUnlockSkill = (skill: Skill) => {
    if (game.unlockSkill(skill.type, skill.cost)) {
      forceUpdate();
    }
  };

  const resetGame = () => {
    setGame(new GameLogic(GRID_SIZE, ENEMIES_COUNT));
    forceUpdate();
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lastAction]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowUp": handleMove("u"); break;
        case "ArrowDown": handleMove("d"); break;
        case "ArrowLeft": handleMove("l"); break;
        case "ArrowRight": handleMove("r"); break;
        case " ": handleMove("n"); break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleMove]);

  const playerPos = game.player.position;
  const currentCell = game.grid[playerPos[0]][playerPos[1]];
  const enemyCountInCell = currentCell.enemies.length;
  const totalEnemyStrength = currentCell.enemies.reduce((s, e) => s + e.strength, 0);

  return (
    <div className="min-h-screen bg-indigo-900 text-black font-sans flex flex-col items-center">
      {/* Top Navigation */}
      <header className="w-full h-16 bg-white border-b-4 border-black flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-yellow-400 border-2 border-black rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-2xl">🕹️</span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-black tracking-tight uppercase">Grid Escape</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-6 mr-4">
             <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase text-indigo-400 leading-none">Strength</span>
                <div className="flex items-center gap-1">
                   <Shield className="w-3 h-3 text-pink-500" />
                   <span className="text-lg font-black">{game.player.strength}</span>
                </div>
             </div>
             <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase text-indigo-400 leading-none">Speed</span>
                <div className="flex items-center gap-1">
                   <Activity className="w-3 h-3 text-lime-600" />
                   <span className="text-lg font-black">{game.player.speed}</span>
                </div>
             </div>
          </div>

          <button 
            onClick={resetGame}
            className="bg-pink-500 hover:bg-pink-600 text-white font-black py-2 px-6 rounded-full border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 active:translate-y-1 active:shadow-none transition-all text-xs"
          >
            <RefreshCcw className="w-4 h-4" /> RESET
          </button>
        </div>
      </header>

      <div className="w-full flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Sidebar: Stats & Info */}
        <aside className="w-full lg:w-72 bg-white border-b-4 lg:border-b-0 lg:border-r-4 border-black p-6 flex flex-col gap-6 overflow-y-auto shrink-0">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-4 px-2">Vitals & Gear</h2>
            <div className="space-y-4 px-2">
              <div className="space-y-1">
                <label className="text-[10px] font-black flex justify-between uppercase">Player Strength <span>{game.player.strength}</span></label>
                <div className="h-4 bg-indigo-50 border-2 border-black rounded-full overflow-hidden">
                  <motion.div 
                    key={`strength-${game.player.strength}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, Math.max(0, game.player.strength))}%` }}
                    className="h-full bg-yellow-400" 
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black flex justify-between uppercase">Current Speed <span>{game.player.speed}</span></label>
                <div className="h-4 bg-indigo-50 border-2 border-black rounded-full overflow-hidden">
                  <motion.div 
                    key={`speed-${game.player.speed}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${game.player.speed * 50}%` }}
                    className="h-full bg-pink-500" 
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <h2 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-2 px-2 flex justify-between items-center">
              Skill Tree
              <span className="bg-yellow-400 text-black px-2 py-0.5 rounded-full text-[8px] font-black">{game.player.skillPoints} SP</span>
            </h2>
            <button 
              onClick={() => setShowSkillTree(true)}
              className="w-full bg-white border-2 border-black p-3 rounded-xl flex items-center justify-between gap-2 font-black text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] hover:bg-indigo-50 transition-colors uppercase tracking-widest"
            >
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                View Skills
              </div>
              <span className="opacity-30 text-[8px]">{game.player.unlockedSkills.length} Unlocked</span>
            </button>
          </div>

          <div className="mt-4">
            <h2 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-2 px-2">Current Position</h2>
            <div className="bg-indigo-50 border-2 border-black p-4 rounded-2xl flex items-center justify-center gap-2 font-black text-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
              <span className="text-indigo-300">[</span>
              {playerPos[0]}, {playerPos[1]}
              <span className="text-indigo-300">]</span>
            </div>
          </div>

          <div className="mt-auto hidden lg:block">
            <div className="bg-orange-100 border-2 border-black p-4 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)]">
              <p className="text-[10px] font-black text-orange-800 leading-tight uppercase tracking-tighter">
                Tip: reaching the center [5,5] activates extraction protocol. watch out for high enemy density!
              </p>
            </div>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 bg-sky-300 relative flex flex-col p-4 md:p-8 overflow-y-auto">
          {/* Game Stage */}
          <div className="flex-1 flex flex-col items-center justify-center gap-8 min-h-[600px]">
            <div 
              className="grid gap-0 bg-white p-1 rounded-xl border-4 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,0.15)] overflow-hidden"
              style={{ 
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                width: "min(90vw, 600px)",
                aspectRatio: "1/1"
              }}
            >
              {game.grid.map((row, r) => 
                row.map((cell, c) => {
                  const isPlayer = cell.player !== null;
                  const isDest = cell.isDestination;
                  const hasEnemy = cell.enemies.length > 0;
                  const hasItem = cell.item !== null;

                  return (
                    <div 
                      key={`${r}-${c}`}
                      className={`
                        aspect-square flex items-center justify-center relative border border-indigo-100
                        ${isPlayer ? "bg-yellow-100 z-10" : "bg-white"}
                        ${isDest ? "bg-yellow-400/30" : ""}
                        transition-all duration-300
                      `}
                    >
                      {isDest && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-40">
                             <Trophy className="w-full h-full p-2 text-yellow-600" />
                        </div>
                      )}
                      
                      {!isPlayer && (
                        <AnimatePresence>
                          {cell.enemies.length > 0 && (
                            <motion.div 
                              key={`enemies-${r}-${c}`}
                              initial={{ scale: 0, opacity: 0, rotate: -45 }}
                              animate={{ 
                                scale: 1, 
                                opacity: 1, 
                                rotate: 0,
                                x: [0, -1, 1, -1, 0],
                                y: [0, 1, -1, 1, 0]
                              }}
                              exit={{ scale: 1.5, opacity: 0, filter: "brightness(2)" }}
                              transition={{ 
                                duration: 0.3,
                                x: { repeat: Infinity, duration: 2, ease: "linear" },
                                y: { repeat: Infinity, duration: 2.5, ease: "linear" }
                              }}
                              className="absolute inset-0 flex items-center justify-center pointer-events-none"
                            >
                              <div className="relative group">
                                <Skull className="w-5 h-5 text-red-500 drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]" />
                                <span className="absolute -top-3 -right-3 text-[10px] bg-black text-white font-black px-1 rounded border border-white">
                                  {cell.enemies.length}
                                </span>
                              </div>
                            </motion.div>
                          )}
                          {cell.item && (
                            <motion.div 
                              key={`item-${r}-${c}`}
                              initial={{ scale: 0, y: 10, opacity: 0 }}
                              animate={{ 
                                scale: 1, 
                                y: [0, -6, 0], 
                                opacity: 1,
                                rotate: [0, 5, -5, 0]
                              }}
                              exit={{ scale: 2, opacity: 0, y: -20 }}
                              transition={{ 
                                duration: 0.4,
                                y: { repeat: Infinity, duration: 3, ease: "easeInOut" },
                                rotate: { repeat: Infinity, duration: 4, ease: "easeInOut" }
                              }}
                              className="absolute inset-0 flex items-center justify-center pointer-events-none"
                            >
                              {cell.item.type === ItemType.StrengthElixir && <Flask className="w-6 h-6 text-indigo-600 drop-shadow-[2px_2px_0px_rgba(255,255,255,1)]" />}
                              {cell.item.type === ItemType.SpeedPotion && <Zap className="w-6 h-6 text-green-500 drop-shadow-[2px_2px_0px_rgba(255,255,255,1)]" />}
                              {cell.item.type === ItemType.SpeedPoison && <Biohazard className="w-6 h-6 text-purple-600 drop-shadow-[2px_2px_0px_rgba(255,255,255,1)]" />}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      )}

                      {isPlayer && (
                        <motion.div 
                          layoutId="player"
                          className="relative z-20"
                        >
                          <motion.div 
                            key={`player-icon-${lastAction}`}
                            initial={{ scale: 0.8, rotate: -10 }}
                            animate={{ scale: 1, rotate: 0 }}
                            className="bg-lime-400 border-2 border-black p-1 rounded-lg shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] translate-y-[-2px]"
                          >
                            <User className="w-6 h-6 text-black" />
                          </motion.div>
                        </motion.div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Controls Palette */}
            <div className="bg-white border-4 border-black p-6 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-wrap justify-center gap-6 items-center">
              <div className="grid grid-cols-3 gap-3">
                <div />
                <ControlBtn onClick={() => handleMove("u")} icon={<ChevronUp />} label="UP" color="bg-indigo-400" />
                <div />
                <ControlBtn onClick={() => handleMove("l")} icon={<ChevronLeft />} label="LEFT" color="bg-indigo-400" />
                <ControlBtn onClick={() => handleMove("n")} icon={<Activity />} label="WAIT" color="bg-lime-400" />
                <ControlBtn onClick={() => handleMove("r")} icon={<ChevronRight />} label="RIGHT" color="bg-indigo-400" />
                <div />
                <ControlBtn onClick={() => handleMove("d")} icon={<ChevronDown />} label="DOWN" color="bg-indigo-400" />
                <div />
              </div>
              
              <div className="hidden md:block w-px h-24 bg-black/10 mx-4" />

              <div className="flex flex-col gap-2 max-w-[150px]">
                  <span className="text-[10px] font-black uppercase text-indigo-400 mb-1">D-PAD Controls</span>
                  <p className="text-[9px] font-bold opacity-60 leading-tight uppercase">
                    Use arrow keys or onscreen buttons to navigate. Space for wait turn.
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                     <span className="w-3 h-3 rounded-full bg-lime-400 border border-black" />
                     <span className="text-[9px] font-black uppercase tracking-widest">Active Link</span>
                  </div>
              </div>
            </div>
          </div>
        </main>

        {/* Right Sidebar: Logs & Settings */}
        <aside className="w-full lg:w-80 bg-indigo-50 border-t-4 lg:border-t-0 lg:border-l-4 border-black flex flex-col h-[600px] lg:h-auto overflow-hidden shrink-0">
          <div className="p-4 border-b-2 border-black bg-indigo-100 flex items-center justify-between">
             <h2 className="text-sm font-black italic uppercase flex items-center gap-2">
               <Terminal className="w-4 h-4" /> Scanner_Output
             </h2>
             <span className="text-[10px] font-black bg-indigo-600 text-white px-2 py-0.5 rounded uppercase">Live</span>
          </div>
          
          <div className="p-4 space-y-4 border-b-2 border-black">
             <div className="bg-white border-2 border-black p-3 rounded-xl border-b-4 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                   <span className="text-[10px] font-black uppercase">Local Hostiles</span>
                   <motion.span 
                    key={`hostiles-${enemyCountInCell}`}
                    initial={{ scale: 1.5, color: "#ef4444" }}
                    animate={{ scale: 1, color: enemyCountInCell > 0 ? "#ef4444" : "#65a30d" }}
                    className="text-xs font-black"
                   >
                     {enemyCountInCell} Entities
                   </motion.span>
                </div>
                <div className="h-2 bg-indigo-50 rounded-full overflow-hidden">
                   <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, enemyCountInCell * 10)}%` }}
                    className="h-full bg-red-500" 
                   />
                </div>
             </div>
             
             {currentCell.isDestination && (
                <div className="bg-yellow-400 border-2 border-black p-3 rounded-xl border-b-4 text-center">
                   <span className="text-[10px] font-black uppercase italic animate-bounce block">Extraction Point Active</span>
                </div>
             )}
          </div>

          <div className="flex-1 bg-white p-4 overflow-y-auto font-mono text-[10px] leading-relaxed">
            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {game.logs.map((log, i) => (
                  <motion.div 
                    key={`${i}-${log}`} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex gap-3 group"
                  >
                    <span className="font-black text-indigo-300 shrink-0">#{i.toString().padStart(2, '0')}</span>
                    <span className="font-bold text-indigo-900 group-last:text-pink-600 transition-colors uppercase tracking-tight">{log}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={logEndRef} />
            </div>
          </div>

          <AnimatePresence>
            {showSkillTree && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-indigo-900/80 backdrop-blur-md flex items-center justify-center p-6"
              >
                <motion.div 
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="bg-white border-4 border-black p-8 rounded-3xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] max-w-2xl w-full relative"
                >
                  <button 
                    onClick={() => setShowSkillTree(false)}
                    className="absolute top-4 right-4 p-2 hover:bg-indigo-50 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>

                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-16 h-16 bg-yellow-400 border-4 border-black rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                       <Star className="w-8 h-8 text-black" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-black uppercase tracking-tighter">Skill Repository</h2>
                      <p className="text-sm font-bold opacity-60 uppercase">Available Points: <span className="text-indigo-600 underline font-black">{game.player.skillPoints} SP</span></p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {SKILLS.map((skill) => {
                      const isUnlocked = game.player.unlockedSkills.includes(skill.type);
                      const canAfford = game.player.skillPoints >= skill.cost;
                      
                      return (
                        <div 
                          key={skill.type}
                          className={`
                            border-2 border-black p-4 rounded-2xl border-b-4 flex flex-col gap-2 transition-all
                            ${isUnlocked ? "bg-green-50 border-green-600" : "bg-indigo-50"}
                            ${!isUnlocked && !canAfford ? "opacity-50 grayscale" : ""}
                          `}
                        >
                          <div className="flex justify-between items-start">
                             <div className="p-2 bg-white border-2 border-black rounded-lg">
                                {skill.icon === "Swords" && <Swords className="w-5 h-5" />}
                                {skill.icon === "Layers" && <Layers className="w-5 h-5" />}
                                {skill.icon === "Wind" && <Wind className="w-5 h-5" />}
                                {skill.icon === "Search" && <Search className="w-5 h-5" />}
                             </div>
                             <span className="text-[10px] font-black uppercase bg-white border border-black px-2 py-0.5 rounded">{skill.cost} SP</span>
                          </div>
                          <h3 className="font-black uppercase tracking-tight text-sm mt-2">{skill.type}</h3>
                          <p className="text-[10px] font-bold opacity-70 leading-snug uppercase tracking-tighter">{skill.description}</p>
                          
                          <button 
                            disabled={isUnlocked || !canAfford}
                            onClick={() => handleUnlockSkill(skill)}
                            className={`
                              mt-4 w-full py-2 rounded-xl font-black uppercase text-[10px] tracking-widest border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all
                              ${isUnlocked ? "bg-green-400 cursor-default" : canAfford ? "bg-yellow-400 hover:bg-yellow-500" : "bg-zinc-200 cursor-not-allowed"}
                            `}
                          >
                            {isUnlocked ? "Unlocked" : canAfford ? "Unlock Skill" : `Need ${skill.cost} SP`}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-8 pt-6 border-t-2 border-indigo-100 flex justify-end">
                    <button 
                      onClick={() => setShowSkillTree(false)}
                      className="px-8 py-3 bg-black text-white font-black uppercase text-xs tracking-widest rounded-xl hover:bg-zinc-800 transition-all border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]"
                    >
                      Return to Mission
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {game.isGameOver() && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
              >
                <div className="bg-white border-4 border-black p-8 rounded-3xl shadow-[12px_12px_0px_0px_rgba(244,63,94,1)] text-center max-w-sm w-full">
                  <div className="w-16 h-16 bg-red-100 border-2 border-black rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Skull className="w-8 h-8 text-rose-600" />
                  </div>
                  <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">Game Over</h2>
                  <p className="text-sm font-bold opacity-60 uppercase mb-8 leading-tight">Strength depleted. Mission aborted. Reinforce and retry.</p>
                  <button 
                    onClick={resetGame}
                    className="w-full py-4 bg-black text-white font-black uppercase text-sm tracking-widest rounded-xl hover:bg-zinc-800 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </motion.div>
            )}
            {game.isWin() && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 z-50 bg-indigo-900/40 backdrop-blur-sm flex items-center justify-center p-6"
              >
                <div className="bg-white border-4 border-black p-8 rounded-3xl shadow-[12px_12px_0px_0px_rgba(234,179,8,1)] text-center max-w-sm w-full">
                  <div className="w-16 h-16 bg-yellow-100 border-2 border-black rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Trophy className="w-8 h-8 text-yellow-600" />
                  </div>
                  <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">Extraction!</h2>
                  <p className="text-sm font-bold opacity-60 uppercase mb-8 leading-tight">Objective secured. Grid escape protocol complete.</p>
                  <button 
                    onClick={resetGame}
                    className="w-full py-4 bg-lime-400 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-black font-black uppercase text-sm tracking-widest rounded-xl active:translate-y-1 active:shadow-none transition-all"
                  >
                    Play Again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
}

function ControlBtn({ onClick, icon, label, color = "bg-white" }: { onClick: () => void, icon: React.ReactNode, label: string, color?: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-14 h-14 flex flex-col items-center justify-center ${color} border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none transition-all group`}
      title={label}
    >
      <div className="group-active:scale-90 transition-transform">
        {React.cloneElement(icon as React.ReactElement, { className: "w-6 h-6" })}
      </div>
      <span className="text-[7px] font-black uppercase mt-0.5">{label}</span>
    </button>
  );
}

