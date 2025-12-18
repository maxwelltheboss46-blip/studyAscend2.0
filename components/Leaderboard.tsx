import React, { useState, useMemo } from 'react';
import { getRankForXp } from '../constants';
import type { User } from '../types';

type LeaderboardScope = 'university' | 'faculty' | 'degree' | 'global';

interface LeaderboardProps {
    currentUser: User;
    allUsers: User[];
}

const Leaderboard: React.FC<LeaderboardProps> = ({ currentUser, allUsers }) => {
    const [scope, setScope] = useState<LeaderboardScope>('university');

    const leaderboardData = useMemo(() => {
        let filteredUsers = allUsers;
        if (scope === 'university') {
            filteredUsers = allUsers.filter(u => u.university === currentUser.university);
        } else if (scope === 'faculty') {
            filteredUsers = allUsers.filter(u => u.faculty === currentUser.faculty);
        } else if (scope === 'degree') {
            filteredUsers = allUsers.filter(u => u.degree_name === currentUser.degree_name);
        }
        
        return filteredUsers
            .sort((a, b) => b.xp_total - a.xp_total)
            .map((user, index) => ({
                user,
                position: index + 1
            }));
    }, [scope, currentUser, allUsers]);

    const getScopeTitle = () => {
        switch(scope) {
            case 'university': return currentUser.university;
            case 'faculty': return currentUser.faculty;
            case 'degree': return currentUser.degree_name;
            case 'global': return 'National Rankings';
        }
    };
    
    const ScopeButton: React.FC<{ buttonScope: LeaderboardScope; label: string }> = ({ buttonScope, label }) => {
        const isActive = scope === buttonScope;
        return (
            <button
                onClick={() => setScope(buttonScope)}
                className={`px-4 py-2 text-xs font-hud tracking-widest transition-colors border ${isActive ? 'bg-[#00F0FF] text-black border-[#00F0FF]' : 'bg-transparent border-gray-700 text-gray-500 hover:border-gray-500'}`}
            >
                {label}
            </button>
        );
    };


    return (
        <div className="bg-[#121212] border border-[#333] shadow-2xl">
            <div className="p-6 border-b border-[#333]">
                <h2 className="text-xl font-hud font-bold text-white mb-1 uppercase text-[#00F0FF]">{getScopeTitle()}</h2>
                <p className="text-gray-500 text-xs font-mono mb-4">LEADERBOARD</p>
                
                <div className="flex flex-wrap gap-2">
                   <ScopeButton buttonScope="university" label="UNI" />
                   <ScopeButton buttonScope="faculty" label="FACULTY" />
                   <ScopeButton buttonScope="degree" label="DEGREE" />
                   <ScopeButton buttonScope="global" label="GLOBAL" />
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-[#0a0a0a]">
                        <tr>
                            <th className="p-4 font-mono text-xs text-gray-500 uppercase">Rank</th>
                            <th className="p-4 font-mono text-xs text-gray-500 uppercase">Hunter</th>
                            <th className="p-4 font-mono text-xs text-gray-500 text-right uppercase">Total XP</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leaderboardData.map((entry, index) => {
                            const rankInfo = getRankForXp(entry.user.xp_total);
                            const RankIcon = rankInfo.icon;
                            
                            let rankColor = 'text-gray-500';
                            if (entry.position === 1) rankColor = 'text-[#facc15]'; // Gold
                            if (entry.position === 2) rankColor = 'text-gray-300';
                            if (entry.position === 3) rankColor = 'text-[#b45309]'; // Bronze

                            const isCurrentUser = entry.user.id === currentUser.id;

                            return (
                                <tr key={entry.user.id} className={`border-b border-[#222] transition-colors duration-200 ${isCurrentUser ? 'bg-[#00F0FF]/5' : 'hover:bg-[#1a1a1a]'}`}>
                                    <td className={`p-4 text-center font-hud w-16 text-lg ${rankColor} font-bold`}>
                                        {entry.position}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-4">
                                            <div className="relative">
                                                <img src={entry.user.avatar} alt={entry.user.displayName} className="w-10 h-10 object-cover border border-[#333]" />
                                                {entry.position <= 3 && <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#00F0FF] animate-pulse rounded-full"></div>}
                                            </div>
                                            <div>
                                                <p className={`font-bold font-hud uppercase tracking-wide ${isCurrentUser ? 'text-white' : 'text-gray-300'}`}>{entry.user.displayName}</p>
                                                <div className={`flex items-center gap-1.5 text-[10px] ${rankInfo.color} font-mono uppercase`}>
                                                    <RankIcon className="w-3 h-3" />
                                                    <span>{entry.user.rank}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-right font-mono text-gray-400">
                                        {entry.user.xp_total.toLocaleString()}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Leaderboard;