
import { Rank } from './types';
import type { RankThreshold, User, Course, LeaderboardEntry, QuizDifficulty, Guild, Mission, ChatMessage, StudyNote } from './types';
import { ShieldBeginnerIcon, ShieldCheckIcon, ShieldLightningIcon, ShieldStarIcon, ShieldCrownIcon, ShieldLegendIcon } from './components/Icons';

export const RANK_THRESHOLDS: RankThreshold[] = [
  { rank: Rank.Novice, minXp: 0, icon: ShieldBeginnerIcon, color: 'text-white', glowColor: '#ffffff' },
  { rank: Rank.Achiever, minXp: 1000, icon: ShieldCheckIcon, color: 'text-[#4ade80]', glowColor: '#4ade80' }, // Green
  { rank: Rank.Merit, minXp: 5000, icon: ShieldLightningIcon, color: 'text-[#00F0FF]', glowColor: '#00F0FF' }, // Cyan
  { rank: Rank.Distinction, minXp: 15000, icon: ShieldStarIcon, color: 'text-[#c084fc]', glowColor: '#c084fc' }, // Purple
  { rank: Rank.Deans_List, minXp: 30000, icon: ShieldCrownIcon, color: 'text-[#facc15]', glowColor: '#facc15' }, // Gold
  { rank: Rank.Chancellors_Elite, minXp: 100000, icon: ShieldLegendIcon, color: 'text-[#f87171]', glowColor: '#f87171' } // Red
];

export const getRankForXp = (xp: number): RankThreshold => {
  let currentRank = RANK_THRESHOLDS[0];
  for (const rankInfo of RANK_THRESHOLDS) {
    if (xp >= rankInfo.minXp) {
      currentRank = rankInfo;
    } else {
      break;
    }
  }
  return currentRank;
};

export const UNIVERSITIES = [
    "University of Cape Town (UCT)",
    "University of the Witwatersrand (Wits)",
    "Stellenbosch University (SU)",
    "University of Pretoria (UP)",
    "University of Johannesburg (UJ)",
    "University of KwaZulu-Natal (UKZN)"
];

export const FACULTIES = [
    "Engineering & Built Environment",
    "Science",
    "Commerce, Law & Management",
    "Health Sciences",
    "Humanities"
];

const INITIAL_STATS = { focus: 10, logic: 10, memory: 10, speed: 10, accuracy: 10 };

// --- EXPANDED USER DATA ---

