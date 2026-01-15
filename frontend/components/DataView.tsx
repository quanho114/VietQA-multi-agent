
import React, { useState, useEffect } from 'react';

interface Collection {
  id: string;
  name: string;
  vectors: string;
  size: string;
  status: 'Healthy' | 'Optimizing' | 'Indexing';
  lastUpdated: string;
}

const DataView: React.FC = () => {
  const [syncProgress, setSyncProgress] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showCollections, setShowCollections] = useState(false);

  const sources = [
    { name: 'Wikipedia Tiếng Việt', count: '2,450,122', icon: 'fa-brands fa-wikipedia-w', color: 'from-blue-500 to-cyan-400', percent: 65, description: 'Toàn bộ bài viết Wikipedia tiếng Việt được cập nhật hàng tuần.' },
    { name: 'Văn bản Pháp luật', count: '852,440', icon: 'fa-solid fa-scale-balanced', color: 'from-indigo-600 to-blue-500', percent: 25, description: 'Hệ thống văn bản quy phạm pháp luật, nghị định, thông tư.' },
    { name: 'Sách Giáo khoa', count: '124,000', icon: 'fa-solid fa-book', color: 'from-purple-600 to-pink-500', percent: 8, description: 'Nội dung từ chương trình giáo dục phổ thông mới.' },
    { name: 'Tin tức tổng hợp', count: '45,000', icon: 'fa-solid fa-newspaper', color: 'from-orange-500 to-yellow-400', percent: 2, description: 'Dữ liệu từ các trang báo điện tử chính thống.' },
  ];

  const collections: Collection[] = [
    { id: 'col_001', name: 'wikipedia_vi_main', vectors: '2.4M', size: '12.4 GB', status: 'Healthy', lastUpdated: '2 giờ trước' },
    { id: 'col_002', name: 'law_vn_official', vectors: '852K', size: '4.1 GB', status: 'Healthy', lastUpdated: '5 giờ trước' },
    { id: 'col_003', name: 'edu_k12_textbooks', vectors: '124K', size: '840 MB', status: 'Optimizing', lastUpdated: 'Vừa xong' },
    { id: 'col_004', name: 'news_stream_daily', vectors: '45K', size: '210 MB', status: 'Healthy', lastUpdated: '10 phút trước' },
  ];

  const handleSync = () => {
    setIsSyncing(true);
    setSyncProgress(0);
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSyncing(false);
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-enter-up">
      {/* Sync Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 text-[10px] font-bold uppercase tracking-wide rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Hệ thống đang trực tuyến
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Kho Kiến Thức RAG</h2>
          <p className="text-gray-500 dark:text-gray-400 text-base max-w-2xl">Quản lý và giám sát các nguồn dữ liệu nền tảng cho hệ thống Multi-Agent của bạn.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSync}
            disabled={isSyncing}
            className="group relative bg-gray-900 dark:bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-3 shadow-lg hover:bg-gray-800 dark:hover:bg-blue-700 transition-all duration-300 ease-spring active:scale-95 disabled:opacity-50 disabled:scale-100"
          >
            <i className={`fa-solid ${isSyncing ? 'fa-sync fa-spin' : 'fa-cloud-arrow-up group-hover:scale-110 transition-transform duration-300'}`}></i>
            {isSyncing ? `Đang đồng bộ ${syncProgress}%` : 'Ingest Dữ liệu mới'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {sources.map((source, idx) => (
          <div key={idx} className="bg-white dark:bg-[#09090b] p-6 rounded-3xl border border-gray-100 dark:border-white/10 shadow-lg shadow-blue-900/5 dark:shadow-none hover:shadow-2xl hover:shadow-blue-900/10 hover:-translate-y-2 transition-all duration-500 ease-out-expo group overflow-hidden relative cursor-default">
            <div className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-br ${source.color} opacity-0 group-hover:opacity-[0.08] -mr-16 -mt-16 rounded-full transition-all duration-700 ease-out`}></div>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${source.color} text-white flex items-center justify-center text-xl mb-4 shadow-md group-hover:rotate-12 group-hover:scale-110 transition-transform duration-500 ease-spring`}>
              <i className={source.icon}></i>
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1">{source.name}</h3>
            <p className="text-gray-400 dark:text-gray-500 text-xs mb-4 line-clamp-2 h-8 leading-relaxed">{source.description}</p>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Chunks</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums tracking-tight">{source.count}</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{source.percent}%</span>
              </div>
            </div>
            <div className="mt-3 h-1.5 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r ${source.color} rounded-full transition-all duration-1000 ease-out-expo`} 
                style={{ width: `${source.percent}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-[#09090b] p-8 rounded-3xl border border-gray-100 dark:border-white/10 shadow-lg dark:shadow-none relative overflow-hidden transition-all duration-500 hover:shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <i className="fa-solid fa-chart-line text-blue-500"></i>
              Mật độ Vector Không gian
            </h3>
            <div className="flex gap-2">
              <span className="px-2 py-1 bg-gray-50 dark:bg-[#121214] text-gray-500 dark:text-gray-400 text-[10px] font-bold rounded-md border border-gray-100 dark:border-white/5">DIM: 1536</span>
              <span className="px-2 py-1 bg-gray-50 dark:bg-[#121214] text-gray-500 dark:text-gray-400 text-[10px] font-bold rounded-md border border-gray-100 dark:border-white/5">MODEL: VIET-BI-ENC</span>
            </div>
          </div>
          <div className="aspect-[21/9] bg-slate-950 rounded-2xl relative overflow-hidden flex items-center justify-center group cursor-crosshair">
             <div className="absolute inset-0 opacity-40">
                {[...Array(50)].map((_, i) => (
                  <div 
                    key={i}
                    className="absolute bg-blue-400 rounded-full animate-pulse"
                    style={{
                      width: Math.random() * 4 + 'px',
                      height: Math.random() * 4 + 'px',
                      left: Math.random() * 100 + '%',
                      top: Math.random() * 100 + '%',
                      animationDelay: Math.random() * 5 + 's',
                      opacity: Math.random()
                    }}
                  />
                ))}
             </div>
             <div className="relative text-center z-10 p-8 backdrop-blur-sm bg-white/5 rounded-2xl border border-white/10 transition-transform duration-300 group-hover:scale-105">
               <i className="fa-solid fa-atom text-4xl text-blue-500 mb-4 animate-spin-slow"></i>
               <p className="text-blue-200 font-bold text-base">Semantic Visualizer Engine</p>
               <p className="text-blue-300/60 text-xs mt-1 font-medium">Di chuyển chuột để khám phá.</p>
             </div>
          </div>
        </div>

        {/* Database Health Card */}
        <div className="bg-gradient-to-br from-blue-700 to-indigo-900 p-8 rounded-3xl shadow-xl text-white flex flex-col justify-between relative overflow-hidden border dark:border-white/10 hover:scale-[1.02] transition-transform duration-500 ease-out-expo">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl animate-pulse-slow"></div>
          <div>
            <h3 className="text-xl font-bold mb-3">Sức khỏe Cơ sở dữ liệu</h3>
            <p className="text-blue-100/70 text-sm leading-relaxed">Hệ thống Qdrant đang hoạt động ổn định. Tốc độ truy vấn trung bình dưới 50ms.</p>
          </div>
          <div className="space-y-4 my-6">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <span className="text-sm font-medium opacity-70">Uptime</span>
              <span className="font-bold">99.99%</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <span className="text-sm font-medium opacity-70">Query Speed</span>
              <span className="font-bold">42ms</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <span className="text-sm font-medium opacity-70">Index Status</span>
              <span className="px-2 py-0.5 bg-green-400/20 text-green-300 text-[10px] font-bold rounded uppercase">Synced</span>
            </div>
          </div>
          <button 
            onClick={() => setShowCollections(true)}
            className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl font-bold text-sm transition-all duration-300 ease-spring active:scale-95 shadow-md flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-layer-group"></i>
            Quản lý Collections
          </button>
        </div>
      </div>

      {/* Collections Modal Overlay */}
      {showCollections && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-md transition-opacity" onClick={() => setShowCollections(false)}></div>
          
          <div className="bg-white dark:bg-[#09090b] w-full max-w-4xl rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden animate-enter-up border border-gray-100 dark:border-white/10">
            <div className="p-8 border-b border-gray-50 dark:border-white/5 flex items-center justify-between bg-gray-50/50 dark:bg-[#121214]">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center text-lg shadow-md">
                  <i className="fa-solid fa-database"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Quản lý Qdrant Collections</h3>
                  <p className="text-gray-400 text-sm font-medium">Hệ thống Vector Storage</p>
                </div>
              </div>
              <button 
                onClick={() => setShowCollections(false)}
                className="w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 flex items-center justify-center text-gray-400 transition-all hover:rotate-90 duration-300"
              >
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            <div className="p-8">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                      <th className="pb-4 px-3">Tên Collection</th>
                      <th className="pb-4 px-3">Số Vector</th>
                      <th className="pb-4 px-3">Kích thước</th>
                      <th className="pb-4 px-3">Trạng thái</th>
                      <th className="pb-4 px-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-white/5">
                    {collections.map((col) => (
                      <tr key={col.id} className="group hover:bg-gray-50 dark:hover:bg-white/5 transition-all duration-300">
                        <td className="py-4 px-3">
                          <p className="font-bold text-gray-800 dark:text-white text-sm">{col.name}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{col.id}</p>
                        </td>
                        <td className="py-4 px-3">
                          <span className="font-semibold text-gray-700 dark:text-gray-300 text-sm">{col.vectors}</span>
                        </td>
                        <td className="py-4 px-3">
                          <span className="text-sm font-medium text-gray-500">{col.size}</span>
                        </td>
                        <td className="py-4 px-3">
                          <div className="flex items-center gap-2">
                            <span className={`w-1.5 h-1.5 rounded-full ${col.status === 'Healthy' ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                            <span className={`text-[10px] font-bold uppercase ${col.status === 'Healthy' ? 'text-green-600' : 'text-orange-600'}`}>{col.status}</span>
                          </div>
                        </td>
                        <td className="py-4 px-3 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                            <button className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white transition-all hover:scale-110 active:scale-90">
                              <i className="fa-solid fa-rotate text-[10px]"></i>
                            </button>
                            <button className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all hover:scale-110 active:scale-90">
                              <i className="fa-solid fa-trash text-[10px]"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-8 bg-gray-50 dark:bg-[#121214] flex items-center justify-center gap-4 border-t border-gray-100 dark:border-white/5">
               <button className="px-6 py-2.5 bg-white dark:bg-[#18181b] border border-gray-200 dark:border-white/10 rounded-xl font-bold text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-all hover:scale-105 active:scale-95">
                  Backup Database
               </button>
               <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100 dark:shadow-none hover:bg-blue-700 transition-all hover:scale-105 active:scale-95">
                  Tạo Collection Mới
               </button>
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 12s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default DataView;
