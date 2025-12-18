import React, { useState, useMemo, useRef, useEffect } from 'react';
import { StudyNote, User } from '../types';
import { SEEDED_USERS } from '../constants';
import { generateStudyGuide, generatePodcastScript, generateSpeech, extractNoteFromDocument } from '../services/geminiService';
import { GrimoireIcon, ShareIcon, PlusIcon, SearchIcon, CheckCircleIcon, HeadphoneIcon, UploadIcon } from './Icons';

interface GrimoireProps {
    user: User;
    onAddNote: (note: StudyNote) => void;
    onUpdateNote: (note: StudyNote) => void;
    onShareNote: (noteId: string, friendId: string) => void;
}

const AudioVisualizer = ({ isPlaying }: { isPlaying: boolean }) => (
    <div className="flex items-end gap-1 h-8">
        {[...Array(8)].map((_, i) => (
            <div 
                key={i} 
                className={`w-1 bg-[#00F0FF] rounded-t transition-all duration-300 ${isPlaying ? 'animate-music-bar' : 'h-1'}`}
                style={{ 
                    height: isPlaying ? `${Math.max(20, Math.random() * 100)}%` : '10%',
                    animationDelay: `${i * 0.1}s` 
                }}
            ></div>
        ))}
        <style>{`
            @keyframes music-bar {
                0%, 100% { height: 10%; }
                50% { height: 100%; }
            }
            .animate-music-bar {
                animation: music-bar 0.8s ease-in-out infinite;
            }
        `}</style>
    </div>
);

