
import React, { useState, useCallback, useEffect } from 'react';
import { SEEDED_USERS, getRankForXp, MARKETPLACE_NOTES, SEEDED_CHATS } from './constants';
import { Rank } from './types';
import type { User, StudyNote, SyllabusEntry, MoodEntry, ChatMessage, Beacon } from './types';
import Dashboard from './components/Dashboard';
import Leaderboard from './components/Leaderboard';
import Header from './components/Header';
import LevelUpModal from './components/LevelUpModal';
import Guilds from './components/Guilds';
import Friends from './components/Friends';
import Onboarding from './components/Onboarding';
import EditProfileModal from './components/EditProfileModal';
import Grimoire from './components/Grimoire';
import Marketplace from './components/Marketplace';
import Beacons from './components/Beacons';
import Calendar from './components/Calendar';
import NotificationToast, { SystemNotification } from './components/NotificationToast';
import { generateShadowCard } from './services/geminiService';
import { generateBotMessage, generateBotBeacon, simulateXpGain, generateBotMarketItem } from './services/simulationService';

export type View = 'dashboard' | 'leaderboard' | 'guilds' | 'friends' | 'grimoire' | 'auction' | 'beacons' | 'calendar';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newRank, setNewRank] = useState<Rank | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isDungeonBreak, setIsDungeonBreak] = useState(false);
  const [isLoadshedding, setIsLoadshedding] = useState(false);
  
  // Simulation State (The "Living" World)
  const [allUsers, setAllUsers] = useState<User[]>(SEEDED_USERS);
  const [guildChats, setGuildChats] = useState<Record<string, ChatMessage[]>>(SEEDED_CHATS);
  const [activeBeacons, setActiveBeacons] = useState<Beacon[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  
  // Market State
  const [marketNotes, setMarketNotes] = useState<StudyNote[]>(MARKETPLACE_NOTES);

  // --- SIMULATION ENGINE ---
  const addNotification = (message: string, type: SystemNotification['type']) => {
      const id = Date.now().toString();
      setNotifications(prev => [...prev, { id, message, type }]);
      // Auto dismiss
      setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== id));
      }, 5000);
  };

  useEffect(() => {
    if (!currentUser) return;

    // Simulation Interval (Every 6 seconds something happens - slightly faster to feel alive)
    const interval = setInterval(() => {
        const rand = Math.random();
        const bots = allUsers.filter(u => u.id !== currentUser.id);

        if (rand < 0.4) {
            // 40% Chance: Bot gains XP (Leaderboard shifts)
            const { userId, xpAmount } = simulateXpGain(bots);
            setAllUsers(prev => prev.map(u => {
                if (u.id === userId) {
                    const newXp = u.xp_total + xpAmount;
                    const oldRank = getRankForXp(u.xp_total).rank;
                    const newRank = getRankForXp(newXp).rank;
                    if (oldRank !== newRank) {
                        addNotification(`${u.displayName} ascended to ${newRank}!`, 'ACHIEVEMENT');
                    }
                    return { ...u, xp_total: newXp };
                }
                return u;
            }));
        } else if (rand < 0.65 && currentUser.guildId) {
            // 25% Chance: Bot sends chat message
            const msg = generateBotMessage(currentUser.guildId, bots);
            setGuildChats(prev => ({
                ...prev,
                [currentUser.guildId!]: [...(prev[currentUser.guildId!] || []), msg]
            }));
            // Only notify if looking at something else, otherwise it's annoying
            if (activeView !== 'guilds') {
                 addNotification(`Guild: ${msg.senderName} sent a message.`, 'MESSAGE');
            }
        } else if (rand < 0.8) {
             // 15% Chance: Bot drops a beacon
             const beacon = generateBotBeacon(bots);
             setActiveBeacons(prev => [beacon, ...prev]);
             addNotification(`Signal detected: ${beacon.userName} is studying ${beacon.subject}.`, 'BEACON');
        } else if (rand < 0.9) {
            // 10% Chance: Bot lists item on market
            const newItem = generateBotMarketItem(bots);
            setMarketNotes(prev => [newItem, ...prev]);
            // Subtle notification
        }
        // Remaining 10%: Silence

    }, 6000);

    return () => clearInterval(interval);
  }, [currentUser, allUsers, activeView]);

  // Dungeon Break Logic (Exam Season)
  useEffect(() => {
    const month = new Date().getMonth();
    // June (5) or November (10)
    if (month === 5 || month === 10) {
        setIsDungeonBreak(true);
    }
  }, []);

  // Loadshedding Filter Effect
  useEffect(() => {
      if (isLoadshedding) {
          document.body.style.filter = "contrast(1.2) brightness(0.8)";
      } else {
          document.body.style.filter = "none";
      }
  }, [isLoadshedding]);
  
  // Strict "Zero State" Initialization
  const handleCreateUser = (profile: any) => {
      const newUser: User = {
          ...profile,
          id: `user_${Date.now()}`,
          
          // RULE: ABSOLUTE ZERO STATE
          xp_total: 0,
          rank: Rank.Novice,
          gold_coins: 0,
          mana_crystals: 0,
          streak: 0, 
          
          stats: { focus: 10, logic: 10, memory: 10, speed: 10, accuracy: 10 },
          is_fatigued: false,
          last_login: Date.now(),
          friends: [],
          // Profile should include enrolledModules from Onboarding
          enrolledModules: profile.enrolledModules || [],
          studyNotes: [],
          moodHistory: [],
          syllabusProgress: []
      };
      
      // Update our dynamic user list, not just the constant
      setAllUsers([...allUsers, newUser]);
      setCurrentUser(newUser);
  };

  const handleUpdateUser = (updatedProfileData: any) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updatedProfileData };
    setCurrentUser(updatedUser);
    
    setAllUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    setIsEditingProfile(false);
  };

  const addXp = useCallback((amount: number, details?: string[]) => {
    if (!currentUser) return;
    
    const oldRankInfo = getRankForXp(currentUser.xp_total);
    const newXp = currentUser.xp_total + amount;
    const newRankInfo = getRankForXp(newXp);
    
    // Simple Gold Coin logic: 10% of XP earned
    const earnedGold = Math.floor(amount * 0.1);
    const newGold = currentUser.gold_coins + earnedGold;
    
    if (newRankInfo.rank !== oldRankInfo.rank) {
      setNewRank(newRankInfo.rank);
      setShowLevelUp(true);
      addNotification(`LEVEL UP! You are now ${newRankInfo.rank}`, 'ACHIEVEMENT');
    }
    
    const updatedUser = { ...currentUser, xp_total: newXp, rank: newRankInfo.rank, gold_coins: newGold };
    setCurrentUser(updatedUser);
    setAllUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));

  }, [currentUser]);
  
  const handleAddNote = (note: StudyNote) => {
      if (!currentUser) return;
      const updatedUser = { ...currentUser, studyNotes: [note, ...currentUser.studyNotes] };
      setCurrentUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const handleUpdateNote = (updatedNote: StudyNote) => {
      if (!currentUser) return;
      const noteIndex = currentUser.studyNotes.findIndex(n => n.id === updatedNote.id);
      if (noteIndex === -1) return;
      
      const newNotes = [...currentUser.studyNotes];
      newNotes[noteIndex] = updatedNote;
      
      const updatedUser = { ...currentUser, studyNotes: newNotes };
      setCurrentUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const handleShareNote = (noteId: string, friendId: string) => {
      if (!currentUser) return;
      
      const noteToShare = currentUser.studyNotes.find(n => n.id === noteId);
      if (!noteToShare) return;

      const friend = allUsers.find(u => u.id === friendId);
      if (friend) {
          addNotification(`Transmitted "${noteToShare.title}" to ${friend.displayName}.`, 'MESSAGE');
      }
  };
  
  const handleAddFriend = (friendId: string) => {
      if (!currentUser) return;
      if (currentUser.friends.includes(friendId)) return;
      
      const updatedUser = { ...currentUser, friends: [...currentUser.friends, friendId] };
      setCurrentUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
      
      const friend = allUsers.find(u => u.id === friendId);
      if (friend) {
          addNotification(`You are now allies with ${friend.displayName}.`, 'ACHIEVEMENT');
      }
  };

  const handleSendGuildMessage = (text: string) => {
      if (!currentUser || !currentUser.guildId) return;
      
      const msg: ChatMessage = {
          id: `msg_${Date.now()}`,
          senderId: currentUser.id,
          senderName: currentUser.displayName,
          senderAvatar: currentUser.avatar,
          text,
          timestamp: Date.now()
      };
      
      setGuildChats(prev => ({
          ...prev,
          [currentUser.guildId!]: [...(prev[currentUser.guildId!] || []), msg]
      }));
  };

  const handleDropBeacon = (beacon: Beacon) => {
      setActiveBeacons(prev => [beacon, ...prev]);
      addNotification('Signal Flare Deployed. Waiting for allies...', 'BEACON');
  };

  const handleManaRecovered = () => {
    if (!currentUser) return;
    const earnedMana = 10;
    const earnedXp = 50;
    
    const updatedUser = { 
        ...currentUser, 
        mana_crystals: (currentUser.mana_crystals || 0) + earnedMana,
        xp_total: currentUser.xp_total + earnedXp
    };
    
    setCurrentUser(updatedUser);
    setAllUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    
    addNotification("Mana Recovered! +50 XP, +10 Crystals.", 'ALERT');
  };

  const handleBuyNote = (note: StudyNote) => {
      if (!currentUser) return;
      if (currentUser.gold_coins < (note.price || 0)) return;

      const updatedUser = {
          ...currentUser,
          gold_coins: currentUser.gold_coins - (note.price || 0),
          studyNotes: [{ ...note, id: `bought_${Date.now()}` }, ...currentUser.studyNotes]
      };
      
      setCurrentUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
      addNotification(`Acquired "${note.title}".`, 'ACHIEVEMENT');
  };

  const handleSellNote = (note: StudyNote, price: number) => {
      const marketItem: StudyNote = { ...note, price, id: `market_${note.id}_${Date.now()}` };
      setMarketNotes([marketItem, ...marketNotes]);
      addNotification('Item listed on Hunter Marketplace.', 'ALERT');
  };

  const handleExtractShadow = async (quizTitle: string, quizContent: string) => {
      if (!currentUser) return;
      try {
        const shadow = await generateShadowCard(quizTitle, quizContent);
        const newNote: StudyNote = {
            id: `shadow_${Date.now()}`,
            title: shadow.title,
            moduleCode: 'SHADOW-ARMY',
            content: shadow.content,
            authorName: 'Shadow Monarch', // or user.displayName
            timestamp: Date.now(),
            type: 'SHADOW',
            tags: shadow.tags,
            isShadow: true
        };
        handleAddNote(newNote);
        addNotification("Shadow Extracted successfully!", 'ACHIEVEMENT');
      } catch (error) {
          console.error(error);
          addNotification("Extraction Failed.", 'ALERT');
      }
  };
  
  const handleSaveSyllabus = (syllabus: SyllabusEntry) => {
      if (!currentUser) return;
      const others = currentUser.syllabusProgress.filter(s => s.moduleCode !== syllabus.moduleCode);
      const updatedUser = { ...currentUser, syllabusProgress: [syllabus, ...others] };
      setCurrentUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const handleSaveMood = (mood: MoodEntry) => {
      if (!currentUser) return;
      const updatedUser = { ...currentUser, moodHistory: [mood, ...currentUser.moodHistory] };
      setCurrentUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const handleCloseModal = () => {
    setShowLevelUp(false);
    setNewRank(null);
  };

  if (!currentUser) {
    return (
        <div className="min-h-screen bg-[#050505] font-sans text-gray-200 flex items-center justify-center p-4">
            <Onboarding onCreateUser={handleCreateUser} />
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] font-sans text-gray-200 selection:bg-[#00F0FF] selection:text-black">
      <NotificationToast notifications={notifications} />
      
      <div className="container mx-auto max-w-6xl p-4 lg:p-8">
        <Header activeView={activeView} setActiveView={setActiveView} />
        <main className="mt-6">
          {activeView === 'dashboard' && <Dashboard 
              user={currentUser} 
              addXp={addXp} 
              setActiveView={setActiveView} 
              onEditProfile={() => setIsEditingProfile(true)}
              onManaRecovered={handleManaRecovered}
              isDungeonBreak={isDungeonBreak}
              isLoadshedding={isLoadshedding}
              toggleLoadshedding={() => setIsLoadshedding(!isLoadshedding)}
              onExtractShadow={handleExtractShadow}
              onSaveSyllabus={handleSaveSyllabus}
              onSaveMood={handleSaveMood}
          />}
          {activeView === 'leaderboard' && <Leaderboard currentUser={currentUser} allUsers={allUsers} />}
          {activeView === 'guilds' && <Guilds user={currentUser} chats={guildChats} onSendMessage={handleSendGuildMessage} />}
          {activeView === 'friends' && <Friends user={currentUser} allUsers={allUsers} onAddFriend={handleAddFriend} />}
          {activeView === 'grimoire' && <Grimoire user={currentUser} onAddNote={handleAddNote} onUpdateNote={handleUpdateNote} onShareNote={handleShareNote} />}
          {activeView === 'auction' && <Marketplace 
              user={currentUser} 
              marketItems={marketNotes}
              onBuyNote={handleBuyNote} 
              onSellNote={handleSellNote}
          />}
          {activeView === 'beacons' && <Beacons user={currentUser} activeBeacons={activeBeacons} onDropBeacon={handleDropBeacon} />}
          {activeView === 'calendar' && <Calendar user={currentUser} />}
        </main>
      </div>
      {showLevelUp && newRank && (
        <LevelUpModal newRank={newRank} onClose={handleCloseModal} />
      )}
      {isEditingProfile && (
        <EditProfileModal 
          user={currentUser}
          onUpdateUser={handleUpdateUser}
          onClose={() => setIsEditingProfile(false)}
        />
      )}
    </div>
  );
};

export default App;