export const SEEDED_USERS: User[] = [
  // THE LEGENDS
  { 
      id: 'hunter01', displayName: 'Sung Jin-Woo', university: 'University of the Witwatersrand (Wits)', degree_name: 'BSc Computer Science', 
      faculty: 'Science', academic_year: 3, avatar: 'https://i.pravatar.cc/150?u=hunter01', 
      xp_total: 152000, rank: Rank.Chancellors_Elite, gold_coins: 8400, mana_crystals: 250,
      stats: { focus: 99, logic: 99, memory: 90, speed: 100, accuracy: 95 },
      is_fatigued: false, last_login: Date.now(), guildId: 'guild_ahjin', friends: ['hunter02', 'hunter05'],
      streak: 120, enrolledModules: ['COMS3003', 'COMS3005', 'MATH2000'],
      studyNotes: [], moodHistory: [], syllabusProgress: []
  },
  { 
      id: 'hunter02', displayName: 'Cha Hae-In', university: 'University of Cape Town (UCT)', degree_name: 'MBChB Medicine', 
      faculty: 'Health Sciences', academic_year: 4, avatar: 'https://i.pravatar.cc/150?u=hunter02', 
      xp_total: 98000, rank: Rank.Chancellors_Elite, gold_coins: 6100, mana_crystals: 180,
      stats: { focus: 95, logic: 88, memory: 98, speed: 85, accuracy: 99 },
      is_fatigued: false, last_login: Date.now(), guildId: 'guild_healers', friends: ['hunter01'],
      streak: 85, enrolledModules: ['SURG4000', 'MED4000'],
      studyNotes: [], moodHistory: [], syllabusProgress: []
  },
  // ELITE STUDENTS
  { 
      id: 'hunter03', displayName: 'Thomas Andre', university: 'Stellenbosch University (SU)', degree_name: 'BEng Mechatronics', 
      faculty: 'Engineering & Built Environment', academic_year: 4, avatar: 'https://i.pravatar.cc/150?u=hunter03', 
      xp_total: 42000, rank: Rank.Deans_List, gold_coins: 15000, mana_crystals: 500,
      stats: { focus: 80, logic: 95, memory: 70, speed: 60, accuracy: 90 },
      is_fatigued: false, last_login: Date.now() - 3600000, guildId: 'guild_knights', friends: [],
      streak: 4, enrolledModules: ['MECH414'],
      studyNotes: [], moodHistory: [], syllabusProgress: []
  },
  { 
      id: 'hunter04', displayName: 'Liu Zhigang', university: 'University of Pretoria (UP)', degree_name: 'BCom Accounting', 
      faculty: 'Commerce, Law & Management', academic_year: 3, avatar: 'https://i.pravatar.cc/150?u=hunter04', 
      xp_total: 38000, rank: Rank.Deans_List, gold_coins: 4500, mana_crystals: 120,
      stats: { focus: 92, logic: 90, memory: 85, speed: 75, accuracy: 95 },
      is_fatigued: true, last_login: Date.now(), guildId: 'guild_knights', friends: ['hunter03'],
      streak: 30, enrolledModules: ['ACC300'],
      studyNotes: [], moodHistory: [], syllabusProgress: []
  },
  // RISING STARS
  { 
      id: 'hunter05', displayName: 'Go Gun-Hee', university: 'University of Johannesburg (UJ)', degree_name: 'LLB Law', 
      faculty: 'Commerce, Law & Management', academic_year: 2, avatar: 'https://i.pravatar.cc/150?u=hunter05', 
      xp_total: 25000, rank: Rank.Distinction, gold_coins: 2200, mana_crystals: 45,
      stats: { focus: 85, logic: 92, memory: 90, speed: 50, accuracy: 88 },
      is_fatigued: false, last_login: Date.now() - 7200000, guildId: 'guild_law', friends: ['hunter01'],
      streak: 15, enrolledModules: ['LAW200'],
      studyNotes: [], moodHistory: [], syllabusProgress: []
  },
  { 
      id: 'hunter06', displayName: 'Baek Yoon-Ho', university: 'University of KwaZulu-Natal (UKZN)', degree_name: 'BSc Zoology', 
      faculty: 'Science', academic_year: 3, avatar: 'https://i.pravatar.cc/150?u=hunter06', 
      xp_total: 18000, rank: Rank.Distinction, gold_coins: 1800, mana_crystals: 30,
      stats: { focus: 70, logic: 75, memory: 80, speed: 95, accuracy: 70 },
      is_fatigued: false, last_login: Date.now(), guildId: 'guild_ahjin', friends: [],
      streak: 8, enrolledModules: ['ZOOL301'],
      studyNotes: [], moodHistory: [], syllabusProgress: []
  },
  { 
      id: 'hunter07', displayName: 'Choi Jong-In', university: 'Wits', degree_name: 'BSc Chem Eng', 
      faculty: 'Engineering & Built Environment', academic_year: 3, avatar: 'https://i.pravatar.cc/150?u=hunter07', 
      xp_total: 16500, rank: Rank.Distinction, gold_coins: 3000, mana_crystals: 100,
      stats: { focus: 90, logic: 85, memory: 75, speed: 80, accuracy: 85 },
      is_fatigued: false, last_login: Date.now(), guildId: 'guild_knights', friends: ['hunter03'],
      streak: 22, enrolledModules: ['CHEM302'],
      studyNotes: [], moodHistory: [], syllabusProgress: []
  },
  // THE GRINDERS (Mid-Range)
  { id: 'hunter08', displayName: 'Kanae Tawata', university: 'UCT', degree_name: 'BA Psychology', faculty: 'Humanities', academic_year: 2, avatar: 'https://i.pravatar.cc/150?u=hunter08', xp_total: 9500, rank: Rank.Merit, gold_coins: 800, mana_crystals: 10, stats: INITIAL_STATS, is_fatigued: false, last_login: Date.now(), streak: 5, enrolledModules: [], studyNotes: [], moodHistory: [], syllabusProgress: [], guildId: 'guild_healers', friends: [] },
  { id: 'hunter09', displayName: 'Kenzo T.', university: 'UP', degree_name: 'BSc Physics', faculty: 'Science', academic_year: 1, avatar: 'https://i.pravatar.cc/150?u=hunter09', xp_total: 7200, rank: Rank.Merit, gold_coins: 500, mana_crystals: 5, stats: INITIAL_STATS, is_fatigued: true, last_login: Date.now(), streak: 12, enrolledModules: [], studyNotes: [], moodHistory: [], syllabusProgress: [], guildId: 'guild_ahjin', friends: [] },
  { id: 'hunter10', displayName: 'Iron Body', university: 'UJ', degree_name: 'B Sport Science', faculty: 'Health Sciences', academic_year: 1, avatar: 'https://i.pravatar.cc/150?u=hunter10', xp_total: 5100, rank: Rank.Merit, gold_coins: 300, mana_crystals: 0, stats: INITIAL_STATS, is_fatigued: false, last_login: Date.now(), streak: 2, enrolledModules: [], studyNotes: [], moodHistory: [], syllabusProgress: [], guildId: 'guild_knights', friends: [] },
  
  // THE NOVICES
  { id: 'hunter11', displayName: 'Park Heejin', university: 'Wits', degree_name: 'BA Fine Arts', faculty: 'Humanities', academic_year: 1, avatar: 'https://i.pravatar.cc/150?u=hunter11', xp_total: 450, rank: Rank.Novice, gold_coins: 50, mana_crystals: 0, stats: INITIAL_STATS, is_fatigued: false, last_login: Date.now(), streak: 1, enrolledModules: [], studyNotes: [], moodHistory: [], syllabusProgress: [], friends: [] },
  { id: 'hunter12', displayName: 'Han Song-Yi', university: 'UCT', degree_name: 'BSc Math', faculty: 'Science', academic_year: 1, avatar: 'https://i.pravatar.cc/150?u=hunter12', xp_total: 890, rank: Rank.Novice, gold_coins: 120, mana_crystals: 0, stats: INITIAL_STATS, is_fatigued: false, last_login: Date.now(), streak: 3, enrolledModules: [], studyNotes: [], moodHistory: [], syllabusProgress: [], friends: [] },
  { id: 'hunter13', displayName: 'Yoo Jinho', university: 'Wits', degree_name: 'BCom General', faculty: 'Commerce', academic_year: 1, avatar: 'https://i.pravatar.cc/150?u=hunter13', xp_total: 1200, rank: Rank.Achiever, gold_coins: 9000, mana_crystals: 50, stats: INITIAL_STATS, is_fatigued: false, last_login: Date.now(), streak: 0, enrolledModules: [], studyNotes: [], moodHistory: [], syllabusProgress: [], guildId: 'guild_ahjin', friends: ['hunter01'] },
  { id: 'hunter14', displayName: 'Esil Radir', university: 'UP', degree_name: 'BArch Architecture', faculty: 'Engineering', academic_year: 2, avatar: 'https://i.pravatar.cc/150?u=hunter14', xp_total: 3200, rank: Rank.Achiever, gold_coins: 400, mana_crystals: 20, stats: INITIAL_STATS, is_fatigued: false, last_login: Date.now(), streak: 6, enrolledModules: [], studyNotes: [], moodHistory: [], syllabusProgress: [], friends: [] },
  { id: 'hunter15', displayName: 'Beru', university: 'SU', degree_name: 'PhD Entomology', faculty: 'Science', academic_year: 5, avatar: 'https://i.pravatar.cc/150?u=hunter15', xp_total: 135000, rank: Rank.Chancellors_Elite, gold_coins: 0, mana_crystals: 999, stats: INITIAL_STATS, is_fatigued: false, last_login: Date.now(), streak: 365, enrolledModules: [], studyNotes: [], moodHistory: [], syllabusProgress: [], guildId: 'guild_ahjin', friends: ['hunter01'] }
];

export const AVATAR_OPTIONS: string[] = [
    'https://i.pravatar.cc/150?u=a042581f4e29026024d',
    'https://i.pravatar.cc/150?u=a042581f4e29026704d',
    'https://i.pravatar.cc/150?u=a04258114e29026302d',
    'https://i.pravatar.cc/150?u=a04258114e29026702d',
    'https://i.pravatar.cc/150?u=a042581f4e29026024e',
    'https://i.pravatar.cc/150?u=a042581f4e29026704e',
    'https://i.pravatar.cc/150?u=a04258114e29026302e',
    'https://i.pravatar.cc/150?u=a04258114e29026702e',
    'https://i.pravatar.cc/150?u=hunter01',
    'https://i.pravatar.cc/150?u=hunter02',
    'https://i.pravatar.cc/150?u=hunter03',
    'https://i.pravatar.cc/150?u=hunter04'
];

export const LEADERBOARD_DATA: LeaderboardEntry[] = SEEDED_USERS
  .sort((a, b) => b.xp_total - a.xp_total)
  .map((user, index) => ({
    user,
    position: index + 1
  }));

export const COURSES: Course[] = [
    { id: 'cs_algo', title: 'Data Structures & Algorithms', category: 'Science', topics: ['Trees', 'Graphs', 'Dynamic Programming', 'Complexity'] },
    { id: 'eng_mech', title: 'Structural Mechanics', category: 'Engineering', topics: ['Stress & Strain', 'Trusses', 'Beam Deflection'] },
    { id: 'law_con', title: 'Constitutional Law', category: 'Law', topics: ['Bill of Rights', 'Separation of Powers', 'Rule of Law'] },
    { id: 'med_anat', title: 'Clinical Anatomy', category: 'Health', topics: ['Cardiovascular System', 'Nervous System', 'Musculoskeletal'] },
    { id: 'com_econ', title: 'Microeconomics II', category: 'Commerce', topics: ['Game Theory', 'Market Structures', 'Consumer Behavior'] },
    { id: 'psy_cog', title: 'Cognitive Psychology', category: 'Humanities', topics: ['Memory', 'Perception', 'Language'] },
    { id: 'arch_des', title: 'Architectural Design', category: 'Engineering', topics: ['Modernism', 'Sustainable Design', 'Urban Planning'] },
    { id: 'bio_gen', title: 'Genetics', category: 'Science', topics: ['DNA Replication', 'Mendelian Inheritance', 'Gene Expression'] }
  ];

