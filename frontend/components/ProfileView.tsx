
import React, { useState } from 'react';
import { User, HistoryItem, AgentType } from '../types';

interface ProfileViewProps {
  user: User;
  history: HistoryItem[];
  onUpdateUser: (data: Partial<User>) => void;
  notify: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, history, onUpdateUser, notify }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(user.name);
  const [tempEmail, setTempEmail] = useState(user.email);
  const [showSubModal, setShowSubModal] = useState(false);

  // Calculate Stats
  const totalQueries = history.length;
  const chatQueries = history.filter(h => h.choice === null).length;
  const quizQueries = history.filter(h => h.choice !== null).length;
  
  // Find most used agent
  const agentCounts = history.reduce((acc, curr) => {
    const agent = curr.agent || 'Direct';
    acc[agent] = (acc[agent] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const mostUsedAgent = Object.entries(agentCounts).sort((a, b) => (b[1] as number) - (a[1] as number))[0]?.[0] || 'Chưa có dữ liệu';

  // Determine User Rank based on usage
  const getRank = () => {
    if (totalQueries > 50) return { name: 'Grandmaster', color: 'text-yellow-500', icon: 'fa-chess-king', bg: 'bg-yellow-500/10' };
    if (totalQueries > 20) return { name: 'Expert', color: 'text-purple-500', icon: 'fa-medal', bg: 'bg-purple-500/10' };
    if (totalQueries > 5) return { name: 'Explorer', color: 'text-blue-500', icon: 'fa-compass', bg: 'bg-blue-500/10' };
    return { name: 'Novice', color: 'text-gray-500', icon: 'fa-user', bg: 'bg-gray-500/10' };
  };

  const rank = getRank();

  const handleSaveProfile = () => {
    onUpdateUser({ name: tempName, email: tempEmail });
    setIsEditing(false);
  };

  const handleRandomizeAvatar = () => {
     // Trigger update with a random string to change the avatar seed
     const randomSeed = Math.random().toString(36).substring(7);
     onUpdateUser({ name: tempName || user.name, avatarSeed: randomSeed });
  };

  // Use either the avatarSeed if present, or the name as fallback for the seed
  const currentSeed = user.avatarSeed || user.name;

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-8 pb-10">
      {/* Banner & Profile Header */}
      <div className="relative">
        <div className="h-48 rounded-[2.5rem] bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 overflow-hidden relative">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
           <div className="absolute inset-0 bg-white/5"></div>
        </div>
        
        <div className="px-8 md:px-12 pb-8 -mt-20 relative z-10 flex flex-col md:flex-row items-end md:items-center gap-6">
          <div className="w-40 h-40 rounded-[2.5rem] border-4 border-white dark:border-[#09090b] shadow-2xl bg-white dark:bg-[#18181b] overflow-hidden flex items-center justify-center relative group">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${currentSeed}`} alt="Avatar" className="w-full h-full" />
             {isEditing && (
                <button 
                  onClick={handleRandomizeAvatar}
                  className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm"
                  title="Randomize Avatar"
                >
                    <i className="fa-solid fa-dice text-white text-3xl"></i>
                </button>
             )}
          </div>
          
          <div className="flex-1 mb-2 text-center md:text-left w-full">
             {isEditing ? (
               <div className="space-y-3 mt-4 md:mt-0 bg-white/50 dark:bg-black/50 p-4 rounded-2xl backdrop-blur-md border border-white/20">
                  <input 
                    type="text" 
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="w-full bg-white dark:bg-[#121214] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 font-black text-xl md:text-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Tên hiển thị"
                  />
                  <input 
                    type="email" 
                    value={tempEmail}
                    onChange={(e) => setTempEmail(e.target.value)}
                    className="w-full bg-white dark:bg-[#121214] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-gray-600 dark:text-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Email"
                  />
               </div>
             ) : (
               <>
                 <h2 className="text-3xl font-black text-gray-900 dark:text-white">{user.name}</h2>
                 <p className="text-gray-500 dark:text-gray-400 font-medium">{user.email}</p>
                 <div className="flex flex-wrap gap-2 mt-3 justify-center md:justify-start">
                    <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-2 ${user.role === 'ADMIN' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                       {user.role === 'ADMIN' ? <><i className="fa-solid fa-shield-halved"></i> Administrator</> : <><i className="fa-solid fa-building"></i> Enterprise User</>}
                    </span>
                    <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-2 ${rank.bg} ${rank.color}`}>
                       <i className={`fa-solid ${rank.icon}`}></i> {rank.name}
                    </span>
                 </div>
               </>
             )}
          </div>
          
          <div className="flex gap-3 w-full md:w-auto">
             {isEditing ? (
                <>
                  <button onClick={handleSaveProfile} className="flex-1 md:flex-none px-6 py-3 bg-green-600 text-white rounded-2xl font-bold shadow-lg shadow-green-200 dark:shadow-none hover:bg-green-500 transition-all">
                      <i className="fa-solid fa-check mr-2"></i> Lưu
                  </button>
                  <button onClick={() => { setIsEditing(false); setTempName(user.name); setTempEmail(user.email); }} className="px-6 py-3 bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-white rounded-2xl font-bold hover:bg-gray-300 dark:hover:bg-white/20 transition-all">
                      Hủy
                  </button>
                </>
             ) : (
                <>
                  <button onClick={() => setIsEditing(true)} className="flex-1 md:flex-none px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-black rounded-2xl font-bold shadow-lg transition-transform active:scale-95">
                      Edit Profile
                  </button>
                  <button className="px-4 py-3 bg-white dark:bg-[#18181b] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-white rounded-2xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <i className="fa-solid fa-share-nodes"></i>
                  </button>
                </>
             )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
         <div className="bg-white dark:bg-[#09090b] p-6 rounded-3xl border border-gray-100 dark:border-white/10 shadow-lg shadow-blue-900/5 hover:-translate-y-1 transition-transform">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center mb-4">
               <i className="fa-solid fa-bolt"></i>
            </div>
            <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Tổng Tương Tác</p>
            <p className="text-3xl font-black text-gray-900 dark:text-white mt-1">{totalQueries}</p>
         </div>
         <div className="bg-white dark:bg-[#09090b] p-6 rounded-3xl border border-gray-100 dark:border-white/10 shadow-lg shadow-blue-900/5 hover:-translate-y-1 transition-transform">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 flex items-center justify-center mb-4">
               <i className="fa-solid fa-comments"></i>
            </div>
            <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Hội Thoại Chat</p>
            <p className="text-3xl font-black text-gray-900 dark:text-white mt-1">{chatQueries}</p>
         </div>
         <div className="bg-white dark:bg-[#09090b] p-6 rounded-3xl border border-gray-100 dark:border-white/10 shadow-lg shadow-blue-900/5 hover:-translate-y-1 transition-transform">
            <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-500/10 text-green-600 flex items-center justify-center mb-4">
               <i className="fa-solid fa-check-double"></i>
            </div>
            <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Giải Trắc Nghiệm</p>
            <p className="text-3xl font-black text-gray-900 dark:text-white mt-1">{quizQueries}</p>
         </div>
         <div className="bg-white dark:bg-[#09090b] p-6 rounded-3xl border border-gray-100 dark:border-white/10 shadow-lg shadow-blue-900/5 hover:-translate-y-1 transition-transform">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4">
               <i className="fa-solid fa-robot"></i>
            </div>
            <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Agent Yêu Thích</p>
            <p className="text-xl font-black text-gray-900 dark:text-white mt-2 truncate" title={mostUsedAgent}>{mostUsedAgent}</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Recent Activity Mini List */}
         <div className="lg:col-span-2 bg-white dark:bg-[#09090b] p-8 rounded-[2.5rem] border border-gray-100 dark:border-white/10 shadow-xl shadow-blue-900/5">
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-6">Hoạt động gần đây</h3>
            {history.length === 0 ? (
               <div className="text-center py-12 text-gray-400">Chưa có hoạt động nào được ghi nhận.</div>
            ) : (
               <div className="space-y-4">
                  {history.slice(0, 5).map((item) => (
                     <div key={item.id} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors border border-transparent hover:border-gray-100 dark:hover:border-white/5 group">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                           item.choice ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400'
                        }`}>
                           <i className={`fa-solid ${item.choice ? 'fa-check' : 'fa-comment'}`}></i>
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="font-bold text-gray-900 dark:text-white truncate">{item.question}</p>
                           <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-1">
                              <span>{new Date(item.timestamp).toLocaleDateString()}</span> • 
                              <span className="bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{item.agent || 'System'}</span>
                           </p>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                           <button className="w-8 h-8 rounded-full bg-white dark:bg-black border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-400 hover:text-blue-500">
                              <i className="fa-solid fa-chevron-right text-xs"></i>
                           </button>
                        </div>
                     </div>
                  ))}
               </div>
            )}
         </div>

         {/* Plan Info */}
         <div className="bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white p-8 rounded-[2.5rem] flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500 rounded-full blur-[80px] opacity-20"></div>
            <div>
               <div className="inline-block px-3 py-1 bg-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest mb-4 border border-white/10">Enterprise Plan</div>
               <h3 className="text-2xl font-bold mb-2">VietQA Pro</h3>
               <p className="text-slate-400 text-sm">Gói đăng ký doanh nghiệp với tính năng không giới hạn.</p>
            </div>
            
            <div className="space-y-4 my-8">
               <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">API Quota</span>
                  <span className="font-bold">Unlimited</span>
               </div>
               <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="w-full h-full bg-blue-500"></div>
               </div>
               <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Team Members</span>
                  <span className="font-bold">8 / 10</span>
               </div>
               <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="w-[80%] h-full bg-purple-500"></div>
               </div>
            </div>

            <button 
              onClick={() => setShowSubModal(true)}
              className="w-full py-4 bg-white text-slate-900 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors"
            >
               Manage Subscription
            </button>
         </div>
      </div>

      {/* Fake Subscription Modal */}
      {showSubModal && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSubModal(false)}></div>
            <div className="bg-white dark:bg-[#09090b] w-full max-w-sm p-8 rounded-[2rem] relative z-10 text-center shadow-2xl animate-in zoom-in-95 border border-white/10">
               <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                  <i className="fa-solid fa-crown"></i>
               </div>
               <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">VietQA Premium</h3>
               <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Tính năng quản lý thanh toán đang được phát triển. Vui lòng liên hệ Admin để nâng cấp.</p>
               <button onClick={() => setShowSubModal(false)} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors">
                  Đã hiểu
               </button>
            </div>
         </div>
      )}
    </div>
  );
};

export default ProfileView;
