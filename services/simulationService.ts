
import { User, ChatMessage, Beacon, StudyNote } from '../types';
import { SEEDED_USERS } from '../constants';

const BOT_MESSAGES = [
    "Anyone active for a Pomodoro session?",
    "Just finished the Calculus III quiz. That boss fight was brutal.",
    "Does anyone have notes for ECON1000?",
    "Red Gate detected in the Engineering building!",
    "I need 500 more XP to hit Chancellor's Elite.",
    "Who is online? Let's raid the Physics syllabus.",
    "My focus stats are dropping, need coffee.",
    "Found a shortcut for the Linear Algebra proof!",
    "Server maintenance coming up? Or just my wifi?",
    "Can someone explain Eigenvectors like I'm 5?",
    "Selling my old textbooks, check the Auction House!",
];

const LOCATIONS = [
    "Library Lvl 3", "Science Stadium", "Matrix Student Center", "Great Hall", "Engineering Labs", "Medical Campus Cafeteria", "Law Lawns", "Wits Art Museum"
];

const SUBJECTS = [
    "Linear Algebra", "Commercial Law", "Anatomy", "Thermodynamics", "Data Structures", "Macroeconomics", "Organic Chemistry", "Roman Law"
];

const NOTE_TITLES = [
    "Quick Revision for ", "Secret Formula Sheet: ", "Exam Prep 101: ", "Mind Map for ", "Summary of "
];

export const getRandomBot = (excludeUserId: string): User => {
    const bots = SEEDED_USERS.filter(u => u.id !== excludeUserId);
    return bots[Math.floor(Math.random() * bots.length)];
};

export const generateBotMessage = (guildId: string, bots: User[]): ChatMessage => {
    const sender = bots[Math.floor(Math.random() * bots.length)];
    return {
        id: `msg_bot_${Date.now()}`,
        senderId: sender.id,
        senderName: sender.displayName,
        senderAvatar: sender.avatar,
        text: BOT_MESSAGES[Math.floor(Math.random() * BOT_MESSAGES.length)],
        timestamp: Date.now()
    };
};

export const generateBotBeacon = (bots: User[]): Beacon => {
    const sender = bots[Math.floor(Math.random() * bots.length)];
    return {
        id: `beacon_bot_${Date.now()}`,
        userId: sender.id,
        userName: sender.displayName,
        userAvatar: sender.avatar,
        location: LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)],
        subject: SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)],
        message: "Requesting backup for study session.",
        timestamp: Date.now(),
        isActive: true
    };
};

export const simulateXpGain = (bots: User[]): { userId: string, xpAmount: number } => {
    const bot = bots[Math.floor(Math.random() * bots.length)];
    // Random XP between 50 and 500
    const xp = Math.floor(Math.random() * 450) + 50;
    return { userId: bot.id, xpAmount: xp };
};

export const generateBotMarketItem = (bots: User[]): StudyNote => {
    const bot = bots[Math.floor(Math.random() * bots.length)];
    const subject = SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)];
    const title = NOTE_TITLES[Math.floor(Math.random() * NOTE_TITLES.length)] + subject;
    
    return {
        id: `market_bot_${Date.now()}`,
        title: title,
        moduleCode: subject.substring(0, 3).toUpperCase() + '100',
        content: "# Auto Generated Content\nThis is a simulated note listed by a bot.",
        authorName: bot.displayName,
        timestamp: Date.now(),
        type: 'MANUAL',
        tags: [subject, 'Notes'],
        price: Math.floor(Math.random() * 800) + 50
    };
};
