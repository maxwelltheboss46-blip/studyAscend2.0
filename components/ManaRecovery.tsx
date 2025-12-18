import React, { useState, useEffect } from 'react';
import { TimerIcon } from './Icons';

interface ManaRecoveryProps {
    onComplete: () => void;
}

const ManaRecovery: React.FC<ManaRecoveryProps> = ({ onComplete }) => {
    const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
    const [isActive, setIsActive] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | null = null;

        // Anti-Cheat: Detect Tab Switching
        const handleVisibilityChange = () => {
            if (document.hidden && isActive && !isCompleted) {
                setFailed(true);
                setIsActive(false);
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);

        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            if (isActive) {
                setIsCompleted(true);
                setIsActive(false);
                onComplete();
            }
            if (interval) clearInterval(interval);
        }
        return () => {
            if (interval) clearInterval(interval);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [isActive, timeLeft, onComplete, isCompleted]);

    const toggleTimer = () => {
        if (failed) {
            resetTimer(); // Reset state first if recovering from failure
            return;
        }
        setIsActive(!isActive);
    };

    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(25 * 60);
        setIsCompleted(false);
        setFailed(false);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const progress = ((25 * 60 - timeLeft) / (25 * 60)) * 100;

    return (
        <div className={`bg-[#121212] border rounded-xl p-6 shadow-lg text-center relative overflow-hidden transition-colors duration-300 ${failed ? 'border-red-600 bg-red-900/10' : 'border-gray-800'}`}>
             {isActive && !failed && (
                 <div className="absolute inset-0 bg-blue-500/5 animate-pulse z-0 pointer-events-none"></div>
             )}
            <div className="relative z-10">
                <div className="flex items-center justify-center gap-2 mb-4">
                    <TimerIcon className={`w-6 h-6 ${failed ? 'text-red-500' : 'text-blue-400'}`} />
                    <h2 className={`text-xl font-hud font-bold ${failed ? 'text-red-500' : 'text-white'}`}>
                        {failed ? "MEDITATION BROKEN" : "MANA RECOVERY"}
                    </h2>
                </div>
                
                <p className="text-gray-400 text-sm mb-6">
                    {failed 
                        ? "You left the zone. Concentration lost." 
                        : isActive 
                            ? "Focusing energy... Do not leave this tab." 
                            : "Meditate for 25 minutes to recover mental mana."}
                </p>

                <div className="relative w-48 h-48 mx-auto mb-8 flex items-center justify-center">
                    {/* Ring Background */}
                    <div className={`absolute inset-0 rounded-full border-4 ${failed ? 'border-red-900' : 'border-gray-800'}`}></div>
                     {/* Progress Ring */}
                    <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                         <circle
                            cx="96"
                            cy="96"
                            r="90"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="transparent"
                            className={`${failed ? 'text-red-600' : 'text-blue-500'} transition-all duration-1000`}
                            strokeDasharray={565}
                            strokeDashoffset={565 - (565 * progress) / 100}
                         />
                    </svg>

                    <div className={`text-4xl font-mono font-bold z-10 ${failed ? 'text-red-500' : 'text-white'}`}>
                        {isCompleted ? "DONE" : formatTime(timeLeft)}
                    </div>
                </div>

                {isCompleted ? (
                     <div className="mb-4">
                        <p className="text-blue-400 font-bold mb-2">RECOVERY COMPLETE</p>
                        <p className="text-sm text-gray-500">+50 XP • +10 Mana Crystals</p>
                        <button 
                            onClick={resetTimer}
                            className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold transition-colors"
                        >
                            RESET
                        </button>
                     </div>
                ) : (
                    <div className="flex justify-center gap-4">
                        {!failed ? (
                            <button
                                onClick={toggleTimer}
                                className={`px-8 py-3 rounded font-hud font-bold tracking-widest transition-all ${isActive ? 'bg-red-500/20 text-red-400 border border-red-500 hover:bg-red-500/30' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                            >
                                {isActive ? 'STOP' : 'BEGIN'}
                            </button>
                        ) : (
                             <button
                                onClick={resetTimer}
                                className="px-8 py-3 rounded font-hud font-bold tracking-widest transition-all bg-red-600 text-white hover:bg-red-700"
                            >
                                RETRY
                            </button>
                        )}
                        
                        {!isActive && timeLeft !== 25 * 60 && !failed && (
                             <button
                                onClick={resetTimer}
                                className="px-4 py-3 rounded border border-gray-600 text-gray-400 hover:text-white hover:border-gray-500"
                            >
                                RESET
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManaRecovery;