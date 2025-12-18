
import React, { useState, useMemo } from 'react';
import type { User } from '../types';
import { getRankForXp } from '../constants';
import { SearchIcon } from './Icons';

interface FriendsProps {
  user: User;
  allUsers: User[];
  onAddFriend: (friendId: string) => void;
}

const Friends: React.FC<FriendsProps> = ({ user, allUsers, onAddFriend }) => {
    const [searchQuery, setSearchQuery] = useState('');

    const friends = useMemo(() => {
        return allUsers.filter(u => user.friends.includes(u.id));
    }, [user.friends, allUsers]);

    const searchResults = useMemo(() => {
        if (searchQuery.length < 2) return [];
        return allUsers.filter(u => 
            u.displayName.toLowerCase().includes(searchQuery.toLowerCase()) && 
            u.id !== user.id && 
            !user.friends.includes(u.id)
        );
    }, [searchQuery, user.id, user.friends, allUsers]);

    const UserCard: React.FC<{ person: User, isFriend?: boolean }> = ({ person, isFriend = false }) => {
        const rankInfo = getRankForXp(person.xp_total);
        const RankIcon = rankInfo.icon;
        return (
            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                <div className="flex items-center gap-4">
                    <img src={person.avatar} alt={person.displayName} className="w-12 h-12 rounded-full border-2 border-gray-600" />
                    <div>
                        <p className="font-bold text-white">{person.displayName}</p>
                        <p className="text-xs text-gray-400 mb-1">{person.degree_name}</p>
                        <div className={`flex items-center gap-1.5 text-xs ${rankInfo.color}`}>
                            <RankIcon className="w-4 h-4" />
                            <span>{person.rank}</span>
                        </div>
                    </div>
                </div>
                {isFriend ? (
                    <button disabled className="px-3 py-1 text-sm font-semibold bg-gray-700 text-gray-500 rounded-md cursor-default">
                        Allies
                    </button>
                ) : (
                    <button 
                        onClick={() => {
                            onAddFriend(person.id);
                            setSearchQuery(''); // Clear search on add for better UX
                        }}
                        className="px-3 py-1 text-sm font-semibold bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                    >
                        Add Friend
                    </button>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Friends & Scholars</h1>
                <p className="text-gray-400 mt-1">Connect with other learners on their ascent.</p>
            </div>

            {/* User Search */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 shadow-lg">
                <h2 className="text-xl font-bold text-white mb-3">Find Scholars</h2>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name..."
                        className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 pl-10 pr-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                {searchQuery.length > 1 && (
                    <div className="mt-4 space-y-3 max-h-60 overflow-y-auto">
                        {searchResults.length > 0 ? (
                            searchResults.map(p => <UserCard key={p.id} person={p} />)
                        ) : (
                            <p className="text-center text-gray-400">No scholars found.</p>
                        )}
                    </div>
                )}
            </div>

            {/* Friends List */}
            <div>
                <h2 className="text-xl font-bold text-white mb-3">Your Friends ({friends.length})</h2>
                {friends.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {friends.map(friend => <UserCard key={friend.id} person={friend} isFriend={true} />)}
                    </div>
                ) : (
                    <div className="bg-gray-800/30 border border-dashed border-gray-700 rounded-xl p-8 text-center">
                        <p className="text-gray-400 mb-2">You haven't added any friends yet.</p>
                        <p className="text-sm text-gray-500">Use the search bar above to find elite scholars.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Friends;
