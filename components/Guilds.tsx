import React, { useState, useEffect, useRef } from 'react';
import type { User, Guild, Mission, ChatMessage } from '../types';
import { SEEDED_GUILDS, SEEDED_MISSIONS } from '../constants';
import { getRankForXp } from '../constants';
import { GuildIcon, ChatIcon, MissionIcon } from './Icons';

interface GuildsProps {
  user: User;
  chats: Record<string, ChatMessage[]>;
  onSendMessage: (text: string) => void;
}

type GuildTab = 'members' | 'chat' | 'missions';

const GuildMembers: React.FC<{ guild: Guild }> = ({ guild }) => {
    const sortedMembers = [...guild.members].sort((a, b) => b.xp_total - a.xp_total);

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-gray-800/50">
                    <tr>
                        <th className="p-4 font-semibold text-sm text-gray-300">Rank</th>
                        <th className="p-4 font-semibold text-sm text-gray-300">Scholar</th>
                        <th className="p-4 font-semibold text-sm text-gray-300 text-right">Total XP</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedMembers.map((member, index) => {
                        const rankInfo = getRankForXp(member.xp_total);
                        const RankIcon = rankInfo.icon;
                        return (
                            <tr key={member.id} className="border-t border-gray-700 hover:bg-gray-700/50 transition-colors duration-200">
                                <td className="p-4 text-center w-16 font-semibold">{index + 1}</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-4">
                                        <img src={member.avatar} alt={member.displayName} className="w-10 h-10 rounded-full border-2 border-gray-600" />
                                        <div>
                                            <p className="font-semibold text-white">{member.displayName}</p>
                                            <div className={`flex items-center gap-1.5 text-xs ${rankInfo.color}`}><RankIcon className="w-4 h-4" /><span>{member.rank}</span></div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4 text-right font-mono text-indigo-300">{member.xp_total.toLocaleString()}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

interface GuildChatProps {
    guild: Guild;
    currentUser: User;
    messages: ChatMessage[];
    onSendMessage: (text: string) => void;
}

const GuildChat: React.FC<GuildChatProps> = ({ guild, currentUser, messages, onSendMessage }) => {
    const [newMessage, setNewMessage] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim() === '') return;
        onSendMessage(newMessage.trim());
        setNewMessage('');
    };
    
    return (
        <div className="p-6 h-96 flex flex-col">
            <div className="flex-grow space-y-4 overflow-y-auto pr-2">
                {messages.map(msg => {
                    const isCurrentUser = msg.senderId === currentUser.id;
                    if (isCurrentUser) {
                        return (
                             <div key={msg.id} className="flex items-start gap-3 flex-row-reverse">
                                <img src={msg.senderAvatar} className="w-8 h-8 rounded-full" alt={msg.senderName}/>
                                <div className="flex-grow">
                                    <p className="font-semibold text-sm text-purple-300 text-right">{msg.senderName}</p>
                                    <div className="bg-indigo-600 p-3 rounded-lg rounded-tr-none mt-1 text-white float-right max-w-xs sm:max-w-md break-words">
                                        {msg.text}
                                    </div>
                                </div>
                            </div>
                        );
                    } else {
                         return (
                            <div key={msg.id} className="flex items-start gap-3">
                                <img src={msg.senderAvatar} className="w-8 h-8 rounded-full" alt={msg.senderName}/>
                                <div>
                                    <p className="font-semibold text-sm text-indigo-300">{msg.senderName}</p>
                                    <div className="bg-gray-700 p-3 rounded-lg rounded-tl-none mt-1 text-white max-w-xs sm:max-w-md break-words">
                                        {msg.text}
                                    </div>
                                </div>
                            </div>
                        );
                    }
                })}
                <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-grow bg-gray-900 border border-gray-600 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button type="submit" className="px-4 py-2 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed">
                    Send
                </button>
            </form>
        </div>
    );
};

const MissionCard: React.FC<{ mission: Mission, isActive?: boolean }> = ({ mission, isActive = false }) => (
    <div className={`bg-gray-900/50 rounded-xl p-5 border ${isActive ? 'border-indigo-500' : 'border-gray-700'}`}>
        <h4 className="font-bold text-lg text-white">{mission.title}</h4>
        <p className="text-sm text-gray-400 mt-1">{mission.description}</p>
        <p className="text-sm font-semibold text-yellow-400 mt-3">Reward: {mission.xpReward.toLocaleString()} Guild XP</p>
        {isActive ? (
             <div className="mt-4 space-y-3">
                {mission.goals.map((goal, i) => {
                    const progress = (goal.current / goal.target) * 100;
                    return (
                        <div key={i}>
                            <div className="text-xs flex justify-between text-gray-300 mb-1">
                                <span>{goal.description}</span>
                                <span>{goal.current}/{goal.target}</span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2"><div className="bg-indigo-500 h-2 rounded-full" style={{width: `${progress}%`}}></div></div>
                        </div>
                    )
                })}
            </div>
        ) : (
            <button className="w-full mt-4 px-4 py-2 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors text-sm">Start Mission</button>
        )}
    </div>
);

const GuildMissions: React.FC<{ guild: Guild }> = ({ guild }) => {
    const activeMission = SEEDED_MISSIONS.find(m => m.id === guild.activeMissionId);
    const availableMissions = SEEDED_MISSIONS.filter(m => m.id !== guild.activeMissionId);
    
    return (
        <div className="p-6 space-y-6">
            {activeMission && (
                <div>
                    <h3 className="text-xl font-bold mb-3 text-white">Active Mission</h3>
                    <MissionCard mission={activeMission} isActive={true}/>
                </div>
            )}
            <div>
                 <h3 className="text-xl font-bold mb-3 text-white">Available Missions</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {availableMissions.map(m => <MissionCard key={m.id} mission={m}/>)}
                 </div>
            </div>
        </div>
    );
};

const Guilds: React.FC<GuildsProps> = ({ user, chats, onSendMessage }) => {
  const [activeTab, setActiveTab] = useState<GuildTab>('members');
  const currentGuild = SEEDED_GUILDS.find(g => g.id === user.guildId);
  const messages = currentGuild ? (chats[currentGuild.id] || []) : [];
  
  const TabButton: React.FC<{ tab: GuildTab, label: string, icon: React.ReactNode }> = ({ tab, label, icon }) => {
    const isActive = activeTab === tab;
    return (
      <button onClick={() => setActiveTab(tab)} className={`flex items-center gap-2 px-4 py-2 font-semibold rounded-t-lg border-b-2 transition-colors ${isActive ? 'text-indigo-400 border-indigo-400' : 'text-gray-400 border-transparent hover:text-white hover:border-gray-500'}`}>
        {icon}
        {label}
      </button>
    );
  };

  if (currentGuild) {
    return (
      <div className="space-y-8">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 shadow-lg text-center">
            <GuildIcon className="w-16 h-16 text-indigo-400 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white">{currentGuild.name}</h1>
            <p className="text-gray-400 mt-2 max-w-2xl mx-auto">{currentGuild.description}</p>
        </div>
        
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 shadow-lg">
            <div className="border-b border-gray-700 px-4">
                <nav className="flex items-center gap-4 -mb-px">
                   <TabButton tab="members" label="Members" icon={<GuildIcon className="w-5 h-5"/>}/>
                   <TabButton tab="chat" label="Chat" icon={<ChatIcon className="w-5 h-5"/>}/>
                   <TabButton tab="missions" label="Missions" icon={<MissionIcon className="w-5 h-5"/>}/>
                </nav>
            </div>
            {activeTab === 'members' && <GuildMembers guild={currentGuild}/>}
            {activeTab === 'chat' && <GuildChat guild={currentGuild} currentUser={user} messages={messages} onSendMessage={onSendMessage} />}
            {activeTab === 'missions' && <GuildMissions guild={currentGuild}/>}
        </div>
      </div>
    );
  }

  // If user is not in a guild
  return (
    <div className="space-y-8">
        <div className="text-center">
            <h1 className="text-3xl font-bold text-white">Explore Guilds</h1>
            <p className="text-gray-400 mt-2">Join a community of scholars to learn and grow together.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SEEDED_GUILDS.map(guild => (
                <div key={guild.id} className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 shadow-lg flex flex-col">
                    <div className="flex-grow">
                        <div className="flex items-center gap-3 mb-2">
                            <GuildIcon className="w-8 h-8 text-indigo-400" />
                            <h3 className="text-xl font-bold text-white">{guild.name}</h3>
                        </div>
                        <p className="text-gray-400 mb-4">{guild.description}</p>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                        <span className="text-sm font-semibold text-gray-300">{guild.members.length} Members</span>
                        <button className="px-4 py-2 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors">
                            Join Guild
                        </button>
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};

export default Guilds;