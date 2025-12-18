import React, { useState } from 'react';
import type { User, HunterStats, SyllabusEntry, MoodEntry } from '../types';
import { RANK_THRESHOLDS, SEEDED_GUILDS, getRankForXp, SEEDED_MISSIONS } from '../constants';
import QuizGenerator from './QuizGenerator';
import { StarIcon, MissionIcon, EditIcon, FlashlightIcon, CheckCircleIcon } from './Icons';
import StatHexagon from './StatHexagon';
import ManaRecovery from './ManaRecovery';
import SyllabusTracker from './SyllabusTracker';
import BrainDump from './BrainDump';
import { parseSyllabusToTimeline } from '../services/geminiService';
import type { View } from '../App';

interface DashboardProps {
  user: User;
  addXp: (amount: number, details: string[]) => void;
  setActiveView: (view: View) => void;
  onEditProfile: () => void;
  onManaRecovered: () => void;
  isDungeonBreak: boolean;
  isLoadshedding: boolean;
  toggleLoadshedding: () => void;
  onExtractShadow: (title: string, content: string) => void;
  onSaveSyllabus: (syllabus: SyllabusEntry) => void;
  onSaveMood: (mood: MoodEntry) => void;
}

// Helper components...
const ProgressBar: React.FC<{ currentXp: number }> = ({ currentXp }) => {
  const currentRankInfo = getRankForXp(currentXp);
  const nextRankIndex = RANK_THRESHOLDS.findIndex(r => r.rank === currentRankInfo.rank) + 1;
  const nextRankInfo = nextRankIndex < RANK_THRESHOLDS.length ? RANK_THRESHOLDS[nextRankIndex] : null;

  const xpInCurrentRank = currentXp - currentRankInfo.minXp;
  const xpForNextRank = nextRankInfo ? nextRankInfo.minXp - currentRankInfo.minXp : xpInCurrentRank;
  
  const progressPercentage = nextRankInfo ? (xpInCurrentRank / xpForNextRank) * 100 : 100;

  return (
    <div className="font-hud">
      <div className="flex justify-between items-center mb-1 text-xs tracking-wider text-[#00F0FF]">
        <span>LEVEL: {currentRankInfo.rank.toUpperCase()}</span>
        <span>{nextRankInfo ? `NEXT: ${nextRankInfo.rank.toUpperCase()}` : 'MAX LEVEL'}</span>
      </div>
      <div className="w-full bg-[#1a1a1a] h-2 relative overflow-hidden skew-x-[-20deg] border border-[#333]">
        <div 
          className="bg-[#00F0FF] h-full transition-all duration-500 ease-out shadow-[0_0_10px_#00F0FF]"
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>
      <div className="text-right mt-1 text-[10px] text-gray-500">
        {nextRankInfo ? `${currentXp.toLocaleString()} / ${nextRankInfo.minXp.toLocaleString()} XP` : `${currentXp.toLocaleString()} XP`}
      </div>
    </div>
  );
};

interface UserProfileCardProps {
    user: User;
    onEdit: () => void;
    onStatClick: (stat: keyof HunterStats) => void;
}

