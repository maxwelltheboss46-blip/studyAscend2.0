import React, { useState, useRef } from 'react';
import type { User } from '../types';
import { AVATAR_OPTIONS, UNIVERSITIES, FACULTIES } from '../constants';
import { generateSyllabus, validateDegree } from '../services/geminiService';

interface OnboardingProps {
    onCreateUser: (profile: Omit<User, 'id' | 'xp_total' | 'rank' | 'friends' | 'stats' | 'gold_coins' | 'is_fatigued' | 'last_login' | 'streak' | 'studyNotes' | 'mana_crystals' | 'moodHistory' | 'syllabusProgress'>) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onCreateUser }) => {
    const [displayName, setDisplayName] = useState('');
    const [university, setUniversity] = useState(UNIVERSITIES[0]);
    const [faculty, setFaculty] = useState(FACULTIES[0]);
    const [degreeName, setDegreeName] = useState('');
    const [academicYear, setAcademicYear] = useState(1);
    const [avatar, setAvatar] = useState(AVATAR_OPTIONS[0]);
    const [error, setError] = useState('');
    const [isInitializing, setIsInitializing] = useState(false);
    const [loadingText, setLoadingText] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!displayName || !degreeName) {
            setError('Please fill out all fields to register as a Hunter.');
            return;
        }
        setError('');
        setIsInitializing(true);
        
        try {
            setLoadingText("ESTABLISHING CONNECTION TO HUNTER DATABASE...");
            await new Promise(r => setTimeout(r, 800));

            // Verification Step
            setLoadingText("VERIFYING ACADEMIC CREDENTIALS...");
            const validation = await validateDegree(university, degreeName);
            
            if (!validation.isValid) {
                throw new Error(validation.message || "Invalid Degree Recognized");
            }

            // Use the corrected/formal name
            const officialDegreeName = validation.formalName || degreeName;
            
            setLoadingText(`DOWNLOADING SYLLABUS FOR ${officialDegreeName.toUpperCase()}...`);
            const modules = await generateSyllabus(university, officialDegreeName, academicYear);
            
            setLoadingText("FINALIZING AWAKENING SEQUENCE...");
            await new Promise(r => setTimeout(r, 800));

            onCreateUser({ 
                displayName, 
                university, 
                faculty, 
                degree_name: officialDegreeName, 
                academic_year: academicYear, 
                avatar,
                enrolledModules: modules 
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : "System Error: Initialization failed.");
            setIsInitializing(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB Limit
                setError("Image file too large (Max 2MB).");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result as string);
                setError('');
            };
            reader.readAsDataURL(file);
        }
    };

    if (isInitializing) {
        return (
            <div className="w-full max-w-2xl flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin mb-6"></div>
                <h2 className="text-2xl font-hud font-bold text-white animate-pulse tracking-widest">{loadingText}</h2>
                <p className="text-[#00F0FF] font-mono text-xs mt-2">DO NOT CLOSE THE TERMINAL</p>
                <div className="w-64 h-1 bg-gray-800 mt-6 rounded-full overflow-hidden">
                    <div className="h-full bg-[#00F0FF] animate-progress"></div>
                </div>
                <style>{`
                    @keyframes progress {
                        0% { width: 0%; }
                        100% { width: 100%; }
                    }
                    .animate-progress {
                        animation: progress 2s ease-in-out infinite;
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="w-full max-w-2xl bg-[#121212] border border-[#333] p-8 shadow-2xl relative overflow-hidden">
            {/* Grid Background */}
            <div className="absolute inset-0 z-0 opacity-10" 
                style={{ backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
            </div>
            
            <div className="relative z-10">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-hud font-bold text-white tracking-widest mb-2">
                        SYSTEM <span className="text-[#00F0FF]">INITIALIZATION</span>
                    </h1>
                    <p className="text-gray-400 font-mono text-sm">Create your Hunter Profile to enter the dungeon.</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-xs font-mono text-[#00F0FF] mb-1 uppercase tracking-wider">Hunter Name</label>
                        <input
                            type="text"
                            value={displayName}
                            onChange={e => setDisplayName(e.target.value)}
                            placeholder="Enter Name"
                            className="w-full bg-[#050505] border border-gray-700 p-3 text-white focus:outline-none focus:border-[#00F0FF] transition-colors font-hud"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1 uppercase tracking-wider">University</label>
                            <select
                                value={university}
                                onChange={e => setUniversity(e.target.value)}
                                className="w-full bg-[#050505] border border-gray-700 p-3 text-white focus:outline-none focus:border-[#00F0FF]"
                            >
                                {UNIVERSITIES.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1 uppercase tracking-wider">Faculty</label>
                            <select
                                value={faculty}
                                onChange={e => setFaculty(e.target.value)}
                                className="w-full bg-[#050505] border border-gray-700 p-3 text-white focus:outline-none focus:border-[#00F0FF]"
                            >
                                {FACULTIES.map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1 uppercase tracking-wider">Degree Name</label>
                            <input
                                type="text"
                                value={degreeName}
                                onChange={e => setDegreeName(e.target.value)}
                                placeholder="e.g. BSc Computer Science"
                                className="w-full bg-[#050505] border border-gray-700 p-3 text-white focus:outline-none focus:border-[#00F0FF]"
                            />
                        </div>
                         <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1 uppercase tracking-wider">Academic Year</label>
                             <select
                                value={academicYear}
                                onChange={e => setAcademicYear(Number(e.target.value))}
                                className="w-full bg-[#050505] border border-gray-700 p-3 text-white focus:outline-none focus:border-[#00F0FF]"
                            >
                                {[1, 2, 3, 4, 5, 6].map(y => <option key={y} value={y}>Year {y}</option>)}
                            </select>
                        </div>
                    </div>


                    <div>
                        <label className="block text-xs font-mono text-gray-500 mb-3 uppercase tracking-wider">Avatar</label>
                        
                         <div className="flex items-start gap-4 mb-4">
                            <div className="w-20 h-20 rounded-full border-2 border-[#00F0FF] overflow-hidden flex-shrink-0">
                                <img src={avatar} alt="Selected" className="w-full h-full object-cover" />
                            </div>
                             <div className="flex-grow">
                                <button 
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-4 py-2 bg-gray-800 text-white text-xs uppercase tracking-wider border border-gray-600 hover:bg-gray-700 transition-colors w-full mb-2"
                                >
                                    Upload Custom Image
                                </button>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    onChange={handleFileUpload} 
                                    className="hidden" 
                                    accept="image/*"
                                />
                                <p className="text-[10px] text-gray-500">Max 2MB</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 justify-center bg-black/20 p-2 rounded-lg max-h-40 overflow-y-auto">
                            {AVATAR_OPTIONS.map(src => (
                                <button
                                    key={src}
                                    type="button"
                                    onClick={() => setAvatar(src)}
                                    className={`relative flex-shrink-0 w-12 h-12 border-2 transition-all rounded-full overflow-hidden ${avatar === src ? 'border-[#00F0FF] scale-110' : 'border-transparent opacity-50 hover:opacity-100'}`}
                                >
                                    <img src={src} alt="avatar" className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && <p className="text-center text-red-500 text-sm font-mono border border-red-900 bg-red-900/20 p-2">{error}</p>}

                    <button
                        type="submit"
                        className="w-full bg-[#00F0FF] text-black font-bold font-hud py-4 tracking-widest hover:bg-[#00F0FF]/80 transition-colors uppercase"
                    >
                        Awaken
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Onboarding;