const Grimoire: React.FC<GrimoireProps> = ({ user, onAddNote, onUpdateNote, onShareNote }) => {
    const [activeNote, setActiveNote] = useState<StudyNote | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [selectedModule, setSelectedModule] = useState(user.enrolledModules.length > 0 ? user.enrolledModules[0] : '');
    const [topic, setTopic] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [shareModalOpen, setShareModalOpen] = useState(false);
    const [noteToShare, setNoteToShare] = useState<StudyNote | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Audio State
    const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
    const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    // Cleanup audio on unmount or note switch
    useEffect(() => {
        return () => {
            if (audioPlayer) {
                audioPlayer.pause();
                setAudioPlayer(null);
                setIsPlaying(false);
            }
        };
    }, []); // Only on unmount, note switching logic handles explicit pause

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!topic || !selectedModule) return;
        
        setIsLoading(true);
        try {
            const guide = await generateStudyGuide(selectedModule, topic);
            
            const newNote: StudyNote = {
                id: `note_${Date.now()}`,
                title: guide.title,
                moduleCode: selectedModule,
                content: guide.content,
                authorName: user.displayName,
                timestamp: Date.now(),
                type: 'AI_GENERATED',
                tags: guide.tags
            };
            
            onAddNote(newNote);
            setActiveNote(newNote);
            setIsCreating(false);
            setTopic('');
        } catch (error) {
            console.error(error);
            // Handle error (toast)
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert("Artifact too heavy (Max 5MB)");
            return;
        }

        setIsLoading(true);
        try {
            const base64 = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const result = reader.result as string;
                    // Remove data URL prefix (e.g., "data:application/pdf;base64,")
                    const base64String = result.split(',')[1];
                    resolve(base64String);
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });

            const noteData = await extractNoteFromDocument(base64, file.type);
            
            const newNote: StudyNote = {
                id: `note_upload_${Date.now()}`,
                title: noteData.title,
                moduleCode: 'UPLOAD', // Default for uploaded files
                content: noteData.content,
                authorName: user.displayName,
                timestamp: Date.now(),
                type: 'AI_GENERATED',
                tags: noteData.tags
            };
            
            onAddNote(newNote);
            setActiveNote(newNote);
            // Reset state if we were in "Create" mode
            if (isCreating) setIsCreating(false);
        } catch (error) {
            console.error(error);
            alert("Failed to analyze document.");
        } finally {
            setIsLoading(false);
            // Clear input
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const playAudio = (url: string) => {
        if (audioPlayer) {
            audioPlayer.pause();
        }
        const audio = new Audio(url);
        setAudioPlayer(audio);
        audio.play().catch(e => console.error("Playback failed", e));
        setIsPlaying(true);
        audio.onended = () => setIsPlaying(false);
    };

    const handlePodcastify = async (note: StudyNote) => {
        if (note.audioUrl) {
            if (isPlaying && audioPlayer?.src === note.audioUrl) {
                audioPlayer.pause();
                setIsPlaying(false);
            } else if (audioPlayer && audioPlayer.src === note.audioUrl) {
                audioPlayer.play();
                setIsPlaying(true);
            } else {
                playAudio(note.audioUrl);
            }
            return;
        }

        setIsGeneratingAudio(true);
        try {
            const script = await generatePodcastScript(note.content);
            const audioUrl = await generateSpeech(script);
            
            const updatedNote = { ...note, audioUrl, isPodcastReady: true };
            onUpdateNote(updatedNote);
            setActiveNote(updatedNote);
            
            playAudio(audioUrl);

        } catch (e) {
            console.error(e);
            alert("Failed to create Shadow Whisper.");
        } finally {
            setIsGeneratingAudio(false);
        }
    };

    const handleOpenShare = (note: StudyNote) => {
        setNoteToShare(note);
        setShareModalOpen(true);
    };

    const handleShare = (friendId: string) => {
        if (noteToShare) {
            onShareNote(noteToShare.id, friendId);
            setShareModalOpen(false);
            setNoteToShare(null);
        }
    };

    const friends = useMemo(() => SEEDED_USERS.filter(u => user.friends.includes(u.id)), [user.friends]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-200px)] min-h-[600px]">
            {/* Sidebar: Note List */}
            <div className="bg-[#121212] border border-gray-800 flex flex-col h-full rounded-l-xl overflow-hidden">
                <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-[#0a0a0a]">
                    <div className="flex items-center gap-2 text-white font-hud">
                        <GrimoireIcon className="w-5 h-5 text-[#00F0FF]" />
                        <span>MY RUNES</span>
                    </div>
                    <div className="flex gap-1">
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-[#00F0FF]"
                            title="Upload Artifact (PDF)"
                        >
                            <UploadIcon className="w-5 h-5" />
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileUpload} 
                            accept=".pdf, .txt, .md, .png, .jpg, .jpeg"
                            className="hidden" 
                        />
                        <button 
                            onClick={() => { setIsCreating(true); setActiveNote(null); }} 
                            className="p-2 hover:bg-gray-800 rounded-full transition-colors text-[#00F0FF]"
                            title="Conjure New Guide"
                        >
                            <PlusIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                
                <div className="flex-grow overflow-y-auto custom-scrollbar">
                    {user.studyNotes.length === 0 ? (
                        <div className="p-8 text-center text-gray-500 text-sm">
                            No knowledge runes inscribed yet.
                        </div>
                    ) : (
                        user.studyNotes.map(note => (
                            <div 
                                key={note.id}
                                onClick={() => { 
                                    setActiveNote(note); 
                                    setIsCreating(false); 
                                    if(audioPlayer) { audioPlayer.pause(); setIsPlaying(false); } 
                                }}
                                className={`p-4 border-b border-gray-800 cursor-pointer hover:bg-gray-800/50 transition-colors ${activeNote?.id === note.id ? 'bg-[#00F0FF]/10 border-l-2 border-l-[#00F0FF]' : 'border-l-2 border-l-transparent'}`}
                            >
                                <h4 className="text-white font-bold text-sm truncate">{note.title}</h4>
                                <div className="flex justify-between items-center mt-2 text-xs">
                                    <span className="text-[#00F0FF] font-mono bg-[#00F0FF]/10 px-1 rounded">{note.moduleCode}</span>
                                    {note.isPodcastReady && <HeadphoneIcon className="w-3 h-3 text-purple-400" />}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="md:col-span-2 bg-[#121212] border border-gray-800 rounded-r-xl flex flex-col h-full overflow-hidden relative">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full text-[#00F0FF] space-y-4">
                        <div className="w-12 h-12 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin"></div>
                        <p className="font-hud tracking-widest animate-pulse">ANALYZING ARTIFACT...</p>
                    </div>
                ) : isCreating ? (
                    <div className="p-8 max-w-xl mx-auto w-full">
                        <h2 className="text-2xl font-hud text-white mb-6">CONJURE STUDY GUIDE</h2>
                        <form onSubmit={handleCreate} className="space-y-6">
                            <div>
                                <label className="block text-xs font-mono text-gray-500 mb-2 uppercase">Target Module</label>
                                <select 
                                    value={selectedModule}
                                    onChange={(e) => setSelectedModule(e.target.value)}
                                    className="w-full bg-[#050505] border border-gray-700 p-3 text-white focus:outline-none focus:border-[#00F0FF]"
                                >
                                    {user.enrolledModules.map(m => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-mono text-gray-500 mb-2 uppercase">Topic / Concept</label>
                                <input 
                                    type="text" 
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="e.g. Eigenvectors, Torts, Organic Chemistry..."
                                    className="w-full bg-[#050505] border border-gray-700 p-3 text-white focus:outline-none focus:border-[#00F0FF]"
                                />
                            </div>
                            
                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className="w-full bg-[#00F0FF] text-black font-bold font-hud py-4 tracking-widest hover:bg-[#00F0FF]/80 transition-colors uppercase disabled:opacity-50"
                            >
                                {isLoading ? 'INSCRIBING KNOWLEDGE...' : 'CONJURE GUIDE'}
                            </button>
                        </form>
                    </div>
                ) : activeNote ? (
                    <>
                        <div className="p-6 border-b border-gray-800 bg-[#0a0a0a]">
                            <div className="flex flex-wrap gap-4 justify-between items-start mb-4">
                                <div className="flex-1">
                                    <h1 className="text-2xl font-bold text-white mb-2">{activeNote.title}</h1>
                                    <div className="flex gap-2 text-xs">
                                        <span className="bg-gray-800 px-2 py-1 rounded text-gray-300">By {activeNote.authorName}</span>
                                        {activeNote.tags.map(tag => (
                                            <span key={tag} className="bg-indigo-900/30 text-indigo-400 px-2 py-1 rounded border border-indigo-900">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handlePodcastify(activeNote)}
                                        disabled={isGeneratingAudio}
                                        className={`flex items-center gap-2 transition-colors text-xs font-hud border px-3 py-2 rounded ${
                                            isGeneratingAudio ? 'bg-gray-800 text-gray-500 cursor-not-allowed' :
                                            isPlaying ? 'bg-purple-600 border-purple-600 text-white' 
                                            : activeNote.audioUrl ? 'bg-purple-900/30 text-purple-300 border-purple-900 hover:bg-purple-900/50'
                                            : 'text-gray-400 border-gray-700 hover:text-white hover:border-gray-500'
                                        }`}
                                    >
                                        {isGeneratingAudio ? (
                                            <span className="animate-spin mr-1">⟳</span>
                                        ) : (
                                            <HeadphoneIcon className="w-4 h-4" />
                                        )}
                                        {isGeneratingAudio ? "TRANSCRIBING..." : isPlaying ? "PAUSE" : activeNote.audioUrl ? "PLAY WHISPER" : "PODCAST-IFY"}
                                    </button>
                                    
                                    <button 
                                        onClick={() => handleOpenShare(activeNote)}
                                        className="flex items-center gap-2 text-gray-400 hover:text-[#00F0FF] transition-colors text-xs font-hud border border-gray-700 px-3 py-2 rounded hover:border-[#00F0FF]"
                                    >
                                        <ShareIcon className="w-4 h-4" />
                                        TRANSMIT
                                    </button>
                                </div>
                            </div>

                            {/* Shadow Whisper Player UI */}
                            {activeNote.audioUrl && (
                                <div className="mt-4 bg-[#151515] border border-purple-900/30 rounded-lg p-4 flex items-center justify-between shadow-inner">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isPlaying ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400'}`}>
                                            <HeadphoneIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-hud text-purple-200">SHADOW WHISPER</p>
                                            <p className="text-xs text-gray-500">{isPlaying ? "Transmission Active..." : "Transmission Paused"}</p>
                                        </div>
                                    </div>
                                    <AudioVisualizer isPlaying={isPlaying} />
                                </div>
                            )}
                        </div>

                        <div className="p-8 overflow-y-auto bg-[#0e0e0e] flex-grow text-gray-300 leading-relaxed font-sans prose prose-invert max-w-none">
                            {/* Simple Markdown Rendering */}
                            {activeNote.content.split('\n').map((line, i) => {
                                if (line.startsWith('## ')) return <h3 key={i} className="text-xl font-bold text-[#00F0FF] mt-6 mb-3">{line.replace('## ', '')}</h3>;
                                if (line.startsWith('# ')) return <h2 key={i} className="text-2xl font-bold text-white mt-8 mb-4 border-b border-gray-800 pb-2">{line.replace('# ', '')}</h2>;
                                if (line.startsWith('* ') || line.startsWith('- ')) return <li key={i} className="ml-4 mb-2">{line.substring(2)}</li>;
                                if (line.trim() === '') return <br key={i} />;
                                return <p key={i} className="mb-2">{line}</p>;
                            })}
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-600">
                        <GrimoireIcon className="w-16 h-16 mb-4 opacity-20" />
                        <p className="font-hud tracking-widest">SELECT A RUNE OR UPLOAD ARTIFACT</p>
                    </div>
                )}
            </div>

            {/* Share Modal */}
            {shareModalOpen && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#121212] border border-gray-700 rounded-xl p-6 w-full max-w-md">
                        <h3 className="text-lg font-hud text-white mb-4">TRANSMIT KNOWLEDGE</h3>
                        <p className="text-gray-400 text-sm mb-4">Select an ally to receive this guide.</p>
                        
                        <div className="space-y-2 max-h-60 overflow-y-auto mb-6">
                            {friends.length > 0 ? friends.map(friend => (
                                <button 
                                    key={friend.id}
                                    onClick={() => handleShare(friend.id)}
                                    className="w-full flex items-center gap-3 p-3 hover:bg-gray-800 rounded transition-colors text-left border border-transparent hover:border-gray-700"
                                >
                                    <img src={friend.avatar} className="w-8 h-8 rounded-full" alt={friend.displayName}/>
                                    <span className="text-white font-bold">{friend.displayName}</span>
                                </button>
                            )) : (
                                <p className="text-center text-gray-500 text-sm">No allies found nearby.</p>
                            )}
                        </div>
                        
                        <button 
                            onClick={() => setShareModalOpen(false)}
                            className="w-full py-2 bg-gray-800 text-white rounded hover:bg-gray-700"
                        >
                            CANCEL
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Grimoire;