const UserProfileCard: React.FC<UserProfileCardProps> = ({ user, onEdit, onStatClick }) => {
    const rankInfo = getRankForXp(user.xp_total);
    const Icon = rankInfo.icon;
    
    // Hunter Card Style
    const borderColor = rankInfo.rank === 'Chancellor\'s Elite' || rankInfo.rank === 'Dean\'s List' 
        ? rankInfo.color.replace('text-', 'border-') 
        : 'border-gray-700';

    return (
        <div className={`relative bg-[#121212]/90 backdrop-blur-md p-6 border ${borderColor} shadow-2xl overflow-hidden group`}>
             {/* Glowing border effect for high ranks */}
             <div className="absolute inset-0 pointer-events-none opacity-20" style={{ boxShadow: `inset 0 0 50px ${rankInfo.glowColor}` }}></div>
             
             <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                <div className="relative">
                    <img 
                        className="w-32 h-32 object-cover border-2 border-[#333]" 
                        src={user.avatar} 
                        alt={user.displayName}
                        style={{ clipPath: "polygon(10% 0, 100% 0, 100% 90%, 90% 100%, 0 100%, 0 10%)" }}
                     />
                     <div className="absolute -bottom-3 -right-3 bg-[#050505] p-1 border border-[#333]">
                         <Icon className={`w-8 h-8 ${rankInfo.color}`} />
                     </div>
                </div>

                <div className="flex-grow text-center md:text-left space-y-1">
                    <div className="flex items-center justify-center md:justify-start gap-2">
                         <h1 className="text-3xl font-bold text-white font-hud tracking-wide">{user.displayName}</h1>
                         <button onClick={onEdit} className="text-gray-600 hover:text-[#00F0FF] transition-colors"><EditIcon className="w-4 h-4"/></button>
                    </div>
                    <p className={`text-sm font-bold tracking-widest uppercase ${rankInfo.color}`}>{user.rank} CLASS</p>
                    <p className="text-gray-400 text-sm">{user.degree_name}</p>
                    <p className="text-gray-500 text-xs uppercase">{user.university} • {user.faculty}</p>
                    
                    <div className="pt-4 max-w-md">
                        <ProgressBar currentXp={user.xp_total} />
                    </div>
                </div>

                {/* Stats Radar */}
                <div className="hidden md:block">
                     <StatHexagon stats={user.stats} color={rankInfo.glowColor} onStatClick={onStatClick} />
                </div>
            </div>
            
            {/* Corner Deco */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#00F0FF]"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#00F0FF]"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#00F0FF]"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#00F0FF]"></div>
        </div>
    );
};

const ActiveMissionCard: React.FC<{ user: User; setActiveView: (view: View) => void }> = ({ user, setActiveView }) => {
    const guild = SEEDED_GUILDS.find(g => g.id === user.guildId);
    const mission = SEEDED_MISSIONS.find(m => m.id === guild?.activeMissionId);

    if (!guild || !mission) {
        return (
            <div className="bg-[#121212]/80 border border-dashed border-gray-700 p-6 flex flex-col justify-center items-center text-center h-full">
                <MissionIcon className="w-8 h-8 text-gray-600 mb-2"/>
                <h3 className="font-hud text-gray-400">NO ACTIVE GATE</h3>
                <p className="text-xs text-gray-600 mt-1">Join a Guild to enter Dungeons.</p>
            </div>
        );
    }
    
    const mainGoal = mission.goals[0];
    const progress = (mainGoal.current / mainGoal.target) * 100;

    return (
        <div className="bg-gradient-to-br from-[#121212] to-[#1a1a1a] p-6 border-l-4 border-[#9D00FF] shadow-lg relative overflow-hidden">
             <div className="absolute right-0 top-0 text-[#9D00FF] opacity-10 transform translate-x-1/3 -translate-y-1/3">
                 <MissionIcon className="w-40 h-40" />
             </div>
             
             <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-hud text-[#9D00FF] animate-pulse">ACTIVE GATE DETECTED</h2>
                    <span className="text-[10px] bg-[#9D00FF]/20 text-[#9D00FF] px-2 py-0.5 border border-[#9D00FF]">S-RANK</span>
                </div>
                <p className="font-bold text-white text-xl">{mission.title}</p>
                <p className="text-sm text-gray-400 mt-1 mb-4">{mainGoal.description}</p>
                
                <div className="flex justify-between text-xs text-gray-400 mb-1 font-mono">
                    <span>CLEAR PROGRESS</span>
                    <span>{progress.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-black h-1.5">
                    <div className="bg-[#9D00FF] h-1.5 shadow-[0_0_10px_#9D00FF]" style={{width: `${progress}%`}}></div>
                </div>
            </div>
        </div>
    );
};

// Stat Descriptions for the Popup
const STAT_INFO: Record<string, { title: string; desc: string; benefit: string }> = {
    focus: { title: "FOCUS", desc: "Mental endurance and concentration.", benefit: "Increases Mana Recovery speed and timer efficiency." },
    logic: { title: "LOGIC", desc: "Problem solving and critical thinking.", benefit: "Boosts XP from Science and Engineering dungeons." },
    memory: { title: "MEMORY", desc: "Information retention and recall.", benefit: "Essential for Medicine and Law exams." },
    speed: { title: "SPEED", desc: "Reaction time and processing speed.", benefit: "Provides score multipliers for fast quiz answers." },
    accuracy: { title: "ACCURACY", desc: "Precision and attention to detail.", benefit: "Reduces penalties for incorrect answers." }
};

const Dashboard: React.FC<DashboardProps> = ({ user, addXp, setActiveView, onEditProfile, onManaRecovered, isDungeonBreak, isLoadshedding, toggleLoadshedding, onExtractShadow, onSaveSyllabus, onSaveMood }) => {
  const [selectedStat, setSelectedStat] = useState<keyof HunterStats | null>(null);

  const handleStatClick = (stat: keyof HunterStats) => {
    setSelectedStat(stat);
  };

  const closeStatModal = () => {
    setSelectedStat(null);
  };

  const handleSyllabusUpload = async () => {
      // Simulation of file upload/text extraction
      const mockSyllabusText = "Module: COMS3003. Topics: Dynamic Programming due 2024-03-01. Graph Theory due 2024-05-15. Final Exam 2024-11-15.";
      const parsed = await parseSyllabusToTimeline(mockSyllabusText);
      onSaveSyllabus(parsed);
      alert("Syllabus parsed. Doom Bar initialized.");
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto relative">
        {/* Stat Analysis Modal */}
        {selectedStat && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={closeStatModal}>
                <div className="bg-[#050505] border-2 border-[#00F0FF] p-6 max-w-sm w-full relative shadow-[0_0_20px_rgba(0,240,255,0.3)]" onClick={e => e.stopPropagation()}>
                    <div className="absolute top-0 left-0 bg-[#00F0FF] text-black text-[10px] font-bold px-2 py-0.5">SYSTEM ANALYSIS</div>
                    <button onClick={closeStatModal} className="absolute top-2 right-2 text-[#00F0FF] hover:text-white"><CheckCircleIcon className="w-6 h-6"/></button>
                    
                    <h3 className="text-2xl font-hud text-white mt-4 mb-1">{STAT_INFO[selectedStat].title}</h3>
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-4xl font-mono text-[#00F0FF]">{user.stats[selectedStat]}</span>
                        <span className="text-xs text-gray-500 uppercase tracking-widest">/ 100 PTS</span>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="bg-[#111] p-3 border-l-2 border-gray-700">
                            <p className="text-[10px] text-gray-500 uppercase mb-1">Description</p>
                            <p className="text-sm text-gray-300">{STAT_INFO[selectedStat].desc}</p>
                        </div>
                        <div className="bg-[#111] p-3 border-l-2 border-[#00F0FF]">
                            <p className="text-[10px] text-[#00F0FF] uppercase mb-1">Passive Effect</p>
                            <p className="text-sm text-white">{STAT_INFO[selectedStat].benefit}</p>
                        </div>
                    </div>

                    <div className="mt-6 text-center">
                        <p className="text-[10px] text-gray-500 font-mono animate-pulse">Complete Dungeons to improve this stat.</p>
                    </div>
                </div>
            </div>
        )}

        {/* Alerts / Events */}
        {isDungeonBreak && (
             <div className="bg-red-900/20 border border-red-600 p-4 text-center animate-pulse">
                <h2 className="text-red-500 font-hud font-bold text-xl tracking-widest">⚠️ DUNGEON BREAK IN PROGRESS</h2>
                <p className="text-red-300 text-sm">Exam Season detected. All XP Rewards doubled.</p>
            </div>
        )}
        
        {/* Loadshedding Toggle (Simulation) */}
        <div className="flex justify-end">
            <button 
                onClick={toggleLoadshedding} 
                className={`flex items-center gap-2 px-3 py-1 rounded text-xs border transition-colors ${isLoadshedding ? 'bg-yellow-900/30 border-yellow-600 text-yellow-500' : 'bg-gray-800 border-gray-700 text-gray-400'}`}
            >
                <FlashlightIcon className="w-3 h-3"/>
                {isLoadshedding ? 'LOADSHEDDING ACTIVE' : 'POWER ON'}
            </button>
        </div>

      <UserProfileCard user={user} onEdit={onEditProfile} onStatClick={handleStatClick} />
      
      <div className="md:hidden flex justify-center bg-[#121212] p-4 border border-gray-800">
          <StatHexagon stats={user.stats} color="#00F0FF" onStatClick={handleStatClick} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#121212] p-6 border border-gray-800">
           <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-hud text-[#00F0FF]">STATUS</h2>
                {user.is_fatigued && <span className="text-red-500 text-xs border border-red-500 px-2 py-1">FATIGUED</span>}
           </div>
           
           <div className="grid grid-cols-3 gap-4">
                <div className="bg-[#0a0a0a] p-3 border-l-2 border-gray-700">
                    <p className="text-xs text-gray-500">GOLD</p>
                    <p className="text-xl font-mono text-yellow-500">{user.gold_coins.toLocaleString()}</p>
                </div>
                 <div className="bg-[#0a0a0a] p-3 border-l-2 border-gray-700">
                    <p className="text-xs text-gray-500">STREAK</p>
                    <p className="text-xl font-mono text-green-500">{user.streak} DAYS</p>
                </div>
                <div className="bg-[#0a0a0a] p-3 border-l-2 border-gray-700">
                    <p className="text-xs text-gray-500">MANA</p>
                    <p className="text-xl font-mono text-blue-500">{user.mana_crystals || 0}</p>
                </div>
           </div>
        </div>
        <ActiveMissionCard user={user} setActiveView={setActiveView} />
      </div>

      {/* NEW WIDGET ROW: Syllabus & Brain Dump */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SyllabusTracker syllabus={user.syllabusProgress[0]} onUploadClick={handleSyllabusUpload} />
          <BrainDump onSaveMood={onSaveMood} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
             <QuizGenerator 
                addXp={addXp} 
                enrolledModules={user.enrolledModules} 
                isDungeonBreak={isDungeonBreak} 
                isLoadshedding={isLoadshedding}
                onExtractShadow={onExtractShadow} 
             />
        </div>
        <div>
            <ManaRecovery onComplete={onManaRecovered} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;