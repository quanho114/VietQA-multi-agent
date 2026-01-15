
import React, { useState, useEffect } from 'react';
import { AccessLog, User } from '../types';
import { getAllUsers, adminUpdateUserQuota, UserData, updateUserRole } from '../services/userService';

const ADMIN_PIN = "311203";
const SUPERVISOR_PIN = "01012004";

interface AdminDashboardProps {
  logs: AccessLog[];
  currentUser: User | null;
  quotas: Record<string, number>;
  onUpdateQuota: (modelId: string, amount: number) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ logs, currentUser, quotas, onUpdateQuota }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'logs'>('users');
  const [allUsers, setAllUsers] = useState<(UserData & { uid: string })[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState<(UserData & { uid: string }) | null>(null);
  
  // Role management modal
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleAction, setRoleAction] = useState<'promote' | 'demote'>('promote');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [targetUser, setTargetUser] = useState<(UserData & { uid: string }) | null>(null);

  // Load all users when tab is "users"
  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    }
  }, [activeTab]);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const users = await getAllUsers() as (UserData & { uid: string })[];
      setAllUsers(users);
    } catch (error) {
      console.error('Error loading users:', error);
    }
    setLoadingUsers(false);
  };

  const handleUpdateUserQuota = async (uid: string, modelId: string, amount: number) => {
    // Prevent admin from editing supervisor quota
    const targetUser = allUsers.find(u => u.uid === uid);
    if (currentUser?.role === 'ADMIN' && targetUser?.role === 'SUPERVISOR') {
      alert('Admin không có quyền chỉnh sửa quota của Supervisor!');
      return;
    }
    
    await adminUpdateUserQuota(uid, modelId, amount);
    // Reload users to get updated quotas
    await loadUsers();
    // Update selected user if it's the one being modified
    if (selectedUser?.uid === uid) {
      const updatedUser = allUsers.find(u => u.uid === uid);
      if (updatedUser) {
        setSelectedUser({
          ...updatedUser,
          quotas: {
            ...updatedUser.quotas,
            [modelId]: Math.max(0, (updatedUser.quotas[modelId] || 0) + amount)
          }
        });
      }
    }
  };

  const handleRoleChange = async () => {
    if (!targetUser) return;
    
    // Check PIN based on current user role
    const requiredPin = currentUser?.role === 'SUPERVISOR' ? SUPERVISOR_PIN : ADMIN_PIN;
    
    console.log('PIN Check:', { 
      inputPin: pinInput, 
      requiredPin, 
      currentUserRole: currentUser?.role,
      match: pinInput === requiredPin 
    });
    
    if (pinInput !== requiredPin) {
      setPinError('Mã PIN không đúng!');
      return;
    }

    try {
      const newRole = roleAction === 'promote' ? 'ADMIN' : 'USER';
      console.log('Updating role:', { 
        targetUser: targetUser.email, 
        uid: targetUser.uid, 
        newRole 
      });
      
      await updateUserRole(targetUser.uid, newRole);
      
      // Reload users
      await loadUsers();
      
      // Update selected user
      if (selectedUser?.uid === targetUser.uid) {
        setSelectedUser({ ...targetUser, role: newRole });
      }
      
      setShowRoleModal(false);
      setPinInput('');
      setPinError('');
      setTargetUser(null);
      
      alert(`Đã ${roleAction === 'promote' ? 'nâng cấp' : 'hạ cấp'} ${targetUser.name} thành ${newRole}!`);
    } catch (error) {
      console.error('Error updating role:', error);
      setPinError('Có lỗi xảy ra khi cập nhật role!');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
           <div className={`inline-flex items-center gap-2 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border mb-2 ${
             currentUser?.role === 'SUPERVISOR' 
               ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/30'
               : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/30'
           }`}>
             <i className="fa-solid fa-lock"></i> {currentUser?.role === 'SUPERVISOR' ? 'Supervisor Area' : 'Restricted Area'}
           </div>
           <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">
             {currentUser?.role === 'SUPERVISOR' ? 'Supervisor Console' : 'Admin Console'}
           </h2>
           <p className="text-gray-500 dark:text-gray-400 font-medium">
             {currentUser?.role === 'SUPERVISOR' ? 'Quản lý Admin & Tài nguyên hệ thống.' : 'Quản lý tài nguyên & Nhật ký truy cập thời gian thực.'}
           </p>
        </div>
        
        <div className="bg-white dark:bg-[#121214] p-1 rounded-2xl border border-gray-100 dark:border-white/10 flex gap-1">
          <button 
             onClick={() => setActiveTab('users')}
             className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                 activeTab === 'users' 
                 ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' 
                 : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'
             }`}
          >
             <i className="fa-solid fa-users mr-2"></i>Users <span className="ml-1 bg-red-600 text-white px-1.5 rounded text-[10px]">{allUsers.length}</span>
          </button>
          <button 
             onClick={() => setActiveTab('logs')}
             className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                 activeTab === 'logs' 
                 ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' 
                 : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'
             }`}
          >
             Live Logs <span className="ml-2 bg-red-600 text-white px-1.5 rounded text-[10px]">{logs.length}</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#09090b] rounded-[2.5rem] border border-gray-100 dark:border-white/10 shadow-2xl dark:shadow-none overflow-hidden min-h-[500px]">
        {activeTab === 'users' ? (
           <div className="p-6">
             {loadingUsers ? (
               <div className="flex items-center justify-center py-20">
                 <div className="animate-spin w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full"></div>
                 <span className="ml-3 text-gray-500">Đang tải danh sách users...</span>
               </div>
             ) : (
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 {/* Users List */}
                 <div className="space-y-3">
                   <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">
                     <i className="fa-solid fa-users mr-2"></i>Danh sách Users ({allUsers.length})
                   </h3>
                   <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                     {allUsers.map((user) => (
                       <div
                         key={user.uid}
                         onClick={() => setSelectedUser(user)}
                         className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                           selectedUser?.uid === user.uid
                             ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-500/30'
                             : 'bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'
                         }`}
                       >
                         <div className="flex items-center gap-3">
                           <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                             user.role === 'SUPER_ADMIN' ? 'bg-purple-600' : user.role === 'ADMIN' ? 'bg-red-500' : 'bg-indigo-500'
                           }`}>
                             {user.name?.charAt(0) || 'U'}
                           </div>
                           <div className="flex-1 min-w-0">
                             <div className="flex items-center gap-2">
                               <p className="font-bold text-gray-900 dark:text-white text-sm truncate">{user.name}</p>
                               {user.role === 'SUPER_ADMIN' && (
                                 <span className="text-[9px] bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 px-1.5 py-0.5 rounded font-bold">SUPER</span>
                               )}
                               {user.role === 'ADMIN' && (
                                 <span className="text-[9px] bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded font-bold">ADMIN</span>
                               )}
                             </div>
                             <p className="text-xs text-gray-400 truncate">{user.email}</p>
                           </div>
                           <i className="fa-solid fa-chevron-right text-gray-300 dark:text-gray-600"></i>
                         </div>
                       </div>
                     ))}
                   </div>
                   <button
                     onClick={loadUsers}
                     className="w-full py-2 text-xs font-bold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                   >
                     <i className="fa-solid fa-refresh mr-2"></i>Làm mới danh sách
                   </button>
                 </div>

                 {/* Selected User Quota Management */}
                 <div className="space-y-3">
                   <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">
                     <i className="fa-solid fa-sliders mr-2"></i>Cấp Quota cho User
                   </h3>
                   {selectedUser ? (
                     <div className="space-y-4">
                       <div className="p-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-white">
                         <div className="flex items-center gap-3 mb-2">
                           <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center font-bold text-lg">
                             {selectedUser.name?.charAt(0) || 'U'}
                           </div>
                           <div className="flex-1">
                             <p className="font-bold">{selectedUser.name}</p>
                             <p className="text-xs opacity-80">{selectedUser.email}</p>
                           </div>
                           <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                             selectedUser.role === 'SUPER_ADMIN' ? 'bg-purple-400/30' :
                             selectedUser.role === 'ADMIN' ? 'bg-red-400/30' : 'bg-white/20'
                           }`}>
                             {selectedUser.role || 'USER'}
                           </span>
                         </div>
                         <p className="text-[10px] opacity-60 mb-3">
                           Tham gia: {new Date(selectedUser.createdAt).toLocaleDateString('vi-VN')}
                         </p>
                         
                         {/* Role Management Buttons - Only for SUPERVISOR */}
                         {currentUser?.role === 'SUPERVISOR' && selectedUser.role !== 'SUPERVISOR' && (
                           <div className="flex gap-2">
                             {selectedUser.role === 'ADMIN' ? (
                               <button
                                 onClick={() => { 
                                   setTargetUser(selectedUser);
                                   setRoleAction('demote'); 
                                   setShowRoleModal(true); 
                                   setPinInput(''); 
                                   setPinError(''); 
                                 }}
                                 className="flex-1 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors"
                               >
                                 <i className="fa-solid fa-arrow-down mr-1"></i> Hạ xuống USER
                               </button>
                             ) : (
                               <button
                                 onClick={() => { 
                                   setTargetUser(selectedUser);
                                   setRoleAction('promote'); 
                                   setShowRoleModal(true); 
                                   setPinInput(''); 
                                   setPinError(''); 
                                 }}
                                 className="flex-1 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors"
                               >
                                 <i className="fa-solid fa-arrow-up mr-1"></i> Nâng lên ADMIN
                               </button>
                             )}
                           </div>
                         )}
                       </div>

                       <div className="space-y-3 max-h-[280px] overflow-y-auto pr-2">
                         {/* Show infinity for SUPERVISOR */}
                         {selectedUser.role === 'SUPERVISOR' ? (
                           <div className="p-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white text-center">
                             <i className="fa-solid fa-crown text-4xl mb-3"></i>
                             <p className="font-bold text-lg mb-1">Supervisor Privilege</p>
                             <p className="text-sm opacity-80">Quota không giới hạn cho tất cả models</p>
                             <div className="text-6xl font-black mt-4">∞</div>
                           </div>
                         ) : (
                           <>
                             {Object.entries(selectedUser.quotas || {}).map(([modelId, quota]) => (
                               <div key={modelId} className="p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                                 <div className="flex items-center justify-between mb-3">
                                   <div>
                                     <p className="font-bold text-gray-900 dark:text-white text-sm">{modelId.split('/').pop()}</p>
                                     <p className="text-[10px] text-gray-400 font-mono">{modelId}</p>
                                   </div>
                                   <span className={`text-xl font-black ${(quota as number) <= 2 ? 'text-red-500' : 'text-green-500'}`}>
                                     {quota as number}
                                   </span>
                                 </div>
                                 {/* Only show buttons if not trying to edit SUPERVISOR or if current user is SUPERVISOR */}
                                 {(currentUser?.role === 'SUPERVISOR' || selectedUser.role !== 'SUPERVISOR') && (
                                   <div className="flex items-center gap-2">
                                     <button
                                       onClick={() => handleUpdateUserQuota(selectedUser.uid, modelId, -5)}
                                       className="flex-1 py-2 rounded-lg border border-gray-200 dark:border-white/10 text-xs font-bold text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                                     >
                                       -5
                                     </button>
                                     <button
                                       onClick={() => handleUpdateUserQuota(selectedUser.uid, modelId, 10)}
                                       className="flex-1 py-2 rounded-lg bg-green-500 text-white text-xs font-bold hover:bg-green-600 transition-colors"
                                     >
                                       +10
                                     </button>
                                     <button
                                       onClick={() => handleUpdateUserQuota(selectedUser.uid, modelId, 50)}
                                       className="flex-1 py-2 rounded-lg bg-blue-500 text-white text-xs font-bold hover:bg-blue-600 transition-colors"
                                     >
                                       +50
                                     </button>
                                     <button
                                       onClick={() => handleUpdateUserQuota(selectedUser.uid, modelId, 100)}
                                       className="flex-1 py-2 rounded-lg bg-purple-500 text-white text-xs font-bold hover:bg-purple-600 transition-colors"
                                     >
                                       +100
                                     </button>
                                   </div>
                                 )}
                               </div>
                             ))}
                           </>
                         )}
                       </div>
                     </div>
                   ) : (
                     <div className="flex flex-col items-center justify-center py-16 text-center">
                       <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4">
                         <i className="fa-solid fa-user-plus text-2xl text-gray-300 dark:text-gray-600"></i>
                       </div>
                       <p className="text-gray-400 text-sm">Chọn một user từ danh sách bên trái</p>
                       <p className="text-gray-300 dark:text-gray-600 text-xs mt-1">để quản lý quota của họ</p>
                     </div>
                   )}
                 </div>
               </div>
             )}
           </div>
        ) : (
           <div className="overflow-x-auto flex flex-col-reverse">
             <table className="w-full text-left">
               <thead>
                 <tr className="bg-gray-50/50 dark:bg-[#121214] border-b border-gray-100 dark:border-white/5">
                   <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Time</th>
                   <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">User Agent</th>
                   <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Activity</th>
                   <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Result</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                 {logs.length === 0 ? (
                    <tr>
                        <td colSpan={4} className="text-center py-10 text-gray-400 text-sm">Chưa có nhật ký hoạt động nào. Hãy thử thực hiện một câu hỏi.</td>
                    </tr>
                 ) : logs.slice().reverse().map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors animate-in fade-in slide-in-from-left-2">
                       <td className="px-8 py-6">
                          <p className="font-mono text-xs text-gray-500 dark:text-gray-400">
                             {new Date(log.timestamp).toLocaleTimeString('vi-VN')}
                          </p>
                          <p className="font-mono text-[10px] text-gray-300 dark:text-gray-600">
                             {new Date(log.timestamp).toLocaleDateString('vi-VN')}
                          </p>
                       </td>
                       <td className="px-8 py-6">
                          <div className="flex flex-col">
                             <span className="font-bold text-gray-900 dark:text-white text-sm">{log.userName}</span>
                             <span className="text-[10px] text-gray-400">{log.userEmail}</span>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <span className="font-mono text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#18181b] px-2 py-1 rounded">
                             {log.ip}
                          </span>
                       </td>
                       <td className="px-8 py-6 text-right">
                          <span className={`px-3 py-1 text-[10px] font-black rounded uppercase tracking-wide ${
                             log.status === 'Success' 
                             ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400' 
                             : 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                          }`}>
                             {log.status}
                          </span>
                       </td>
                    </tr>
                 ))}
               </tbody>
             </table>
           </div>
        )}
      </div>

      {/* Role Management Modal - Supervisor Only */}
      {showRoleModal && targetUser && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#09090b] rounded-3xl p-8 w-full max-w-md shadow-2xl border border-gray-100 dark:border-white/10 animate-in zoom-in-95">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <i className={`fa-solid ${roleAction === 'promote' ? 'fa-arrow-up' : 'fa-arrow-down'} text-3xl text-purple-500`}></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {roleAction === 'promote' ? 'Nâng cấp lên Admin' : 'Hạ cấp xuống User'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Xác nhận thay đổi role cho <span className="font-bold">{targetUser.name}</span>
              </p>
            </div>

            <div className="mb-4">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">
                Nhập mã PIN Supervisor
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleRoleChange()}
                placeholder="••••••"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-center text-lg font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
                autoFocus
              />
              {pinError && (
                <p className="text-xs text-red-500 mt-2 text-center">{pinError}</p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setPinInput('');
                  setPinError('');
                  setTargetUser(null);
                }}
                className="flex-1 px-4 py-3 bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-white/10 transition-all"
              >
                Hủy
              </button>
              <button
                onClick={handleRoleChange}
                className="flex-1 px-4 py-3 bg-purple-500 text-white rounded-xl font-bold hover:bg-purple-600 transition-all"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
