import React, { useState, useEffect } from 'react';
import type { GeneratedQuiz, QuizDifficulty } from '../types';
import { calculateXP } from '../constants';
import { CheckCircleIcon, XCircleIcon } from './Icons';
import { generateShadowCard } from '../services/geminiService';

interface QuizViewProps {
  quiz: GeneratedQuiz;
  difficulty: QuizDifficulty;
  addXp: (amount: number, details: string[]) => void;
  onFinish: () => void;
  onExtractShadow: (quizTitle: string, quizContent: string) => void;
  isDungeonBreak?: boolean;
  isLoadshedding?: boolean;
}

const QuizView: React.FC<QuizViewProps> = ({ quiz, difficulty, addXp, onFinish, onExtractShadow, isDungeonBreak = false, isLoadshedding = false }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  
  // XP Logic State
  const [startTime] = useState(Date.now());
  const [streak, setStreak] = useState(0);

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const isQuizFinished = currentQuestionIndex >= quiz.questions.length;

  const handleAnswerSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);
    if (option === currentQuestion.correctAnswer) {
      setCorrectAnswers(prev => prev + 1);
      setStreak(prev => prev + 1);
    } else {
        setStreak(0); // Reset streak on fail
    }
  };

  const handleNext = () => {
    setIsAnswered(false);
    setSelectedAnswer(null);
    setCurrentQuestionIndex(prev => prev + 1);
  };
  
  const handleFinish = () => {
      onFinish();
  };

  const handleExtraction = () => {
      // Create a prompt string from the quiz questions to generate summary
      const content = quiz.questions.map(q => `Q: ${q.question}\nA: ${q.correctAnswer}\nExp: ${q.explanation}`).join('\n\n');
      onExtractShadow(quiz.quest_title || "Unknown Quest", content);
      onFinish(); // Close quiz after extraction
  };

  if (isQuizFinished) {
    const endTime = Date.now();
    const timeTakenSeconds = (endTime - startTime) / 1000;
    
    // In a real app, isFatigued comes from User context
    const xpResult = calculateXP(difficulty, timeTakenSeconds, streak, false, quiz.questions.length, correctAnswers, isDungeonBreak, isLoadshedding);
    
    return (
      <div className={`bg-[#121212] border-2 ${isDungeonBreak ? 'border-red-600' : 'border-[#333]'} p-8 text-center shadow-2xl max-w-lg mx-auto relative overflow-hidden`}>
        <div className={`absolute top-0 left-0 w-full h-1 ${isDungeonBreak ? 'bg-red-600' : 'bg-[#00F0FF]'}`}></div>
        <h2 className="text-3xl font-hud font-bold text-white mb-4">DUNGEON CLEARED</h2>
        
        <div className="mb-8">
            <p className="text-gray-400 text-sm font-mono mb-1">COMPLETION RATE</p>
            <p className="text-4xl font-bold text-white">{correctAnswers} / {quiz.questions.length}</p>
        </div>

        <div className="bg-[#050505] p-6 border border-gray-800 mb-8 text-left">
            <p className={`${isDungeonBreak ? 'text-red-500' : 'text-[#00F0FF]'} font-mono text-sm mb-2 border-b border-gray-800 pb-2`}>REWARD SUMMARY</p>
            {xpResult.details.map((detail, i) => (
                <p key={i} className="text-gray-400 text-xs font-mono">{detail}</p>
            ))}
            <div className="mt-4 pt-4 border-t border-gray-700 flex justify-between items-center">
                <span className="text-white font-bold">TOTAL XP</span>
                <span className="text-2xl text-[#facc15] font-hud">+{xpResult.totalXp}</span>
            </div>
        </div>

        <div className="space-y-3">
             <button 
                onClick={handleExtraction}
                className="w-full bg-purple-700 text-white font-bold py-3 font-hud hover:bg-purple-600 transition-colors shadow-[0_0_15px_rgba(126,34,206,0.5)] border border-purple-500"
            >
              ARISE (EXTRACT SHADOW)
            </button>
            
            <button 
                onClick={() => {
                    addXp(xpResult.totalXp, xpResult.details);
                    handleFinish();
                }} 
                className={`w-full ${isDungeonBreak ? 'bg-red-600 hover:bg-red-500' : 'bg-[#00F0FF] hover:bg-[#00F0FF]/80'} text-black font-bold py-3 font-hud transition-colors`}
            >
              CLAIM REWARDS
            </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-[#121212] border ${isDungeonBreak ? 'border-red-900' : 'border-[#333]'} shadow-2xl relative`}>
      {/* HUD Header */}
      <div className={`px-6 py-4 border-b ${isDungeonBreak ? 'bg-red-900/20 border-red-900' : 'bg-[#0a0a0a] border-[#333]'} flex justify-between items-center`}>
        <div>
            <span className="text-xs text-gray-500 font-mono block">QUEST</span>
            <span className={`${isDungeonBreak ? 'text-red-500' : 'text-[#00F0FF]'} font-hud text-sm`}>{quiz.quest_title || "Daily Quiz"}</span>
        </div>
        <div className="text-right">
             <span className="text-xs text-gray-500 font-mono block">PROGRESS</span>
             <span className="text-white font-mono">{currentQuestionIndex + 1} / {quiz.questions.length}</span>
        </div>
      </div>

      <div className="p-6">
        <p className="text-lg text-white mb-8 font-medium leading-relaxed">{currentQuestion.question}</p>
        
        <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
            const isCorrect = option === currentQuestion.correctAnswer;
            const isSelected = option === selectedAnswer;
            
            let containerClass = "border border-gray-700 bg-[#1a1a1a] hover:bg-[#222]";
            let textClass = "text-gray-300";

            if(isAnswered) {
                if (isCorrect) {
                    containerClass = "border-[#4ade80] bg-[#4ade80]/10";
                    textClass = "text-[#4ade80]";
                } else if (isSelected && !isCorrect) {
                    containerClass = "border-[#f87171] bg-[#f87171]/10";
                    textClass = "text-[#f87171]";
                } else {
                    containerClass = "border-gray-800 opacity-50";
                }
            }

            return (
                <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                disabled={isAnswered}
                className={`w-full text-left p-4 transition-all duration-200 flex items-center justify-between group ${containerClass}`}
                >
                <div className="flex items-center gap-3">
                    <span className={`font-mono text-xs w-6 h-6 flex items-center justify-center border ${isAnswered && (isCorrect || isSelected) ? 'border-current' : 'border-gray-600'} rounded-sm`}>
                        {String.fromCharCode(65 + index)}
                    </span>
                    <span className={`font-medium ${textClass}`}>{option}</span>
                </div>
                {isAnswered && isCorrect && <CheckCircleIcon className="w-5 h-5 text-[#4ade80]"/>}
                {isAnswered && isSelected && !isCorrect && <XCircleIcon className="w-5 h-5 text-[#f87171]"/>}
                </button>
            );
            })}
        </div>

        {isAnswered && (
            <div className="mt-6 p-4 bg-[#0a0a0a] border-l-2 border-[#00F0FF]">
                <p className="text-[#00F0FF] text-xs font-mono mb-1">SYSTEM MESSAGE</p>
                <p className="text-gray-300 text-sm">{currentQuestion.explanation}</p>
                {currentQuestion.stat_type && (
                     <p className="text-gray-500 text-[10px] font-mono mt-2 uppercase">Buffs: {currentQuestion.stat_type}</p>
                )}
            </div>
        )}

        {isAnswered && (
            <button onClick={handleNext} className="w-full mt-6 bg-white text-black font-bold py-3 hover:bg-gray-200 transition-colors font-hud">
            NEXT STAGE
            </button>
        )}
      </div>
    </div>
  );
};

export default QuizView;