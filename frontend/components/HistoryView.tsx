
import React, { useState, useEffect, useRef } from 'react';
import { HistoryItem, AgentType } from '../types';

interface HistoryViewProps {
  history: HistoryItem[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ history }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'CHAT' | 'QUIZ'>('ALL');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  // Close filter menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setShowFilterMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Utility for Vietnamese search (remove accents)
  const normalizeText = (text: string) => {
    return text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  };

  const filteredHistory = history.filter(item => {
    // 1. Filter by Type
    if (filterType === 'CHAT' && item.choice !== null) return false;
    if (filterType === 'QUIZ' && item.choice === null) return false;

    // 2. Filter by Search Term
    if (!searchTerm) return true;
    
    const term = normalizeText(searchTerm);
    const questionMatch = normalizeText(item.question).includes(term);
    const answerMatch = item.answer ? normalizeText(item.answer).includes(term) : false;
    const agentMatch = item.agent ? normalizeText(item.agent).includes(term) : false;
    const idMatch = item.id.toLowerCase().includes(term);

    return questionMatch || answerMatch || agentMatch || idMatch;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 px-2">
        <div>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Nhật Ký Tương Tác</h2>
          <p className="text-gray-500 dark:text-gray-400 text-lg">Lịch sử hợp nhất giữa trắc nghiệm và hội thoại AI.</p>
        </div>
        
        <div className="flex w-full md:w-auto gap-3 items-center z-20">
          <div className="relative flex-1 md:w-80 group">
            <i className={`fa-solid fa-magnifying-glass absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${searchTerm ? 'text-blue-500' : 'text-gray-400'}`}></i>
            <input 
              type="text" 
              placeholder="Tìm kiếm nội dung, ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-10 py-4 bg-white dark:bg-[#09090b] border border-gray-100 dark:border-white/10 rounded-2xl focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 outline-none transition-all font-medium text-gray-900 dark:text-white placeholder:text-gray-400 shadow-sm hover:border-blue-200 dark:hover:border-blue-500/30 focus:border-blue-400 dark:focus:border-blue-500"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
              >
                <i className="fa-solid fa-circle-xmark"></i>
              </button>
            )}
          </div>

          <div className="relative" ref={filterRef}>
            <button 
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className={`p-4 border rounded-2xl transition-all shadow-sm flex items-center justify-center relative ${
                filterType !== 'ALL' || showFilterMenu
                  ? 'bg-blue-600 text-white border-blue-600 shadow-blue-200 dark:shadow-none' 
                  : 'bg-white dark:bg-[#09090b] text-gray-900 dark:text-white border-gray-100 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5'
              }`}
            >
               <i className="fa-solid fa-filter"></i>
               {filterType !== 'ALL' && (
                 <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-gray-900"></span>
               )}
            </button>