export const SEEDED_GUILDS: Guild[] = [
    {
        id: 'guild_ahjin',
        name: 'The Ahjin Guild',
        description: 'A close-knit group of elite solo levelers. Quality over quantity.',
        members: SEEDED_USERS.filter(u => u.guildId === 'guild_ahjin'),
        activeMissionId: 'mission_raid',
    },
    {
        id: 'guild_knights',
        name: 'Knights of Engineering',
        description: 'The tankiest scholars. We survive 48-hour hackathons.',
        members: SEEDED_USERS.filter(u => u.guildId === 'guild_knights'),
        activeMissionId: 'mission_hack',
    },
    {
        id: 'guild_healers',
        name: 'Caduceus Healers',
        description: 'Medics and Biologists saving GPAs one tutorial at a time.',
        members: SEEDED_USERS.filter(u => u.guildId === 'guild_healers'),
        activeMissionId: 'mission_heal',
    },
    {
        id: 'guild_law',
        name: 'Justitia League',
        description: 'Defenders of the Constitution and late-night library slots.',
        members: SEEDED_USERS.filter(u => u.guildId === 'guild_law'),
    }
];

export const SEEDED_CHATS: Record<string, ChatMessage[]> = {
    'guild_ahjin': [
        { id: 'c1', senderId: 'hunter13', senderName: 'Yoo Jinho', senderAvatar: 'https://i.pravatar.cc/150?u=hunter13', text: "Boss! I reserved the group study room for us.", timestamp: Date.now() - 3600000 },
        { id: 'c2', senderId: 'hunter01', senderName: 'Sung Jin-Woo', senderAvatar: 'https://i.pravatar.cc/150?u=hunter01', text: "Good work. Don't forget the coffee.", timestamp: Date.now() - 3500000 },
        { id: 'c3', senderId: 'hunter06', senderName: 'Baek Yoon-Ho', senderAvatar: 'https://i.pravatar.cc/150?u=hunter06', text: "I might be late, Red Gate in Zoology lab (Surprise Test).", timestamp: Date.now() - 1200000 },
    ],
    'guild_knights': [
        { id: 'c4', senderId: 'hunter03', senderName: 'Thomas Andre', senderAvatar: 'https://i.pravatar.cc/150?u=hunter03', text: "WHO TOOK MY CALCULATOR?", timestamp: Date.now() - 5000000 },
        { id: 'c5', senderId: 'hunter07', senderName: 'Choi Jong-In', senderAvatar: 'https://i.pravatar.cc/150?u=hunter07', text: "Relax, I just borrowed it for the Thermo fluid sim.", timestamp: Date.now() - 4800000 },
    ],
    'guild_healers': [
        { id: 'c6', senderId: 'hunter02', senderName: 'Cha Hae-In', senderAvatar: 'https://i.pravatar.cc/150?u=hunter02', text: "Anatomy flashcards are uploaded to the Grimoire.", timestamp: Date.now() - 900000 },
        { id: 'c7', senderId: 'hunter08', senderName: 'Kanae Tawata', senderAvatar: 'https://i.pravatar.cc/150?u=hunter08', text: "You're a lifesaver, Vice-Guild Master!", timestamp: Date.now() - 600000 },
    ]
};

