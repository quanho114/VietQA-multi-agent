
import React from 'react';
import { AppSettings } from '../types';

interface SettingsViewProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
  onClearHistory: () => void;
  settings: AppSettings;
  onUpdateSettings: (key: keyof AppSettings, value: any) => void;
  notify: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ isDarkMode, toggleTheme, onClearHistory, settings, onUpdateSettings, notify }) => {
  
  return (
    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 pb-12">
      <div className="mb-10 text-center">
        <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight mb-2">Cài Đặt Hệ Thống</h2>
        <p className="text-gray-500 dark:text-gray-400">Tùy chỉnh trải nghiệm VietQA theo cách của bạn.</p>
      </div>

      <div className="bg-white dark:bg-[#09090b] rounded-[2.5rem] border border-gray-100 dark:border-white/10 shadow-xl overflow-hidden divide-y divide-gray-50 dark:divide-white/5">
        
        {/* Section: Interface */}
        <div className="p-8 space-y-6">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-paintbrush"></i> Giao diện & Hiển thị
          </h3>
          
          <div className="flex items-center justify-between group">
            <div>
              <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">Chế độ tối (Dark Mode)</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Giảm mỏi mắt trong điều kiện thiếu sáng.</p>
            </div>
            <button 
              onClick={toggleTheme}
              className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 relative ${isDarkMode ? 'bg-indigo-600' : 'bg-gray-200'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-300 flex items-center justify-center text-[10px] ${isDarkMode ? 'translate-x-6 text-indigo-600' : 'translate-x-0 text-yellow-500'}`}>
                <i className={`fa-solid ${isDarkMode ? 'fa-moon' : 'fa-sun'}`}></i>
              </div>
            </button>
          </div>

          <div className="flex items-center justify-between group">
            <div>
              <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">Ngôn ngữ hệ thống</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Lựa chọn ngôn ngữ hiển thị chính.</p>
            </div>
            <div className="flex bg-gray-100 dark:bg-white/5 rounded-xl p-1">
              <button 
                onClick={() => { onUpdateSettings('language', 'vi'); notify('Đã chuyển sang Tiếng Việt'); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${settings.language === 'vi' ? 'bg-white dark:bg-[#18181b] text-blue-600 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
              >
                Tiếng Việt
              </button>
              <button 
                onClick={() => { onUpdateSettings('language', 'en'); notify('Switched to English'); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${settings.language === 'en' ? 'bg-white dark:bg-[#18181b] text-blue-600 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
              >
                English
              </button>
            </div>
          </div>
        </div>

        {/* Section: AI Behavior */}
        <div className="p-8 space-y-6">
           <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-brain"></i> Hành vi AI
          </h3>
          
          <div className="flex items-center justify-between group">
            <div>
              <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">Tự động định tuyến (Auto-Routing)</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">AI tự động chọn Agent (Toán, RAG, Chat) phù hợp nhất.</p>
            </div>
            <button 
              onClick={() => { onUpdateSettings('autoRouting', !settings.autoRouting); notify(settings.autoRouting ? 'Đã tắt Auto-Routing' : 'Đã bật Auto-Routing', 'info'); }}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 relative ${settings.autoRouting ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'}`}
            >
               <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${settings.autoRouting ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </button>
          </div>

           <div className="flex items-center justify-between group">
            <div>
              <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">Thông báo qua Email</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Nhận báo cáo tổng hợp & cập nhật quan trọng.</p>
            </div>
            <button 
              onClick={() => onUpdateSettings('emailNotification', !settings.emailNotification)}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 relative ${settings.emailNotification ? 'bg-blue-500' : 'bg-gray-200 dark:bg-gray-700'}`}
            >
               <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${settings.emailNotification ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </button>
          </div>

          <div className="flex items-center justify-between group">
            <div>
              <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">Hiệu ứng âm thanh</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Phát âm báo khi hoàn thành tác vụ.</p>
            </div>
            <button 
              onClick={() => { onUpdateSettings('soundEnabled', !settings.soundEnabled); notify(settings.soundEnabled ? 'Đã tắt âm thanh' : 'Đã bật âm thanh'); }}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 relative ${settings.soundEnabled ? 'bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'}`}
            >
               <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </button>
          </div>
        </div>

        {/* Section: Data & Privacy */}
        <div className="p-8 space-y-6 bg-red-50/30 dark:bg-red-900/5">
           <h3 className="text-xs font-black text-red-400 uppercase tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-triangle-exclamation"></i> Vùng nguy hiểm
          </h3>

           <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-gray-900 dark:text-white">Xóa lịch sử hoạt động</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Hành động này không thể hoàn tác.</p>
            </div>
            <button 
              onClick={onClearHistory}
              className="px-5 py-2.5 bg-white dark:bg-[#18181b] border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 font-bold text-sm rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-300 transition-all shadow-sm active:scale-95"
            >
               <i className="fa-solid fa-trash mr-2"></i> Xóa dữ liệu
            </button>
          </div>
        </div>

      </div>
      
      <div className="mt-8 text-center text-xs text-gray-400 font-mono">
        VietQA Version 2.4.0 • ID: {Math.random().toString(36).substr(2, 8).toUpperCase()}
      </div>
    </div>
  );
};

export default SettingsView;