            {showFilterMenu && (
              <div className="absolute right-0 top-full mt-3 w-56 bg-white dark:bg-[#121214] rounded-2xl shadow-xl border border-gray-100 dark:border-white/10 overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50">
                <div className="p-3 space-y-1">
                  <button 
                    onClick={() => { setFilterType('ALL'); setShowFilterMenu(false); }}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-colors ${
                      filterType === 'ALL' ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <span>Tất cả</span>
                    {filterType === 'ALL' && <i className="fa-solid fa-check"></i>}
                  </button>
                  <button 
                    onClick={() => { setFilterType('CHAT'); setShowFilterMenu(false); }}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-colors ${
                      filterType === 'CHAT' ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2"><i className="fa-solid fa-comments text-xs"></i> Hội thoại</span>
                    {filterType === 'CHAT' && <i className="fa-solid fa-check"></i>}
                  </button>
                  <button 
                    onClick={() => { setFilterType('QUIZ'); setShowFilterMenu(false); }}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-colors ${
                      filterType === 'QUIZ' ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2"><i className="fa-solid fa-check-double text-xs"></i> Trắc nghiệm</span>
                    {filterType === 'QUIZ' && <i className="fa-solid fa-check"></i>}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#09090b] rounded-[2.5rem] border border-gray-100 dark:border-white/10 shadow-2xl shadow-blue-900/5 dark:shadow-none overflow-hidden">
        {filteredHistory.length === 0 ? (
          <div className="py-32 text-center">
             <div className="w-24 h-24 bg-gray-50 dark:bg-[#121214] rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                <i className="fa-solid fa-magnifying-glass-chart text-gray-200 dark:text-gray-600 text-4xl"></i>
             </div>
             <h3 className="text-xl font-bold text-gray-400 dark:text-gray-500">Không tìm thấy dữ liệu nào</h3>
             <p className="text-gray-300 dark:text-gray-600 text-sm mt-2">Thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm của bạn.</p>
             {(searchTerm || filterType !== 'ALL') && (
               <button 
                  onClick={() => { setSearchTerm(''); setFilterType('ALL'); }}
                  className="mt-6 px-6 py-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl font-bold text-xs hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors"
               >
                 Xóa bộ lọc
               </button>
             )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 dark:bg-[#121214] border-b border-gray-100 dark:border-white/5">
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Loại</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Nội dung & Phản hồi</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Lựa chọn</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Tác tử (Agent)</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                {filteredHistory.map((item) => {
                  const isChat = item.choice === null;
                  return (
                    <tr key={item.id} className="hover:bg-blue-50/30 dark:hover:bg-blue-500/5 transition-all group cursor-pointer">
                      <td className="px-8 py-8">
                         <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm border ${
                           isChat 
                            ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border-indigo-100 dark:border-indigo-500/20' 
                            : 'bg-green-50 dark:bg-green-500/10 text-green-500 dark:text-green-400 border-green-100 dark:border-green-500/20'
                         }`}>
                            <i className={`fa-solid ${isChat ? 'fa-comments' : 'fa-check-double'}`}></i>
                         </div>
                      </td>
                      <td className="px-8 py-8 min-w-[300px]">
                        <p className="text-base font-bold text-gray-900 dark:text-white mb-2 line-clamp-1 group-hover:line-clamp-none transition-all">
                          {searchTerm ? (
                            <span dangerouslySetInnerHTML={{
                              __html: item.question.replace(new RegExp(`(${searchTerm})`, 'gi'), '<mark class="bg-yellow-200 dark:bg-yellow-500/50 rounded-sm px-0.5 text-gray-900 dark:text-white">$1</mark>')
                            }} />
                          ) : item.question}
                        </p>
                        <div className="flex gap-2">
                          <span className="px-2 py-0.5 bg-gray-100 dark:bg-[#121214] text-[10px] font-bold text-gray-400 dark:text-gray-500 rounded lowercase">#{item.id.slice(-4)}</span>
                          <span className={`px-2 py-0.5 text-[10px] font-black rounded uppercase tracking-wider ${
                            isChat ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400'
                          }`}>
                            {isChat ? 'Hội thoại' : 'Giải trắc nghiệm'}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-8 text-center">
                        <div className="relative inline-block group/choice">
                          {item.choice ? (
                            <>
                              <div className="absolute -inset-2 bg-green-500/20 rounded-full blur opacity-0 group-hover/choice:opacity-100 transition-opacity"></div>
                              <span className="relative w-12 h-12 rounded-[1rem] flex items-center justify-center mx-auto text-lg font-black bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-100 dark:shadow-none">
                                {item.choice}
                              </span>
                            </>
                          ) : (
                            <div className="w-12 h-12 rounded-[1rem] flex items-center justify-center mx-auto text-gray-300 dark:text-gray-600 border-2 border-dashed border-gray-100 dark:border-white/10">
                              <i className="fa-solid fa-ellipsis"></i>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-8 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/10 rounded-2xl shadow-sm text-xs font-black text-blue-600 dark:text-blue-400 uppercase">
                          <i className={`fa-solid ${
                            item.agent === AgentType.MATH ? 'fa-calculator' : 
                            item.agent === AgentType.RAG ? 'fa-magnifying-glass' : 'fa-robot'
                          } text-[10px]`}></i>
                          {item.agent || 'Direct'}
                        </div>
                      </td>
                      <td className="px-8 py-8 text-right">
                        <p className="text-sm font-black text-gray-900 dark:text-white">{new Date(item.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-1">{new Date(item.timestamp).toLocaleDateString('vi-VN')}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      <div className="flex items-center justify-between p-2 bg-white dark:bg-[#09090b] border border-gray-100 dark:border-white/10 rounded-3xl shadow-sm">
         <div className="px-6 text-sm font-bold text-gray-400">
            Hiển thị {filteredHistory.length} kết quả
         </div>
         <div className="flex gap-2">
            <button className="px-6 py-3 bg-gray-50 dark:bg-[#121214] text-gray-500 rounded-2xl font-black text-xs hover:bg-gray-100 dark:hover:bg-white/5 transition-all opacity-50 cursor-not-allowed">TRƯỚC</button>
            <button className="px-6 py-3 bg-gray-900 dark:bg-blue-600 text-white rounded-2xl font-black text-xs shadow-lg shadow-gray-200 dark:shadow-none transition-all opacity-50 cursor-not-allowed">SAU</button>
         </div>
      </div>
    </div>
  );
};

export default HistoryView;
