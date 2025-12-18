import React, { useEffect, useState } from 'react';
import type { Rank } from '../types';
import { RANK_THRESHOLDS } from '../constants';

// A simple confetti component without external libraries
const ConfettiPiece: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
  <div className="absolute w-2 h-2" style={style}></div>
);

const Confetti: React.FC = () => {
    const [pieces, setPieces] = useState<React.CSSProperties[]>([]);

    useEffect(() => {
        const newPieces = Array.from({ length: 100 }).map(() => ({
            left: `${Math.random() * 100}%`,
            top: `${-20 + Math.random() * -80}%`,
            transform: `rotate(${Math.random() * 360}deg)`,
            backgroundColor: ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800'][Math.floor(Math.random() * 15)],
            animation: `fall ${2 + Math.random() * 3}s linear forwards`,
            opacity: 0
        }));
        setPieces(newPieces);
    }, []);

    return (
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
             <style>{`
                @keyframes fall {
                    to {
                        transform: translateY(100vh) rotate(720deg);
                        opacity: 1;
                    }
                }
            `}</style>
            {pieces.map((style, index) => <ConfettiPiece key={index} style={style} />)}
        </div>
    );
};

interface LevelUpModalProps {
  newRank: Rank;
  onClose: () => void;
}

const LevelUpModal: React.FC<LevelUpModalProps> = ({ newRank, onClose }) => {
  const rankInfo = RANK_THRESHOLDS.find(r => r.rank === newRank);
  
  if (!rankInfo) return null;
  const RankIcon = rankInfo.icon;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <Confetti />
      <div className="relative bg-gray-800 border-2 border-indigo-500 rounded-2xl shadow-2xl w-full max-w-md text-center p-8 transform transition-all scale-95 animate-enter">
        <style>{`
            @keyframes enter {
                from { opacity: 0; transform: scale(0.9); }
                to { opacity: 1; transform: scale(1); }
            }
        `}</style>
        <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-400 mb-2">RANK UP!</h2>
        <p className="text-3xl font-extrabold text-white mb-4">You have achieved the rank of</p>
        <div className="mb-6 inline-flex flex-col items-center justify-center gap-3">
           <RankIcon className={`w-24 h-24 ${rankInfo.color}`} />
           <span className={`text-4xl font-bold ${rankInfo.color}`}>{newRank}</span>
        </div>
        <p className="text-gray-300 mb-8">Your dedication is paying off. Keep climbing—every small study session is XP for your future!</p>
        <button 
          onClick={onClose}
          className="w-full px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-800"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default LevelUpModal;