export const SEEDED_MISSIONS: Mission[] = [
    {
        id: 'mission_raid',
        title: 'S-Rank Gate: Finals Prep',
        description: 'A high-stakes mission to clear the semester syllabus before November.',
        xpReward: 10000,
        goals: [
            { description: 'Complete 5 Red Gate Quizzes', target: 5, current: 3 },
            { description: 'Guild Total XP: 500k', target: 500000, current: 420000 },
        ]
    },
    {
        id: 'mission_hack',
        title: 'Project Marathon',
        description: 'Survive the 48-hour coding/design sprint.',
        xpReward: 5000,
        goals: [
            { description: 'Caffeine consumed (L)', target: 50, current: 42 },
            { description: 'Bugs fixed', target: 100, current: 85 },
        ]
    },
    {
        id: 'mission_heal',
        title: 'Operation: Distinctions',
        description: 'Ensure every member passes Clinical Skills.',
        xpReward: 8000,
        goals: [
            { description: 'Study Guides Shared', target: 10, current: 7 },
        ]
    }
];

export const MARKETPLACE_NOTES: StudyNote[] = [
    { id: 'm1', title: 'Ultimate Calculus III Cheat Sheet', moduleCode: 'MATH3000', content: '...', authorName: 'Thomas Andre', timestamp: Date.now() - 100000, type: 'MANUAL', tags: ['Math', 'Calculus'], price: 500 },
    { id: 'm2', title: 'Organic Chemistry Mechanisms', moduleCode: 'CHEM2000', content: '...', authorName: 'Liu Zhigang', timestamp: Date.now() - 500000, type: 'MANUAL', tags: ['Chemistry'], price: 350 },
    { id: 'm3', title: 'Constitutional Law Cases 2024', moduleCode: 'LAW1000', content: '...', authorName: 'Go Gun-Hee', timestamp: Date.now() - 200000, type: 'MANUAL', tags: ['Law'], price: 800 },
    { id: 'm4', title: 'Python for Data Science Intro', moduleCode: 'COMS1000', content: '...', authorName: 'Sung Jin-Woo', timestamp: Date.now() - 800000, type: 'AI_GENERATED', tags: ['CS', 'Python'], price: 150 },
    { id: 'm5', title: 'Human Anatomy: The Heart', moduleCode: 'ANAT200', content: '...', authorName: 'Cha Hae-In', timestamp: Date.now() - 120000, type: 'MANUAL', tags: ['Medicine'], price: 600 },
    { id: 'm6', title: 'Structural Analysis Formulas', moduleCode: 'CIVN300', content: '...', authorName: 'Student A', timestamp: Date.now() - 4000000, type: 'MANUAL', tags: ['Engineering'], price: 200 },
];

// --- XP LOGIC ---

export const DIFFICULTY_BASE_XP: Record<QuizDifficulty, number> = {
  easy: 10,
  medium: 25,
  hard: 50
};

export const calculateXP = (
    difficulty: QuizDifficulty, 
    timeTakenSeconds: number, 
    streak: number, 
    isFatigued: boolean,
    totalQuestions: number,
    correctAnswers: number,
    isDungeonBreak: boolean = false,
    isLoadshedding: boolean = false
): { totalXp: number, details: string[] } => {
    
    // Base XP is per question correct
    const basePerQuestion = DIFFICULTY_BASE_XP[difficulty];
    const rawXp = correctAnswers * basePerQuestion;
    
    // Speed Bonus: Assuming 60s per question average expected
    const expectedTime = totalQuestions * 60;
    const speedMultiplier = timeTakenSeconds < expectedTime ? 1.2 : 1.0;
    
    // Streak Bonus: Max 1.5x
    const streakMultiplier = Math.min(1 + (streak / 10), 1.5);
    
    // Fatigue Penalty
    const fatigueMultiplier = isFatigued ? 0.5 : 1.0;

    // Dungeon Break Multiplier
    const breakMultiplier = isDungeonBreak ? 2.0 : 1.0;

    // Loadshedding Survivor Bonus
    const survivorMultiplier = isLoadshedding ? 1.5 : 1.0;

    let totalXp = rawXp * speedMultiplier * streakMultiplier * fatigueMultiplier * breakMultiplier * survivorMultiplier;
    totalXp = Math.round(totalXp);

    const details = [
        `Base XP: ${rawXp}`,
    ];
    if (speedMultiplier > 1) details.push("Speed Bonus: x1.2");
    if (streakMultiplier > 1) details.push(`Streak Bonus: x${streakMultiplier.toFixed(1)}`);
    if (isFatigued) details.push("Fatigue Penalty: x0.5");
    if (isDungeonBreak) details.push("DUNGEON BREAK: x2.0");
    if (isLoadshedding) details.push("SURVIVOR BONUS: x1.5");

    return { totalXp, details };
};
