import React, { useState } from 'react';
import type { User, Beacon } from '../types';
import { LocationIcon, SignalIcon } from './Icons';

interface BeaconsProps {
    user: User;
    activeBeacons: Beacon[];
    onDropBeacon: (beacon: Beacon) => void;
}

const Beacons: React.FC<BeaconsProps> = ({ user, activeBeacons, onDropBeacon }) => {
    // Merge mocked active beacons with App state beacons
    // But since App is handling activeBeacons now, we rely on props.
    
    // We can also have an internal state for "My Beacon" for UI toggling
    const myActiveBeacon = activeBeacons.find(b => b.userId === user.id && b.isActive);
    
    const [location, setLocation] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [isDroppingFlare, setIsDroppingFlare] = useState(false);

    const handleDropFlare = (e: React.FormEvent) => {
        e.preventDefault();
        const newBeacon: Beacon = {
            id: `b_${Date.now()}`,
            userId: user.id,
            userName: user.displayName,
            userAvatar: user.avatar,
            location,
            subject,
            message,
            timestamp: Date.now(),
            isActive: true
        };
        onDropBeacon(newBeacon);
        setIsDroppingFlare(false);
    };

    // Note: Extinguish logic needs to bubble up to App.tsx really, but for simulation prototype
    // we assume flares expire or just visually remove locally for now if needed.
    // Since App.tsx controls the list, we can't delete without a prop handler. 
    // For this prototype, dropping a flare is the key interactive part.

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-hud font-bold text-white">DUNGEON FLARES</h1>
                    <p className="text-gray-400 mt-1">Locate active study parties in your vicinity.</p>
                </div>
                {!myActiveBeacon && (
                    <button 
                        onClick={() => setIsDroppingFlare(true)}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded flex items-center gap-2 animate-pulse"
                    >
                        <SignalIcon className="w-5 h-5" />
                        DROP FLARE
                    </button>
                )}
            </div>

            {/* Flare Creation Form */}
            {isDroppingFlare && (
                <div className="bg-red-900/20 border border-red-600 p-6 rounded-xl">
                    <h3 className="text-red-500 font-bold mb-4 font-hud">SIGNAL DISTRESS</h3>
                    <form onSubmit={handleDropFlare} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input 
                                placeholder="Location (e.g. Library Lvl 3)" 
                                value={location} onChange={e => setLocation(e.target.value)}
                                className="bg-[#0a0a0a] border border-gray-700 p-3 text-white w-full"
                                required
                            />
                            <input 
                                placeholder="Subject / Dungeon" 
                                value={subject} onChange={e => setSubject(e.target.value)}
                                className="bg-[#0a0a0a] border border-gray-700 p-3 text-white w-full"
                                required
                            />
                        </div>
                        <textarea 
                            placeholder="Briefing (e.g. Stuck on Logic Gates)" 
                            value={message} onChange={e => setMessage(e.target.value)}
                            className="bg-[#0a0a0a] border border-gray-700 p-3 text-white w-full h-24"
                        />
                        <div className="flex gap-4">
                             <button type="submit" className="bg-red-600 text-white font-bold py-2 px-6 rounded hover:bg-red-500">
                                IGNITE
                             </button>
                             <button type="button" onClick={() => setIsDroppingFlare(false)} className="bg-gray-700 text-gray-300 py-2 px-6 rounded hover:bg-gray-600">
                                CANCEL
                             </button>
                        </div>
                    </form>
                </div>
            )}

            {/* My Active Flare */}
            {myActiveBeacon && (
                <div className="bg-indigo-900/30 border border-indigo-500 p-4 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                             <div className="w-3 h-3 bg-indigo-500 rounded-full animate-ping absolute -top-1 -right-1"></div>
                             <SignalIcon className="w-8 h-8 text-indigo-400" />
                        </div>
                        <div>
                            <p className="font-bold text-indigo-300">BROADCASTING SIGNAL</p>
                            <p className="text-sm text-gray-400">{myActiveBeacon.location} • {myActiveBeacon.subject}</p>
                        </div>
                    </div>
                    {/* Visual only for prototype */}
                    <button disabled className="text-xs bg-gray-800 px-3 py-1 rounded text-white border border-gray-600 opacity-50 cursor-not-allowed">
                        ACTIVE
                    </button>
                </div>
            )}

            {/* Radar List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeBeacons.filter(b => b.userId !== user.id).length === 0 && (
                    <div className="col-span-2 text-center py-12 border border-gray-800 rounded-xl bg-[#0a0a0a]">
                        <p className="text-gray-500 font-hud">NO SIGNALS DETECTED. SCANNING...</p>
                    </div>
                )}

                {activeBeacons.filter(b => b.userId !== user.id).map(beacon => (
                    <div key={beacon.id} className="bg-[#121212] border border-gray-800 hover:border-[#00F0FF] transition-colors p-5 rounded-xl group relative overflow-hidden animate-fade-in">
                         <style>{`
                            @keyframes fade-in {
                                from { opacity: 0; transform: translateY(10px); }
                                to { opacity: 1; transform: translateY(0); }
                            }
                            .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
                        `}</style>
                        <div className="absolute top-0 right-0 p-2 opacity-50">
                             <LocationIcon className="w-12 h-12 text-gray-800 group-hover:text-[#00F0FF]/20" />
                        </div>
                        <div className="flex items-start gap-4 relative z-10">
                            <img src={beacon.userAvatar} className="w-12 h-12 rounded-full border border-gray-600" alt={beacon.userName} />
                            <div>
                                <h4 className="font-bold text-white">{beacon.userName}</h4>
                                <p className="text-[#00F0FF] text-xs font-mono mb-2">{beacon.subject}</p>
                                <p className="text-gray-400 text-sm mb-3">"{beacon.message}"</p>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <LocationIcon className="w-3 h-3" />
                                    <span>{beacon.location}</span>
                                    <span>•</span>
                                    <span>{Math.floor((Date.now() - beacon.timestamp) / 60000)}m ago</span>
                                </div>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-800">
                             <button className="w-full bg-gray-800 hover:bg-[#00F0FF] hover:text-black text-white font-bold py-2 rounded text-sm transition-colors">
                                RESPOND TO SIGNAL
                             </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Beacons;