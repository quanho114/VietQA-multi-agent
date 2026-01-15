
import React, { useState, useRef, useEffect } from 'react';
import { AppView, UserRole } from '../types';

interface HeaderProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
  user: any;
  onLogout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  onSwitchToAdmin?: () => void;
}

const LogoIcon = () => (
  <svg viewBox="0 0 200 200" className="w-10 h-10 drop-shadow-lg" xmlns="http://www.w3.org/2000/svg">
     <g stroke="currentColor" strokeWidth="2" opacity="0.6" className="text-blue-400">
        <line x1="50" y1="60" x2="80" y2="90" />
        <circle cx="50" cy="60" r="4" fill="currentColor" />
        <line x1="150" y1="60" x2="120" y2="90" />
        <circle cx="150" cy="60" r="4" fill="currentColor" />
        <line x1="30" y1="120" x2="70" y2="120" />
        <circle cx="30" cy="120" r="4" fill="white" />
        <line x1="170" y1="140" x2="130" y2="100" />
        <circle cx="170" cy="140" r="4" fill="white" />
     </g>
     <path d="M60 80 L100 140 L140 80" fill="none" stroke="white" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round"/>
     <path d="M120 110 L140 80" fill="none" stroke="#06b6d4" strokeWidth="22" strokeLinecap="round"/>
  </svg>
);

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange, user, onLogout, isDarkMode, toggleTheme, onSwitchToAdmin }) => {
  const isAdmin = user?.role === 'ADMIN';
  const isSupervisor = user?.role === 'SUPERVISOR';
  const isAdminOrSupervisor = isAdmin || isSupervisor;
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { id: AppView.DASHBOARD, label: 'Bảng điều khiển', icon: 'fa-chart-pie' },
    { id: AppView.MODEL, label: 'Model', icon: 'fa-microchip' },
    { id: AppView.DATA, label: 'Dữ liệu', icon: 'fa-database' },
    { id: AppView.HISTORY, label: 'Lịch sử', icon: 'fa-clock-rotate-left' },
    { id: AppView.DOCS, label: 'Tài liệu', icon: 'fa-book' },
  ];

  // Helper to get avatar URL consistently
  const getAvatarUrl = (seed: string) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
  const avatarSeed = user?.avatarSeed || user?.name || 'Felix';

  return (
    <header className="sticky top-0 z-50 glass px-6 py-3 transition-all duration-500 ease-out-expo">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between">
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => onViewChange(AppView.DASHBOARD)}
        >
          <div className="w-10 h-10 bg-[#0F172A] rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/10 group-hover:scale-110 group-active:scale-95 transition-transform duration-300 ease-spring overflow-hidden">
            <LogoIcon />
          </div>
          <div className="flex flex-col justify-center">
            <h1 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white leading-none group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-300">Viet<span className="text-indigo-600 dark:text-indigo-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-300">QA</span></h1>
            <p className="text-[10px] font-semibold text-gray-400">Intelligence Platform</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-1 bg-gray-50/50 dark:bg-white/5 p-1 rounded-2xl border border-gray-100/50 dark:border-white/5 backdrop-blur-sm">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ease-out-expo flex items-center gap-2.5 hover:scale-105 active:scale-95 ${
                currentView === item.id 
                  ? 'bg-white dark:bg-white/10 text-indigo-600 dark:text-white shadow-sm ring-1 ring-gray-100 dark:ring-white/10' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
              }`}
            >
              <i className={`fa-solid ${item.icon} text-xs ${currentView === item.id ? 'text-indigo-500 dark:text-indigo-300' : 'text-gray-400 dark:text-gray-500'}`}></i>
              {item.label}
            </button>
          ))}
          {isAdminOrSupervisor && (
            <button
              onClick={() => onViewChange(AppView.ADMIN)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ease-spring flex items-center gap-2.5 ml-2 hover:scale-105 active:scale-95 ${
                currentView === AppView.ADMIN
                  ? isSupervisor 
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                    : 'bg-red-600 text-white shadow-lg shadow-red-500/30'
                  : isSupervisor
                    ? 'text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20'
                    : 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
              }`}
            >
               <i className={`fa-solid ${isSupervisor ? 'fa-crown' : 'fa-shield-halved'}`}></i>
               {isSupervisor ? 'Supervisor' : 'Admin'}
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com/quanho114"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-300 ease-spring bg-gray-50 dark:bg-white/5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white border border-gray-100 dark:border-white/10 hover:scale-110 active:scale-90"
            title="GitHub"
          >
             <i className="fa-brands fa-github text-lg"></i>
          </a>

          <button 
            onClick={toggleTheme}
            className="w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-300 ease-spring bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10 hover:scale-105 active:scale-95 group"
            title={isDarkMode ? "Bật Light Mode" : "Bật Dark Mode"}
          >
             <i className={`fa-solid fa-lightbulb text-lg transition-all duration-300 ${
                 !isDarkMode 
                 ? 'text-yellow-500 drop-shadow-[0_0_6px_rgba(234,179,8,0.6)]' 
                 : 'text-gray-400 group-hover:text-yellow-400'
             }`}></i>
          </button>

          <div className="relative pl-3 border-l border-gray-200 dark:border-white/10" ref={profileRef}>
             <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-3 group focus:outline-none"
             >
                <div className="flex flex-col items-end hidden sm:flex">
                  <span className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                    {user?.name || 'User'}
                    {isSupervisor && <i className="fa-solid fa-crown text-purple-500 text-xs" title="Supervisor"></i>}
                    {isAdmin && <i className="fa-solid fa-check-circle text-blue-500 text-xs" title="Verified Admin"></i>}
                  </span>
                  <span className="text-[10px] font-semibold text-gray-400 group-hover:text-indigo-500 transition-colors uppercase tracking-wide">
                    {isSupervisor ? 'Supervisor' : isAdmin ? 'Administrator' : 'Enterprise User'}
                  </span>
                </div>
                <div className={`w-10 h-10 rounded-full overflow-hidden border-2 shadow-md cursor-pointer transition-all duration-300 ease-spring group-hover:scale-110 group-hover:ring-2 ${
                  isSupervisor ? 'border-purple-500 ring-purple-200' : 
                  isAdmin ? 'border-red-500 ring-red-200' : 
                  'border-white dark:border-gray-700 ring-indigo-100'
                }`}>
                  <img src={getAvatarUrl(avatarSeed)} alt="Avatar" className="w-full h-full bg-white" />
                </div>
             </button>

             {/* Dropdown */}
             {showProfileMenu && (
               <div className="absolute right-0 top-full mt-4 w-72 bg-white dark:bg-[#09090b] rounded-[2rem] shadow-2xl border border-gray-100 dark:border-white/10 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300 origin-top-right z-[60]">
                  <div className="p-6 bg-gray-50/80 dark:bg-[#121214] border-b border-gray-100 dark:border-white/5 flex flex-col items-center relative overflow-hidden">
                     <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${
                       isSupervisor ? 'from-purple-500 to-pink-500' :
                       isAdmin ? 'from-red-500 to-orange-500' : 
                       'from-blue-500 to-indigo-500'
                     }`}></div>
                     <div className="w-20 h-20 rounded-[2rem] overflow-hidden border-4 border-white dark:border-[#18181b] shadow-xl mb-3 rotate-3 hover:rotate-0 transition-transform duration-500">
                        <img src={getAvatarUrl(avatarSeed)} alt="Avatar" className="w-full h-full bg-white" />
                     </div>
                     <h3 className="font-bold text-lg text-gray-900 dark:text-white">{user?.name}</h3>
                     <p className="text-xs text-gray-400 font-medium font-mono bg-white dark:bg-white/5 px-2 py-1 rounded mt-1">{user?.email}</p>
                  </div>
                  
                  <div className="p-3 space-y-1">
                     <button 
                        onClick={() => { onViewChange(AppView.PROFILE); setShowProfileMenu(false); }}
                        className="w-full px-4 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl transition-all flex items-center gap-3 group"
                     >
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                           <i className="fa-regular fa-id-card"></i>
                        </div>
                        Hồ sơ cá nhân
                     </button>
                     <button 
                        onClick={() => { onViewChange(AppView.SETTINGS); setShowProfileMenu(false); }}
                        className="w-full px-4 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl transition-all flex items-center gap-3 group"
                     >
                        <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-500/10 text-purple-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                           <i className="fa-solid fa-gear"></i>
                        </div>
                        Cài đặt tài khoản
                     </button>
                     {!isAdminOrSupervisor && onSwitchToAdmin && (
                       <button 
                          onClick={() => { onSwitchToAdmin(); setShowProfileMenu(false); }}
                          className="w-full px-4 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-all flex items-center gap-3 group"
                       >
                          <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                             <i className="fa-solid fa-user-shield"></i>
                          </div>
                          Chuyển sang Admin
                       </button>
                     )}
                     {isAdmin && !isSupervisor && onSwitchToAdmin && (
                       <button 
                          onClick={() => { onSwitchToAdmin(); setShowProfileMenu(false); }}
                          className="w-full px-4 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-900/10 rounded-xl transition-all flex items-center gap-3 group"
                       >
                          <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-500/10 text-purple-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                             <i className="fa-solid fa-crown"></i>
                          </div>
                          Nâng cấp Supervisor
                       </button>
                     )}
                     <div className="h-px bg-gray-100 dark:bg-white/5 my-2"></div>
                     <button 
                        onClick={onLogout}
                        className="w-full px-4 py-3 text-left text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-all flex items-center gap-3 group"
                     >
                        <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-500 flex items-center justify-center group-hover:rotate-180 transition-transform duration-500">
                           <i className="fa-solid fa-power-off"></i>
                        </div>
                        Đăng xuất
                     </button>
                  </div>
               </div>
             )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
