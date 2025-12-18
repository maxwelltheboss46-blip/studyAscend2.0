import React, { useState, useMemo } from 'react';
import { generateQuiz } from '../services/geminiService';
import { COURSES } from '../constants';
import type { GeneratedQuiz, QuizDifficulty } from '../types';
import QuizView from './QuizView';
import { BookOpenIcon, SearchIcon } from './Icons';

interface QuizGeneratorProps {
    addXp: (amount: number, details: string[]) => void;
    enrolledModules?: string[];
    isDungeonBreak?: boolean;
    isLoadshedding?: boolean;
    onExtractShadow?: (title: string, content: string) => void;
}

const QuizGenerator: React.FC<QuizGeneratorProps> = ({ addXp, enrolledModules = [], isDungeonBreak = false, isLoadshedding = false, onExtractShadow }) => {
    const [searchQuery, setSearchQuery] = useState('');
    // Use the first enrolled module if available, otherwise default to first static course
    const [selectedModule, setSelectedModule] = useState(enrolledModules.length > 0 ? enrolledModules[0] : COURSES[0].id);
    const [selectedTopic, setSelectedTopic] = useState('General Review');
    const [difficulty, setDifficulty] = useState<QuizDifficulty>('medium');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [quiz, setQuiz] = useState<GeneratedQuiz | null>(null);
    const [useStaticCourses, setUseStaticCourses] = useState(enrolledModules.length === 0);

    const filteredCourses = useMemo(() => {
        if (!searchQuery) {
            return COURSES;
        }
        return COURSES.filter(course => 
            course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.category.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery]);

    const handleModuleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedModule(e.target.value);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setQuiz(null);
        try {
            // If using static courses, get the title, otherwise use the module string directly
            let courseTitle = selectedModule;
            if (useStaticCourses) {
                const c = COURSES.find(c => c.id === selectedModule);
                courseTitle = c ? c.title : selectedModule;
            }

            const generatedQuiz = await generateQuiz(courseTitle, selectedTopic, difficulty);
            if(generatedQuiz && generatedQuiz.questions && generatedQuiz.questions.length > 0){
                setQuiz(generatedQuiz);
            } else {
                setError("The generated quiz was empty. Please try again.");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };
    
    if (quiz) {
        return <QuizView 
            quiz={quiz} 
            difficulty={difficulty} 
            addXp={addXp} 
            onFinish={() => setQuiz(null)} 
            onExtractShadow={onExtractShadow || (() => {})}
            isDungeonBreak={isDungeonBreak}
            isLoadshedding={isLoadshedding}
        />;
    }

    return (
        <div className={`bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border shadow-lg ${isDungeonBreak ? 'border-red-800' : 'border-gray-700'}`}>
            <div className="flex items-center gap-3 mb-4">
                <BookOpenIcon className={`w-6 h-6 ${isDungeonBreak ? 'text-red-400' : 'text-indigo-400'}`} />
                <h2 className="text-xl font-bold text-white">Start a Study Session</h2>
            </div>

            <div className="flex items-center mb-4 text-sm text-gray-400 gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="radio" 
                        name="source" 
                        checked={!useStaticCourses && enrolledModules.length > 0} 
                        onChange={() => setUseStaticCourses(false)}
                        disabled={enrolledModules.length === 0}
                    />
                    My Enrolled Modules
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="radio" 
                        name="source" 
                        checked={useStaticCourses} 
                        onChange={() => setUseStaticCourses(true)}
                    />
                    Public Course Database
                </label>
            </div>

            {useStaticCourses && (
                <div className="mb-4">
                    <label htmlFor="search" className="block text-sm font-medium text-gray-300 mb-1">Search Database</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <SearchIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            id="search"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="e.g., Physics, History..."
                            className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 pl-10 pr-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                    <label htmlFor="course" className="block text-sm font-medium text-gray-300 mb-1">
                        {useStaticCourses ? "Course" : "Module"}
                    </label>
                    <select 
                        id="course" 
                        value={selectedModule} 
                        onChange={handleModuleChange} 
                        className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        {!useStaticCourses ? (
                            enrolledModules.map(mod => <option key={mod} value={mod}>{mod}</option>)
                        ) : (
                            filteredCourses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)
                        )}
                    </select>
                </div>
                
                <div>
                    <label htmlFor="topic" className="block text-sm font-medium text-gray-300 mb-1">Topic</label>
                    {useStaticCourses ? (
                        <select id="topic" value={selectedTopic} onChange={e => setSelectedTopic(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                             {/* Simplified topic selection for static courses for now */}
                             {COURSES.find(c => c.id === selectedModule)?.topics.map(t => (
                                 <option key={t} value={t}>{t}</option>
                             )) || <option value="General">General Review</option>}
                        </select>
                    ) : (
                        <input 
                            type="text" 
                            id="topic" 
                            value={selectedTopic} 
                            onChange={e => setSelectedTopic(e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="e.g. Chapter 1, Integration..."
                        />
                    )}
                </div>

                <div>
                    <label htmlFor="difficulty" className="block text-sm font-medium text-gray-300 mb-1">Difficulty</label>
                    <select id="difficulty" value={difficulty} onChange={e => setDifficulty(e.target.value as QuizDifficulty)} className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                    </select>
                </div>
                <div className="sm:col-span-3">
                    <button type="submit" disabled={isLoading} className={`w-full mt-2 inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 ${isDungeonBreak ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                        {isLoading ? (
                           <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : 'Enter Dungeon'}
                    </button>
                </div>
            </form>
            {error && <p className="mt-4 text-center text-red-400">{error}</p>}
        </div>
    );
};

export default QuizGenerator;