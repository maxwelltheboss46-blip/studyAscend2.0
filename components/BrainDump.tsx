import React, { useState } from 'react';
import { BrainIcon } from './Icons';
import type { MoodEntry } from '../types';

interface BrainDumpProps {
    onSaveMood: (mood: MoodEntry) => void;
}

const MOODS: { label: MoodEntry['mood']; emoji: string; color: string }[] = [
    { label: 'Terrible', emoji: '💀', color: 'bg-red-900/50 border-red-700' },
    { label: 'Bad', emoji: '☁️', color: 'bg-orange-900/50 border-orange-700' },
    { label: 'Neutral', emoji: '😐', color: 'bg-gray-800 border-gray-600' },
    { label: 'Good', emoji: '⚡', color: 'bg-blue-900/50 border-blue-700' },
    { label: 'Amazing', emoji: '🔥', color: 'bg-green-900/50 border-green-700' },
];

const BrainDump: React.FC<BrainDumpProps> = ({ onSaveMood }) => {
    const [selectedMood, setSelectedMood] = useState<MoodEntry['mood'] | null>(null);
    const [note, setNote] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = () => {
        if (selectedMood) {
            onSaveMood({
                date: new Date().toISOString(),
                mood: selectedMood,
                note
            });
            setSubmitted(true);
        }
    };

    if (submitted) {
         return (
            <div className="bg-[#121212] border border-gray-800 p-6 h-full flex flex-col items-center justify-center text-center">
                <BrainIcon className="w-8 h-8 text-[#00F0FF] mb-2 animate-pulse" />
                <h3 className="text-white font-hud mb-1">MENTAL STATE LOGGED</h3>
                <p className="text-xs text-gray-500">Recovery initiated. +10 Focus.</p>
                <button onClick={() => setSubmitted(false)} className="mt-4 text-[10px] text-gray-600 hover:text-white">Undo</button>
            </div>
        );
    }

    return (
        <div className="bg-[#121212] border border-gray-800 p-6 h-full">
            <div className="flex items-center gap-2 mb-4">
                <BrainIcon className="w-5 h-5 text-purple-400" />
                <h3 className="text-white font-hud text-sm">BRAIN DUMP</h3>
            </div>
            
            <p className="text-xs text-gray-500 mb-4">Daily Check-in: Status Report</p>
            
            <div className="flex justify-between mb-4">
                {MOODS.map(m => (
                    <button
                        key={m.label}
                        onClick={() => setSelectedMood(m.label)}
                        className={`w-8 h-8 flex items-center justify-center rounded border transition-all ${selectedMood === m.label ? `${m.color} scale-110 shadow-lg` : 'border-transparent hover:bg-gray-800'}`}
                        title={m.label}
                    >
                        {m.emoji}
                    </button>
                ))}
            </div>

            <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Vent system initialized..."
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded p-2 text-xs text-white h-20 mb-3 focus:border-purple-500 outline-none"
            />
            
            <button 
                onClick={handleSubmit}
                disabled={!selectedMood}
                className="w-full bg-purple-900/30 border border-purple-700 hover:bg-purple-900/50 text-purple-300 text-xs font-bold py-2 rounded disabled:opacity-50"
            >
                LOG STATUS
            </button>
        </div>
    );
};

export default BrainDump;