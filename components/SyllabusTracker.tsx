import React from 'react';
import type { SyllabusEntry } from '../types';

interface SyllabusTrackerProps {
    syllabus: SyllabusEntry | undefined;
    onUploadClick: () => void;
}

const SyllabusTracker: React.FC<SyllabusTrackerProps> = ({ syllabus, onUploadClick }) => {
    if (!syllabus) {
        return (
            <div className="bg-[#121212] border border-gray-800 p-6 h-full flex flex-col items-center justify-center text-center">
                <h3 className="text-gray-400 font-hud mb-2">QUEST TIMELINE UNKNOWN</h3>
                <p className="text-xs text-gray-600 mb-4">Upload a syllabus to activate the Doom Bar.</p>
                <button onClick={onUploadClick} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-xs font-bold rounded border border-gray-600">
                    UPLOAD SYLLABUS
                </button>
            </div>
        );
    }

    // Mock Date Logic
    const today = new Date("2024-05-20"); // Mocking 'today' to be mid-semester
    const start = new Date("2024-02-01");
    const end = new Date("2024-11-30");
    const totalDuration = end.getTime() - start.getTime();
    const elapsed = today.getTime() - start.getTime();
    const percentTime = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));

    // Calculate Completion
    const totalTopics = syllabus.topics.length;
    const completedTopics = syllabus.topics.filter(t => t.completed).length;
    const percentComplete = (completedTopics / totalTopics) * 100;

    const isBehind = percentComplete < percentTime;

    return (
        <div className="bg-[#121212] border border-gray-800 p-6 h-full relative overflow-hidden">
            <h3 className="text-[#00F0FF] font-hud text-sm mb-4">QUEST TIMELINE: {syllabus.moduleCode}</h3>
            
            <div className="mb-6 relative">
                 <div className="flex justify-between text-[10px] text-gray-500 mb-1 font-mono">
                    <span>START</span>
                    <span className={isBehind ? "text-red-500 animate-pulse" : "text-green-500"}>
                        {isBehind ? "BEHIND SCHEDULE" : "ON TRACK"}
                    </span>
                    <span>FINALS</span>
                 </div>
                 
                 {/* The Doom Bar */}
                 <div className="w-full h-4 bg-gray-900 rounded-full relative overflow-hidden border border-gray-700">
                     {/* Time Progress (Ghost Bar) */}
                     <div 
                        className="absolute top-0 left-0 h-full bg-red-900/30 border-r border-red-500 z-0" 
                        style={{ width: `${percentTime}%` }}
                     ></div>
                     
                     {/* Actual Progress */}
                     <div 
                        className={`absolute top-0 left-0 h-full z-10 transition-all duration-1000 ${isBehind ? 'bg-red-600' : 'bg-green-500'}`}
                        style={{ width: `${percentComplete}%` }}
                     ></div>
                 </div>
                 
                 {/* Markers */}
                 <div className="absolute top-6 left-0 w-full h-2">
                     <div className="absolute top-0 transform -translate-x-1/2" style={{ left: `${percentTime}%` }}>
                         <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-red-500"></div>
                         <span className="text-[8px] text-red-500 absolute top-2 left-1/2 -translate-x-1/2 whitespace-nowrap">TODAY</span>
                     </div>
                 </div>
            </div>

            <div className="mt-8 space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                {syllabus.topics.map((topic, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                        <div className={`w-2 h-2 rounded-full ${topic.completed ? 'bg-green-500' : new Date(topic.dueDate) < today ? 'bg-red-500' : 'bg-gray-600'}`}></div>
                        <span className={topic.completed ? 'text-gray-500 line-through' : 'text-gray-300'}>{topic.topicName}</span>
                        <span className="text-gray-600 ml-auto text-[10px]">{topic.dueDate}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SyllabusTracker;