
import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface DocViewProps {
  user: User | null;
  onLogActivity: (activity: string) => void;
}

interface DocSection {
  title: string;
  tag: string;
  content: string;
  icon: string;
  color: string;
  features: string[];
  details: {
    description: string;
    techStack: string[];
    codeSnippet: string;
  }
}

const DocView: React.FC<DocViewProps> = ({ user, onLogActivity }) => {
  const [activeModal, setActiveModal] = useState<'api' | 'contact' | 'detail' | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<DocSection | null>(null);
  
  // States for API Key Generation
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  // States for Contact Form
  const [contactEmail, setContactEmail] = useState('');
  const [contactIssue, setContactIssue] = useState('Tích hợp API');
  const [contactDetails, setContactDetails] = useState('');

  // Auto-fill email when modal opens or user changes
  useEffect(() => {
    if (user?.email) {
      setContactEmail(user.email);
    }
  }, [user]);

  const sections: DocSection[] = [
    {
      title: 'Hướng dẫn sử dụng',
      tag: 'USER GUIDE',
      content: 'Hướng dẫn chi tiết cách sử dụng VietQA để trả lời câu hỏi trắc nghiệm tiếng Việt một cách hiệu quả nhất.',
      icon: 'fa-book-open',
      color: 'from-blue-600 to-indigo-600',
      features: ['Nhập câu hỏi & đáp án', 'Chọn model phù hợp', 'Xem kết quả & giải thích'],
      details: {
        description: `1. Bảng điều khiển: Nhập câu hỏi vào ô "Câu hỏi", điền 4 đáp án A/B/C/D. Nhấn "Gửi câu hỏi" để hệ thống xử lý.

2. Model: Chọn model AI phù hợp. Llama 3.3 70B nhanh và ổn định. Các model Premium cho độ chính xác cao hơn.

3. Dữ liệu: Upload file JSON chứa nhiều câu hỏi để xử lý hàng loạt. Xem lịch sử các câu hỏi đã xử lý.

4. Lịch sử: Xem lại các câu hỏi đã hỏi, kết quả và thời gian xử lý.

5. Tài liệu: Đọc hướng dẫn và tìm hiểu về hệ thống (bạn đang ở đây!).`,
        techStack: ['Giao diện web', 'Hỗ trợ Dark mode', 'Responsive design'],
        codeSnippet: `// Ví dụ câu hỏi mẫu:
{
  "question": "Thủ đô của Việt Nam là gì?",
  "choices": [
    "A. Hà Nội",
    "B. Huế", 
    "C. TP. Hồ Chí Minh",
    "D. Đà Nẵng"
  ]
}

// Kết quả trả về:
// → Đáp án: A
// → Giải thích: Hà Nội là thủ đô...`
      }
    },
    {
      title: 'Định nghĩa bài toán',
      tag: 'PROBLEM DEFINITION',
      content: 'VietQA là hệ thống AI hỗ trợ trả lời câu hỏi trắc nghiệm tiếng Việt, tập trung vào các môn Lịch sử, Địa lý, GDCD.',
      icon: 'fa-lightbulb',
      color: 'from-indigo-600 to-purple-600',
      features: ['Câu hỏi trắc nghiệm 4 lựa chọn', 'Hỗ trợ tiếng Việt', 'Giải thích chi tiết đáp án'],
      details: {
        description: `VietQA giải quyết bài toán Question Answering (QA) cho câu hỏi trắc nghiệm tiếng Việt.

Đầu vào: Câu hỏi + 4 đáp án A, B, C, D
Đầu ra: Đáp án đúng + Giải thích lý do

Phạm vi kiến thức:
• Lịch sử Việt Nam và Thế giới
• Địa lý Việt Nam và Thế giới  
• Giáo dục công dân (Pháp luật, Đạo đức)
• Các câu hỏi logic, suy luận

Mục tiêu: Hỗ trợ học sinh, sinh viên ôn tập và kiểm tra kiến thức một cách hiệu quả.`,
        techStack: ['Multiple Choice QA', 'Vietnamese NLP', 'Educational AI'],
        codeSnippet: `// Các loại câu hỏi được hỗ trợ:

1. Kiến thức (Knowledge):
   "Ai là người đọc Tuyên ngôn Độc lập?"
   → Tra cứu trong cơ sở tri thức

2. Suy luận (Reasoning):
   "Nếu A > B và B > C thì..."
   → Giải bằng logic/toán học

3. Tổng hợp (Synthesis):
   "So sánh hai sự kiện lịch sử..."
   → Kết hợp nhiều nguồn thông tin`
      }
    },
    {
      title: 'Quy trình xử lý',
      tag: 'WORKFLOW',
      content: 'Tìm hiểu cách VietQA xử lý câu hỏi của bạn qua các bước: Phân loại → Xử lý → Trả lời.',
      icon: 'fa-diagram-project',
      color: 'from-purple-600 to-fuchsia-600',
      features: ['Phân loại tự động', 'Xử lý chuyên biệt', 'Kiểm tra chéo kết quả'],
      details: {
        description: `Quy trình xử lý câu hỏi của VietQA:

Bước 1 - Phân loại (Router):
Hệ thống tự động phân loại câu hỏi thuộc dạng nào: Kiến thức, Logic/Toán, hay Hội thoại thông thường.

Bước 2 - Xử lý chuyên biệt:
• Câu hỏi kiến thức → Tìm kiếm trong cơ sở dữ liệu
• Câu hỏi logic → Giải bằng chương trình tính toán
• Câu hỏi khác → Trả lời trực tiếp

Bước 3 - Tổng hợp & Trả lời:
Kết hợp thông tin, chọn đáp án tốt nhất và sinh giải thích chi tiết.`,
        techStack: ['Auto Classification', 'Multi-Agent System', 'Answer Synthesis'],
        codeSnippet: `// Luồng xử lý đơn giản:

Câu hỏi đầu vào
      ↓
┌─────────────────┐
│   PHÂN LOẠI    │
└─────────────────┘
      ↓
   ┌──┴──┐
   ↓     ↓
[Kiến thức] [Logic]
   ↓     ↓
[Tìm kiếm] [Tính toán]
   ↓     ↓
   └──┬──┘
      ↓
┌─────────────────┐
│  TỔNG HỢP      │
│  ĐÁP ÁN        │
└─────────────────┘`
      }
    },
    {
      title: 'FAQ & Troubleshooting',
      tag: 'SUPPORT',
      content: 'Các câu hỏi thường gặp và cách khắc phục sự cố khi sử dụng VietQA.',
      icon: 'fa-circle-question',
      color: 'from-fuchsia-600 to-pink-600',
      features: ['Câu hỏi thường gặp', 'Xử lý lỗi phổ biến', 'Liên hệ hỗ trợ'],
      details: {
        description: `Câu hỏi thường gặp:

Q: Tại sao câu trả lời không chính xác?
A: Hệ thống AI có thể sai với câu hỏi quá chuyên sâu hoặc mới. Hãy thử model khác hoặc diễn đạt lại câu hỏi.

Q: Quota là gì? Hết quota thì sao?
A: Quota là số lượt sử dụng. Khi hết, bạn có thể yêu cầu thêm quota qua email hoặc chờ reset hàng ngày.

Q: Tại sao xử lý lâu?
A: Các model Premium cần thời gian xử lý lâu hơn để cho kết quả chính xác. Model Llama 3.3 70B nhanh hơn.

Q: Hỗ trợ những môn nào?
A: Lịch sử, Địa lý, GDCD, và các câu hỏi logic/suy luận cơ bản.`,
        techStack: ['FAQ', 'Error Handling', 'User Support'],
        codeSnippet: `// Các lỗi thường gặp và cách xử lý:

❌ "Không thể kết nối server"
→ Kiểm tra kết nối mạng, thử refresh trang

❌ "Hết quota"  
→ Liên hệ Admin hoặc chờ reset

❌ "Timeout - xử lý quá lâu"
→ Thử lại hoặc chọn model nhanh hơn

❌ "Câu hỏi không hợp lệ"
→ Kiểm tra định dạng, đảm bảo có đủ 4 đáp án

📧 Cần hỗ trợ thêm?
→ Liên hệ: 22110170@student.hcmus.edu.vn`
      }
    }
  ];

  const handleCardClick = (section: DocSection) => {
      setSelectedDoc(section);
      setActiveModal('detail');
      onLogActivity(`Viewed Docs: ${section.title}`);
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedDoc(null);
    // Reset generation state when closing
    setTimeout(() => {
        setGeneratedKey(null);
        setIsGenerating(false);
        setCopiedKey(false);
        // Reset contact form - keep email filled if user exists
        setContactEmail(user?.email || '');
        setContactIssue('Tích hợp API');
        setContactDetails('');
    }, 300);
  };

  const handleGenerateKey = () => {
    setIsGenerating(true);
    // Simulate API call delay
    setTimeout(() => {
        const randomStr = Array.from({length: 32}, () => Math.floor(Math.random() * 36).toString(36)).join('');
        const key = `sk_live_vqa_${randomStr}`;
        setGeneratedKey(key);
        setIsGenerating(false);
        
        // Log to Admin Dashboard
        onLogActivity(`Generated API Key: ${key.substring(0, 15)}...`);
    }, 1500);
  };

  const copyToClipboard = () => {
    if (generatedKey) {
        navigator.clipboard.writeText(generatedKey);
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 2000);
        onLogActivity('Copied API Key to clipboard');
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const recipient = '22110170@student.hcmus.edu.vn';
    const subject = `[VietQA Support] ${contactIssue}`;
    const body = `Email doanh nghiệp: ${contactEmail}\n\nChi tiết yêu cầu:\n${contactDetails}`;
    
    // Construct mailto link
    const mailtoLink = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    // Trigger email client
    window.location.href = mailtoLink;
    
    // Log to Admin Dashboard
    onLogActivity(`Submitted Support Request: ${contactIssue}`);
    
    closeModal();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[9px] font-black uppercase tracking-[0.15em] rounded-full">
          Hệ thống tài liệu chính thức
        </div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Kiến Thức & Tích Hợp</h2>
        <p className="text-base text-gray-500 dark:text-gray-400 leading-relaxed">
          Tìm hiểu về công nghệ cốt lõi giúp VietQA trở thành hệ thống RAG tiếng Việt hàng đầu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((section, idx) => (
          <div 
            key={idx} 
            onClick={() => handleCardClick(section)}
            className="group relative bg-white dark:bg-[#09090b] p-6 rounded-2xl border border-gray-100 dark:border-white/10 shadow-lg shadow-blue-900/5 dark:shadow-none hover:-translate-y-1 hover:shadow-blue-200 dark:hover:shadow-blue-900/20 hover:border-blue-200 dark:hover:border-blue-500/30 cursor-pointer transition-all duration-300 overflow-hidden"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${section.color} opacity-0 group-hover:opacity-[0.05] -mr-8 -mt-8 rounded-full transition-all duration-500`}></div>
            <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                <span className="w-8 h-8 bg-gray-50 dark:bg-white/10 rounded-full flex items-center justify-center text-gray-400 dark:text-white text-sm">
                    <i className="fa-solid fa-arrow-right"></i>
                </span>
            </div>
            
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${section.color} text-white flex items-center justify-center text-xl shadow-lg shadow-blue-200 dark:shadow-none group-hover:scale-105 transition-transform duration-300`}>
                <i className={`fa-solid ${section.icon}`}></i>
              </div>
              <span className="text-[9px] font-black text-gray-300 dark:text-gray-600 tracking-[0.2em] group-hover:text-blue-500 transition-colors">{section.tag}</span>
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">{section.title}</h3>
            <p className="text-gray-500 dark:text-gray-400 leading-relaxed mb-4 text-sm line-clamp-2">{section.content}</p>
            
            <div className="space-y-2">
              {section.features.map((f, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-500 flex items-center justify-center">
                    <i className="fa-solid fa-check text-[6px]"></i>
                  </div>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{f}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="relative group rounded-2xl overflow-hidden shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-gray-900 to-blue-950"></div>
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.3),transparent)] animate-pulse"></div>
        
        <div className="relative p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 space-y-4">
             <div className="space-y-3">
               <h3 className="text-2xl md:text-3xl font-bold text-white leading-snug">Xây dựng ứng dụng với VietQA API</h3>
               <p className="text-base text-blue-200/70 font-medium leading-relaxed">VietQA cung cấp hạ tầng NLP mạnh mẽ thông qua RESTful API dành cho doanh nghiệp.</p>
             </div>
             
             <div className="flex flex-wrap gap-3 pt-2">
                <button 
                  onClick={() => setActiveModal('api')}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-blue-900/40 transition-all flex items-center gap-2 active:scale-95"
                >
                  XEM TÀI LIỆU API
                  <i className="fa-solid fa-arrow-right text-xs"></i>
                </button>
                <button 
                  onClick={() => setActiveModal('contact')}
                  className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-6 py-3 rounded-xl font-bold text-sm backdrop-blur-md transition-all active:scale-95"
                >
                  LIÊN HỆ KỸ THUẬT
                </button>
             </div>
          </div>
          
          <div className="w-full md:w-1/4 aspect-square bg-white/5 rounded-2xl p-6 flex flex-col items-center justify-center border border-white/10 backdrop-blur-xl group-hover:border-blue-500/30 transition-all duration-500">
             <div className="w-14 h-14 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center text-2xl mb-4 shadow-inner">
                <i className="fa-solid fa-terminal"></i>
             </div>
             <div className="font-mono text-[9px] text-blue-400 space-y-0.5 w-full opacity-60">
               <p>GET /api/models</p>
               <p>POST /api/solve</p>
               <p className="text-blue-200">200 OK</p>
             </div>
          </div>
        </div>
      </div>

      {/* Tech Detail Modal */}
      {activeModal === 'detail' && selectedDoc && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8" onClick={closeModal}>
          <div className="absolute inset-0 bg-gray-900/90 backdrop-blur-md"></div>
          <div className="relative bg-white dark:bg-[#09090b] w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] border border-gray-100 dark:border-white/10 shadow-2xl overflow-y-auto animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
             <div className="relative h-48 overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-r ${selectedDoc.color}`}></div>
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute bottom-0 left-0 p-8 md:p-10 text-white">
                   <div className="flex items-center gap-4 mb-2">
                      <i className={`fa-solid ${selectedDoc.icon} text-2xl opacity-80`}></i>
                      <span className="text-xs font-black uppercase tracking-[0.2em] bg-white/20 px-2 py-1 rounded backdrop-blur-sm">{selectedDoc.tag}</span>
                   </div>
                   <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-snug">{selectedDoc.title}</h2>
                </div>
                <button onClick={closeModal} className="absolute top-6 right-6 w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all">
                   <i className="fa-solid fa-xmark"></i>
                </button>
             </div>
             
             <div className="p-8 md:p-10 space-y-8">
                <div>
                   <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-3">Nguyên lý hoạt động</h3>
                   <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">{selectedDoc.details.description}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="bg-gray-50 dark:bg-[#121214] p-6 rounded-3xl border border-gray-100 dark:border-white/5">
                      <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Tech Stack</h3>
                      <div className="flex flex-wrap gap-2">
                         {selectedDoc.details.techStack.map((tech, i) => (
                            <span key={i} className="px-3 py-1.5 bg-white dark:bg-[#18181b] border border-gray-200 dark:border-white/10 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-300 shadow-sm">
                               {tech}
                            </span>
                         ))}
                      </div>
                   </div>
                   
                   <div className="bg-[#1e1e1e] p-6 rounded-3xl border border-gray-800 shadow-inner group relative overflow-hidden">
                      <div className="absolute top-4 right-4 text-xs font-mono text-gray-500">implementation.js</div>
                      <pre className="font-mono text-xs md:text-sm text-gray-300 overflow-x-auto">
                        <code dangerouslySetInnerHTML={{ __html: selectedDoc.details.codeSnippet }}></code>
                      </pre>
                   </div>
                </div>

                <div className="pt-6 border-t border-gray-100 dark:border-white/5 flex justify-end">
                   <button onClick={closeModal} className="px-8 py-3 bg-gray-900 dark:bg-white text-white dark:text-black font-bold rounded-xl hover:opacity-90 transition-opacity">
                      Đã hiểu
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* API Modal */}
      {activeModal === 'api' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={closeModal}>
          <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm"></div>
          <div className="relative bg-gray-900 w-full max-w-3xl rounded-3xl border border-gray-700 shadow-2xl overflow-hidden animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <i className="fa-solid fa-book text-blue-500"></i>
                VietQA API Documentation <span className="text-xs bg-blue-900/50 text-blue-300 px-2 py-0.5 rounded border border-blue-500/30">v1.0.2</span>
              </h3>
              <button onClick={closeModal} className="text-gray-500 hover:text-white transition-colors">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
               <div className="space-y-2">
                 <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Authentication</p>
                 <div className="bg-black/50 p-4 rounded-xl border border-gray-800 font-mono text-sm text-gray-300">
                   Authorization: Bearer &lt;YOUR_API_KEY&gt;
                 </div>
               </div>

               <div className="space-y-2">
                 <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Endpoint: Solve Question</p>
                 <div className="bg-[#1e1e1e] p-5 rounded-xl border border-gray-800 overflow-x-auto relative group/code">
                    <div className="absolute top-2 right-2 opacity-0 group-hover/code:opacity-100 transition-opacity">
                      <button className="text-xs bg-gray-700 text-white px-2 py-1 rounded hover:bg-gray-600">Copy</button>
                    </div>
                    <pre className="text-xs md:text-sm font-mono leading-relaxed">
<span className="text-purple-400">curl</span> -X POST http://localhost:8000/api/solve \<br/>
  -H <span className="text-green-400">"Content-Type: application/json"</span> \<br/>
  -d <span className="text-yellow-300">{`'{
    "question": "Thủ đô của Việt Nam là gì?",
    "choices": ["Hà Nội", "Huế", "TP.HCM", "Đà Nẵng"],
    "model": "llama-3.3-70b-versatile"
  }'`}</span>
                    </pre>
                 </div>
               </div>
               
               <div className="space-y-2">
                 <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Response Example</p>
                 <div className="bg-[#1e1e1e] p-5 rounded-xl border border-gray-800 font-mono text-xs md:text-sm text-gray-300">
                    <span className="text-gray-500">// 200 OK</span><br/>
                    {`{
  "id": "req_123abc",
  "final_choice": "A",
  "reasoning": "Hà Nội là thủ đô của nước CHXHCN Việt Nam...",
  "agent_used": "KNOWLEDGE_RAG",
  "confidence": 0.98
}`}
                 </div>
               </div>
            </div>
            <div className="p-6 border-t border-gray-800 bg-gray-900/50 flex justify-end">
               {!generatedKey ? (
                   <button 
                     onClick={handleGenerateKey}
                     disabled={isGenerating}
                     className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-blue-900/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                   >
                      {isGenerating ? <><i className="fa-solid fa-circle-notch fa-spin"></i> Generating...</> : 'Generate API Key'}
                   </button>
               ) : (
                   <div className="w-full flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
                       <div className="flex-1 bg-black/50 border border-green-500/30 rounded-xl px-4 py-2.5 font-mono text-xs text-green-400 flex items-center justify-between group">
                           <span className="truncate">{generatedKey}</span>
                           <i className="fa-solid fa-check-circle text-green-500 ml-2"></i>
                       </div>
                       <button 
                          onClick={copyToClipboard}
                          className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-bold text-xs transition-colors border border-gray-700 min-w-[40px] flex items-center justify-center"
                          title="Copy to clipboard"
                       >
                          {copiedKey ? <i className="fa-solid fa-check text-green-400"></i> : <i className="fa-regular fa-copy"></i>}
                       </button>
                   </div>
               )}
            </div>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {activeModal === 'contact' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={closeModal}>
          <div className="absolute inset-0 bg-white/80 dark:bg-black/80 backdrop-blur-md"></div>
          <div className="relative bg-white dark:bg-[#09090b] w-full max-w-md rounded-[2rem] shadow-2xl border border-gray-100 dark:border-white/10 p-8 animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
             <div className="text-center mb-6">
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-4 text-xl">
                  <i className="fa-solid fa-headset"></i>
                </div>
                <h3 className="text-2xl font-black text-gray-900 dark:text-white">Liên hệ Kỹ thuật</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                  Phản hồi sẽ được gửi đến <span className="font-bold text-blue-600 dark:text-blue-400">22110170@student.hcmus.edu.vn</span>
                </p>
             </div>
             
             <form className="space-y-4" onSubmit={handleContactSubmit}>
                <div>
                   <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-1.5">Email doanh nghiệp</label>
                   <input 
                      type="email" 
                      required 
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-[#121214] border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:bg-white dark:focus:bg-[#09090b] outline-none transition-all placeholder:text-gray-400" 
                      placeholder="name@company.com" 
                   />
                </div>
                <div>
                   <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-1.5">Vấn đề cần hỗ trợ</label>
                   <select 
                      value={contactIssue}
                      onChange={(e) => setContactIssue(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-[#121214] border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:bg-white dark:focus:bg-[#09090b] outline-none transition-all"
                   >
                      <option>Tích hợp API</option>
                      <option>Báo giá Enterprise</option>
                      <option>Báo lỗi hệ thống</option>
                      <option>Khác</option>
                   </select>
                </div>
                <div>
                   <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-1.5">Chi tiết</label>
                   <textarea 
                      rows={3} 
                      value={contactDetails}
                      onChange={(e) => setContactDetails(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-[#121214] border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:bg-white dark:focus:bg-[#09090b] outline-none transition-all resize-none placeholder:text-gray-400" 
                      placeholder="Mô tả yêu cầu của bạn..."
                   ></textarea>
                </div>
                
                <button type="submit" className="w-full py-4 bg-gray-900 dark:bg-blue-600 text-white font-bold rounded-xl hover:bg-black dark:hover:bg-blue-700 transition-all shadow-lg active:scale-95">
                   Gửi yêu cầu
                </button>
             </form>
             
             <button onClick={closeModal} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/10 rounded-full transition-all">
                <i className="fa-solid fa-xmark"></i>
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocView;
