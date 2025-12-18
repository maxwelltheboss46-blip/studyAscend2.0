import React, { useEffect, useState } from 'react';

export interface SystemNotification {
  id: string;
  message: string;
  type: 'ACHIEVEMENT' | 'MESSAGE' | 'ALERT' | 'BEACON';
}

const NotificationToast: React.FC<{ notifications: SystemNotification[] }> = ({ notifications }) => {
  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {notifications.map((notif) => (
        <div 
          key={notif.id} 
          className="bg-gray-900/90 backdrop-blur border border-gray-700 p-4 rounded shadow-2xl flex items-center gap-3 animate-slide-in max-w-sm"
        >
          <div className={`w-2 h-full absolute left-0 top-0 bottom-0 rounded-l ${
            notif.type === 'ACHIEVEMENT' ? 'bg-[#facc15]' :
            notif.type === 'ALERT' ? 'bg-red-500' :
            notif.type === 'BEACON' ? 'bg-[#00F0FF]' : 'bg-purple-500'
          }`}></div>
          
          <div className="ml-2">
            <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">{notif.type}</p>
            <p className="text-sm font-bold text-white">{notif.message}</p>
          </div>
        </div>
      ))}
      <style>{`
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default NotificationToast;