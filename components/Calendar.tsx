import React, { useState } from 'react';
import type { User } from '../types';
import { CalendarIcon, BrainIcon, CheckCircleIcon } from './Icons';

interface CalendarProps {
    user: User;
}

const Calendar: React.FC<CalendarProps> = ({ user }) => {
    // Hardcoded to match the syllabus context of May 2024
    const currentDate = new Date("2024-05-20");
    const [viewDate, setViewDate] = useState(currentDate);

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year: number, month: number) => {
        return new Date(year, month, 1).getDay();
    };

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    // Generate dates
    const dates = [];
    for (let i = 0; i < firstDay; i++) {
        dates.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
        dates.push(new Date(year, month, i));
    }

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    // Events aggregation
    const getEventsForDate = (date: Date) => {
        const dateStr = date.toISOString().split('T')[0];
        const events: any[] = [];

        // Syllabus Deadlines
        user.syllabusProgress.forEach(module => {
            module.topics.forEach(topic => {
                if (topic.dueDate === dateStr) {
                    events.push({
                        type: 'DEADLINE',
                        title: topic.topicName,
                        module: module.moduleCode,
                        completed: topic.completed
                    });
                }
            });
        });

        // Mood History
        const mood = user.moodHistory.find(m => m.date.startsWith(dateStr));
        if (mood) {
            let emoji = '😐';
            if (mood.mood === 'Terrible') emoji = '💀';
            if (mood.mood === 'Bad') emoji = '☁️';
            if (mood.mood === 'Good') emoji = '⚡';
            if (mood.mood === 'Amazing') emoji = '🔥';
            
            events.push({
                type: 'MOOD',
                emoji: emoji,
                note: mood.note
            });
        }

        return events;
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <CalendarIcon className="w-8 h-8 text-[#00F0FF]" />
                    <h1 className="text-3xl font-hud font-bold text-white">QUEST TIMELINE</h1>
                </div>
                <div className="flex items-center gap-4 text-sm font-mono text-gray-400">
                    <button onClick={() => setViewDate(new Date(year, month - 1))} className="hover:text-white">&lt; PREV</button>
                    <span className="text-white font-bold">{monthNames[month]} {year}</span>
                    <button onClick={() => setViewDate(new Date(year, month + 1))} className="hover:text-white">NEXT &gt;</button>
                </div>
            </div>

            <div className="bg-[#121212] border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
                {/* Header Row */}
                <div className="grid grid-cols-7 bg-[#0a0a0a] border-b border-gray-800">
                    {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
                        <div key={day} className="p-3 text-center text-xs font-mono text-gray-500">{day}</div>
                    ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 auto-rows-fr">
                    {dates.map((date, index) => {
                        if (!date) {
                            return <div key={`empty-${index}`} className="bg-[#0f0f0f] border-r border-b border-gray-800/50 h-32"></div>;
                        }

                        const events = getEventsForDate(date);
                        const isToday = date.toISOString().split('T')[0] === currentDate.toISOString().split('T')[0];

                        return (
                            <div key={date.toISOString()} className={`relative border-r border-b border-gray-800/50 h-32 p-2 hover:bg-gray-800/30 transition-colors ${isToday ? 'bg-[#00F0FF]/5' : 'bg-[#121212]'}`}>
                                <span className={`text-sm font-mono ${isToday ? 'text-[#00F0FF] font-bold' : 'text-gray-500'}`}>
                                    {date.getDate()}
                                </span>
                                
                                <div className="mt-2 space-y-1 overflow-y-auto max-h-[80px] custom-scrollbar">
                                    {events.map((event, i) => {
                                        if (event.type === 'DEADLINE') {
                                            return (
                                                <div key={i} className={`text-[10px] p-1 rounded border ${event.completed ? 'bg-green-900/30 border-green-800 text-green-400' : 'bg-red-900/30 border-red-800 text-red-400'}`}>
                                                    <span className="font-bold block">{event.module}</span>
                                                    <span className="truncate block">{event.title}</span>
                                                </div>
                                            );
                                        }
                                        if (event.type === 'MOOD') {
                                            return (
                                                <div key={i} className="absolute top-2 right-2 text-lg" title={event.note}>
                                                    {event.emoji}
                                                </div>
                                            );
                                        }
                                        return null;
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                    <h3 className="text-white font-bold mb-2 flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-red-500"/> Urgent Quests</h3>
                    <p className="text-xs text-gray-400">Deadlines appearing this week are marked in Red.</p>
                </div>
                <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                    <h3 className="text-white font-bold mb-2 flex items-center gap-2"><BrainIcon className="w-4 h-4 text-purple-500"/> Mental State</h3>
                    <p className="text-xs text-gray-400">Mood logs from the Brain Dump appear as icons.</p>
                </div>
                <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                    <h3 className="text-white font-bold mb-2 flex items-center gap-2"><CheckCircleIcon className="w-4 h-4 text-green-500"/> Completed</h3>
                    <p className="text-xs text-gray-400">Green markers indicate conquered dungeons.</p>
                </div>
            </div>
        </div>
    );
};

export default Calendar;