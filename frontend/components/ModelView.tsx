import React, { useEffect, useState } from 'react';
import { getModels, Model } from '../services/apiService';

// Logo components using actual images
const MetaLogo = () => (
  <img src="/Meta_Platforms_logo.svg.png" alt="Meta" className="w-full h-full object-contain" />
);

const KimiLogo = () => (
  <img src="/6880db470a0594986d6aca31_1704352802668 2.webp" alt="Kimi" className="w-full h-full object-contain" />
);

const OpenAILogo = () => (
  <img src="/ChatGPT-Logo.svg.png" alt="OpenAI" className="w-full h-full object-contain" />
);

// Fallback models if API fails
const FALLBACK_MODELS = [
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', description: 'Model đa năng, cân bằng tốc độ và chất lượng.', type: 'Speed', color: 'indigo', logoType: 'meta' },
  { id: 'meta-llama/llama-4-scout-17b-16e-instruct', name: 'Llama 4 Scout', description: 'Model mới nhất từ Meta, tối ưu cho instruction following.', type: 'Premium', color: 'blue', logoType: 'meta' },
  { id: 'moonshotai/kimi-k2-instruct-0905', name: 'Kimi K2', description: 'Model từ Moonshot AI, mạnh về reasoning tiếng Việt.', type: 'Premium', color: 'purple', logoType: 'kimi' },
  { id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B', description: 'Model lớn nhất, reasoning sâu nhất cho bài toán phức tạp.', type: 'Premium', color: 'green', logoType: 'openai' }
];

export const AVAILABLE_MODELS = FALLBACK_MODELS;

interface ModelViewProps {
  selectedModel: string;
  setSelectedModel: (id: string) => void;
  quotas: Record<string, number>;
  userRole: string;
}

const ModelView: React.FC<ModelViewProps> = ({ selectedModel, setSelectedModel, quotas, userRole }) => {
  const [models, setModels] = useState(FALLBACK_MODELS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const apiModels = await getModels();
        if (apiModels.length > 0) {
          const mapped = apiModels.map((m, i) => ({
            id: m.id,
            name: m.name,
            description: FALLBACK_MODELS[i]?.description || 'Large Language Model',
            type: i === 0 ? 'Speed' : 'Premium',
            color: ['indigo', 'blue', 'purple', 'green'][i] || 'gray'
          }));
          setModels(mapped);
        }
      } catch (e) {
        console.warn('Failed to fetch models from API, using fallback');
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, []);

  const handleRequestQuota = () => {
    const recipient = "22110170@student.hcmus.edu.vn";
    const subject = "Request Extra Quota - VietQA System";
    const body = "Dear Admin,\n\nI would like to request additional usage quota for testing purposes.\n\nUser ID: [Insert Your ID]\nRequested Amount: 50\n\nThank you.";
    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wide rounded-full border border-transparent dark:border-indigo-500/20">
          Cấu hình hệ thống
        </div>
        <h2 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight">Model Sandbox</h2>
        <p className="text-lg text-gray-500 dark:text-gray-400 font-medium max-w-2xl">
          Lựa chọn và kiểm thử các mô hình ngôn ngữ lớn khác nhau để tìm ra sự cân bằng tối ưu cho bài toán của bạn.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
          {models.map(model => (
            <div 
              key={model.id}
              onClick={() => setSelectedModel(model.id)}
              className={`cursor-pointer p-6 md:p-8 rounded-3xl border transition-all duration-300 relative overflow-hidden group ${
                selectedModel === model.id 
                  ? 'bg-white dark:bg-[#09090b] border-blue-500 shadow-xl shadow-blue-100 dark:shadow-none -translate-y-1' 
                  : 'bg-white dark:bg-[#09090b] border-transparent dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20 shadow-lg shadow-gray-100/50 dark:shadow-none hover:shadow-xl'
              }`}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-blue-50 dark:bg-blue-500/10 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-all duration-500`}></div>
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden">
                  {model.logoType === 'meta' ? (
                    <div className="w-10 h-10">
                      <MetaLogo />
                    </div>
                  ) : model.logoType === 'kimi' ? (
                    <div className="w-10 h-10">
                      <KimiLogo />
                    </div>
                  ) : model.logoType === 'openai' ? (
                    <div className="w-10 h-10">
                      <OpenAILogo />
                    </div>
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center text-white text-xl ${
                      model.type === 'Premium' ? 'bg-blue-600' : 'bg-indigo-500'
                    }`}>
                      <i className={`fa-solid ${model.type === 'Premium' ? 'fa-crown' : 'fa-bolt'}`}></i>
                    </div>
                  )}
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                  model.type === 'Premium' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 
                  'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                }`}>
                  {model.type}
                </span>
              </div>

              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 truncate" title={model.name}>{model.name}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-6 h-12 line-clamp-2">{model.description}</p>
              
              <div className="pt-6 border-t border-gray-50 dark:border-white/5 flex items-center justify-between relative z-10">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Quota</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {userRole === 'ADMIN' ? '∞' : (quotas[model.id] ?? '∞')}
                  </p>
                </div>
                {selectedModel === model.id && (
                  <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-200 dark:shadow-blue-900/30 animate-in zoom-in-50">
                    <i className="fa-solid fa-check text-sm"></i>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-zinc-900 dark:to-black p-8 md:p-10 rounded-[2.5rem] border dark:border-white/10 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
        <div className="relative z-10 max-w-xl">
           <h3 className="text-2xl font-bold mb-3 tracking-tight">Cần thêm lượt sử dụng?</h3>
           <p className="text-slate-300 dark:text-gray-400 text-base font-medium leading-relaxed">
             Liên hệ Admin để cấp thêm lượt dùng thử (Quota) nếu bạn cần kiểm thử nhiều hơn.
           </p>
        </div>
        <div className="relative z-10 shrink-0">
           <button 
             onClick={handleRequestQuota}
             className="px-8 py-4 bg-white text-slate-900 dark:bg-white dark:text-black hover:scale-105 active:scale-95 shadow-xl shadow-white/5 rounded-2xl font-bold text-sm transition-all flex items-center gap-3 w-64 justify-center"
           >
             <i className="fa-solid fa-envelope text-blue-600"></i>
             Gửi email yêu cầu
           </button>
        </div>
      </div>
    </div>
  );
};

export default ModelView;
