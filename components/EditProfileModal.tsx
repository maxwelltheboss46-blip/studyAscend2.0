import React, { useState, useRef } from 'react';
import type { User } from '../types';
import { AVATAR_OPTIONS } from '../constants';
import { XCircleIcon } from './Icons';

interface EditProfileModalProps {
    user: User;
    onUpdateUser: (updatedProfileData: Partial<Omit<User, 'id' | 'xp_total' | 'rank' | 'friends'>>) => void;
    onClose: () => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ user, onUpdateUser, onClose }) => {
    const [displayName, setDisplayName] = useState(user.displayName);
    const [university, setUniversity] = useState(user.university);
    const [degreeName, setDegreeName] = useState(user.degree_name);
    const [faculty, setFaculty] = useState(user.faculty);
    const [avatar, setAvatar] = useState(user.avatar);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!displayName || !university || !degreeName || !faculty) {
            setError('Please fill out all fields.');
            return;
        }
        setError('');
        onUpdateUser({ displayName, university, degree_name: degreeName, faculty, avatar });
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

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-lg bg-gray-800 rounded-xl p-8 border border-gray-700 shadow-lg relative animate-fade-in max-h-[90vh] overflow-y-auto">
                <style>{`
                    @keyframes fade-in {
                        from { opacity: 0; transform: translateY(-10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
                `}</style>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
                    <XCircleIcon className="w-8 h-8"/>
                </button>
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-white">Edit Profile</h1>
                    <p className="text-gray-400 mt-2">Customize your scholar profile.</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="displayName" className="block text-sm font-medium text-gray-300 mb-1">Display Name</label>
                        <input
                            id="displayName"
                            type="text"
                            value={displayName}
                            onChange={e => setDisplayName(e.target.value)}
                            placeholder="e.g., Alex the Scholar"
                            className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    
                    <div>
                        <label htmlFor="university" className="block text-sm font-medium text-gray-300 mb-1">Institution / School</label>
                        <input
                            id="university"
                            type="text"
                            value={university}
                            onChange={e => setUniversity(e.target.value)}
                            placeholder="e.g., Quantum University"
                            className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="degreeName" className="block text-sm font-medium text-gray-300 mb-1">Degree Name</label>
                        <input
                            id="degreeName"
                            type="text"
                            value={degreeName}
                            onChange={e => setDegreeName(e.target.value)}
                            placeholder="e.g., BSc Computer Science"
                            className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="faculty" className="block text-sm font-medium text-gray-300 mb-1">Faculty</label>
                        <input
                            id="faculty"
                            type="text"
                            value={faculty}
                            onChange={e => setFaculty(e.target.value)}
                            placeholder="e.g., Science"
                            className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Avatar</label>
                        <div className="flex flex-col gap-4">
                             {/* Current/Preview */}
                             <div className="flex items-center gap-4">
                                <img src={avatar} alt="Current Avatar" className="w-16 h-16 rounded-full border-2 border-indigo-500 object-cover" />
                                <div className="flex-1">
                                     <button 
                                        type="button" 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="text-sm bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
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
                                    <p className="text-xs text-gray-500 mt-1">Max 2MB</p>
                                </div>
                             </div>

                             {/* Presets */}
                             <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Or select a preset</p>
                            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                                {AVATAR_OPTIONS.map(src => (
                                    <button
                                        key={src}
                                        type="button"
                                        onClick={() => setAvatar(src)}
                                        className={`rounded-full p-0.5 transition-all duration-200 aspect-square ${avatar === src ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-gray-800' : 'opacity-70 hover:opacity-100 hover:scale-110'}`}
                                    >
                                        <img
                                            src={src}
                                            alt="Avatar option"
                                            className="w-full h-full rounded-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {error && <p className="text-center text-red-400 text-sm">{error}</p>}

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full inline-flex justify-center items-center px-6 py-3 border border-gray-600 text-base font-medium rounded-md shadow-sm text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 focus:ring-offset-gray-900 transition-all duration-200"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 transition-all duration-200"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProfileModal;