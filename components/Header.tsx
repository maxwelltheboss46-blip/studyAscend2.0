import React from 'react';
import { DashboardIcon, LeaderboardIcon, GuildIcon, FriendsIcon, GrimoireIcon, AuctionIcon, LocationIcon, CalendarIcon } from './Icons';
import type { View } from '../App';

interface HeaderProps {
    activeView: View;
    setActiveView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ activeView, setActiveView }) => {
    
    const NavButton: React.FC<{ view: View; label: string; icon: React.ReactNode }> = ({ view, label, icon }) => {
        const isActive = activeView === view;
        return (
            <button
                onClick={() => setActiveView(view)}
                className={`flex items-center gap-2 px-4 py-2 font-hud text-sm tracking-wider transition-all duration-200
                ${isActive 
                    ? 'text-[#00F0FF] bg-[#00F0FF]/10 border-b-2 border-[#00F0FF]' 
                    : 'text-gray-500 hover:text-white hover:bg-white/5 border-b-2 border-transparent'
                }`}
            >
                {icon}
                <span className="hidden sm:inline">{label}</span>
            </button>
        );
    };

    return (
        <header className="flex flex-col sm:flex-row justify-between items-end sm:items-center pb-4 border-b border-gray-800 mb-8">
            <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl font-hud font-black text-white italic tracking-tighter">
                    VARSITY <span className="text-[#00F0FF]">LEVELING</span>
                </h1>
                <p className="text-[10px] text-gray-500 font-mono tracking-[0.2em] uppercase">Academic Progression System</p>
            </div>
            
            <nav className="flex items-center flex-wrap gap-1 sm:gap-0">
               <NavButton view="dashboard" label="STATUS" icon={<DashboardIcon className="w-4 h-4"/>} />
               <NavButton view="leaderboard" label="RANKING" icon={<LeaderboardIcon className="w-4 h-4"/>} />
               <NavButton view="grimoire" label="GRIMOIRE" icon={<GrimoireIcon className="w-4 h-4"/>} />
               <NavButton view="calendar" label="TIMELINE" icon={<CalendarIcon className="w-4 h-4"/>} />
               <NavButton view="beacons" label="FLARES" icon={<LocationIcon className="w-4 h-4"/>} />
               <NavButton view="auction" label="AUCTION" icon={<AuctionIcon className="w-4 h-4"/>} />
               <NavButton view="guilds" label="GUILD" icon={<GuildIcon className="w-4 h-4"/>} />
               <NavButton view="friends" label="ALLIES" icon={<FriendsIcon className="w-4 h-4"/>} />
            </nav>
        </header>
    );
};

export default Header;