export enum Rank {
  Novice = 'Novice',
  Achiever = 'Achiever',
  Merit = 'Merit',
  Distinction = 'Distinction',
  Deans_List = "Dean's List",
  Chancellors_Elite = "Chancellor's Elite"
}

export interface HunterStats {
  focus: number;
  logic: number;
  memory: number;
  speed: number;
  accuracy: number;
}

export interface StudyNote {
  id: string;
  title: string;
  moduleCode: string;
  content: string; // Markdown text
  authorName: string;
  timestamp: number;
  type: 'AI_GENERATED' | 'MANUAL' | 'SHADOW';
  tags: string[];
  price?: number; // For Hunter's Auction
  isShadow?: boolean; // If it's an extracted shadow (cheat sheet)
  audioUrl?: string; // For Podcast-ify
  isPodcastReady?: boolean;
}

export interface User {
  id: string;
  displayName: string; // Hunter Name
  university: string;
  degree_name: string;
  faculty: string;
  academic_year: number;
  avatar: string;
  
  // Progression
  xp_total: number;
  rank: Rank;
  gold_coins: number;
  mana_crystals: number; // New Currency for skips/special items
  streak: number; 
  enrolledModules: string[]; 
  studyNotes: StudyNote[]; 
  
  // Hunter Stats
  stats: HunterStats;
  
  // Status
  is_fatigued: boolean;
  last_login: number;

  guildId?: string;
  friends: string[];
  
  // New Features
  moodHistory: MoodEntry[];
  syllabusProgress: SyllabusEntry[];
}

export interface Course {
  id: string;
  title: string;
  category: string;
  topics: string[];
}

export interface RankThreshold {
  rank: Rank;
  minXp: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string; // Hex code or tailwind class
  glowColor: string; // For shadows
}

export interface LeaderboardEntry {
  user: User;
  position: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  stat_type?: keyof HunterStats; // Which stat this question buffs
}

export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export interface GeneratedQuiz {
  quest_title?: string;
  questions: QuizQuestion[];
}

export interface MissionGoal {
  description: string;
  target: number;
  current: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  goals: MissionGoal[];
}

export interface Guild {
  id: string;
  name: string;
  description: string;
  members: User[];
  activeMissionId?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: number;
}

// --- NEW TYPES ---

export interface Beacon {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  location: string;
  subject: string;
  message: string;
  timestamp: number;
  isActive: boolean;
}

export interface MoodEntry {
  date: string; // ISO Date string
  mood: 'Terrible' | 'Bad' | 'Neutral' | 'Good' | 'Amazing';
  note: string;
}

export interface SyllabusEntry {
  moduleCode: string;
  topics: {
    topicName: string;
    dueDate: string; // ISO Date
    completed: boolean;
  }[];
}