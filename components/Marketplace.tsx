import React, { useState } from 'react';
import type { User, StudyNote } from '../types';
import { AuctionIcon, CheckCircleIcon, PlusIcon } from './Icons';

interface MarketplaceProps {
    user: User;
    marketItems: StudyNote[];
    onBuyNote: (note: StudyNote) => void;
    onSellNote: (note: StudyNote, price: number) => void;
}

const Marketplace: React.FC<MarketplaceProps> = ({ user, marketItems, onBuyNote, onSellNote }) => {
    const [view, setView] = useState<'BUY' | 'SELL'>('BUY');
    const [sellPrice, setSellPrice] = useState(100);

    const handleBuy = (note: StudyNote) => {
        if (user.gold_coins >= (note.price || 0)) {
            onBuyNote(note);
        } else {
            alert("Insufficient Gold Coins!");
        }
    };

    const handleSell = (note: StudyNote) => {
        // Simple validation
        if (note.type === 'SHADOW' || note.isShadow) {
            alert("You cannot sell Extracted Shadows. They are bound to your soul.");
            return;
        }
        if (sellPrice < 10) {
            alert("Price too low.");
            return;
        }
        onSellNote(note, sellPrice);
        alert(`Listed "${note.title}" for ${sellPrice} G.`);
    };

    const hasNote = (id: string) => user.studyNotes.some(n => n.id === id);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-gray-800 pb-6">
                <div>
                    <h1 className="text-3xl font-hud font-bold text-[#facc15] flex items-center gap-3">
                        <AuctionIcon className="w-8 h-8" />
                        HUNTER'S AUCTION
                    </h1>
                    <p className="text-gray-400 mt-2">Trade gold for knowledge. Acquire runes from elite scholars.</p>
                </div>
                <div className="flex flex-col items-end gap-2 mt-4 md:mt-0">
                     <div className="bg-[#1a1a1a] px-6 py-3 border border-[#facc15]/30 rounded-lg">
                        <p className="text-xs text-[#facc15] uppercase tracking-widest font-bold">Current Funds</p>
                        <p className="text-2xl font-mono text-white">{user.gold_coins.toLocaleString()} G</p>
                    </div>
                    <div className="flex bg-gray-800 rounded p-1">
                        <button 
                            onClick={() => setView('BUY')} 
                            className={`px-4 py-1 text-xs font-bold rounded ${view === 'BUY' ? 'bg-[#facc15] text-black' : 'text-gray-400'}`}
                        >
                            BUY
                        </button>
                        <button 
                             onClick={() => setView('SELL')} 
                             className={`px-4 py-1 text-xs font-bold rounded ${view === 'SELL' ? 'bg-[#facc15] text-black' : 'text-gray-400'}`}
                        >
                            SELL
                        </button>
                    </div>
                </div>
            </div>

            {view === 'BUY' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {marketItems.map(note => {
                        const owned = hasNote(note.id);
                        return (
                            <div key={note.id} className={`bg-[#121212] border p-6 rounded-xl relative overflow-hidden transition-all hover:scale-[1.02] ${owned ? 'border-green-900 opacity-50' : 'border-gray-800 hover:border-[#facc15]'}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="bg-indigo-900/30 text-indigo-300 text-xs px-2 py-1 rounded border border-indigo-900 font-mono">
                                        {note.moduleCode}
                                    </div>
                                    <div className="text-[#facc15] font-bold font-mono">
                                        {note.price} G
                                    </div>
                                </div>
                                
                                <h3 className="text-white font-bold text-lg mb-2">{note.title}</h3>
                                <p className="text-gray-500 text-sm mb-4">By {note.authorName}</p>
                                
                                <div className="flex flex-wrap gap-2 mb-6">
                                    {note.tags.map(tag => (
                                        <span key={tag} className="text-[10px] bg-gray-800 text-gray-400 px-2 py-1 rounded">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>

                                {owned ? (
                                    <button disabled className="w-full py-2 bg-green-900/20 border border-green-900 text-green-500 font-bold rounded flex items-center justify-center gap-2">
                                        <CheckCircleIcon className="w-4 h-4" /> ACQUIRED
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => handleBuy(note)}
                                        className="w-full py-2 bg-[#facc15] hover:bg-[#facc15]/80 text-black font-bold font-hud tracking-wide rounded transition-colors"
                                    >
                                        PURCHASE
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     <div className="col-span-full mb-4">
                        <h2 className="text-white font-bold text-xl">My Grimoire</h2>
                        <p className="text-gray-400 text-sm">Select a note to list on the marketplace.</p>
                     </div>
                     {user.studyNotes.map(note => (
                         <div key={note.id} className="bg-[#121212] border border-gray-800 p-6 rounded-xl hover:border-gray-600 transition-colors">
                            <h3 className="text-white font-bold text-lg mb-2 truncate">{note.title}</h3>
                            <div className="flex gap-2 mb-4">
                                 <span className="text-[10px] bg-indigo-900/30 text-indigo-400 px-2 py-1 rounded border border-indigo-900">{note.type}</span>
                                 <span className="text-[10px] bg-gray-800 text-gray-400 px-2 py-1 rounded">{note.moduleCode}</span>
                            </div>
                            
                            <div className="flex items-center gap-2 mt-4">
                                <label className="text-xs text-gray-500">Price (G)</label>
                                <input 
                                    type="number" 
                                    value={sellPrice} 
                                    onChange={(e) => setSellPrice(Number(e.target.value))} 
                                    className="w-20 bg-black border border-gray-700 text-white px-2 py-1 text-sm rounded"
                                />
                                <button 
                                    onClick={() => handleSell(note)}
                                    className="flex-grow py-1 bg-green-700 hover:bg-green-600 text-white text-xs font-bold rounded"
                                >
                                    LIST ITEM
                                </button>
                            </div>
                         </div>
                     ))}
                     {user.studyNotes.length === 0 && (
                         <p className="text-gray-500 col-span-full">Your Grimoire is empty. Conjure some notes first!</p>
                     )}
                </div>
            )}
        </div>
    );
};

export default Marketplace;