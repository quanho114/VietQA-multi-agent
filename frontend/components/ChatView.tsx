
import React, { useState, useRef, useEffect } from 'react';
import { AgentType } from '../types';
import { chatMessage, mapRouteToAgent } from '../services/apiService';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  agent?: AgentType;
  timestamp: number;
}

interface ChatViewProps {
  selectedModel: string;
  onSwitchBack: () => void;
  onMessageProcessed?: (question: string, answer: string, agent: AgentType) => void;
}

const ChatView: React.FC<ChatViewProps> = ({ selectedModel, onMessageProcessed }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: 'Chào bạn! Tui là VietQA AI. Bạn có thể hỏi tui bất cứ điều gì về kiến thức, đời sống hoặc nhờ tui giải toán nhé! Chế độ Chat này rất tự do, không bắt buộc trắc nghiệm đâu.', timestamp: Date.now() }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    const question = inputValue.trim();
    if (!question || isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: question, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const result = await chatMessage(question, selectedModel);
      const routedAgent = mapRouteToAgent(result.route) as AgentType;

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.response,
        agent: routedAgent,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, aiMsg]);
      
      // Notify parent about history update
      if (onMessageProcessed) {
        onMessageProcessed(question, result.response, routedAgent);
      }
    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: error instanceof Error ? error.message : 'Có lỗi xảy ra trong quá trình xử lý, bạn thử lại nhé!', timestamp: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-280px)] min-h-[550px] bg-white dark:bg-[#09090b] rounded-[2.5rem] md:rounded-[3.5rem] border border-gray-100 dark:border-white/10 shadow-2xl relative overflow-hidden transition-all duration-500">
      {/* Sub-Header */}
      <div className="px-8 py-4 bg-gray-50/50 dark:bg-[#121214]/80 border-b border-gray-100 dark:border-white/5 flex items-center justify-between shrink-0 backdrop-blur-sm">
         <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-[10px]">
               <i className="fa-solid fa-comments"></i>
            </div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest hidden sm:inline">Hội thoại tự do</span>
         </div>
         <div className="text-[9px] font-black text-blue-500 bg-white dark:bg-[#18181b] px-3 py-1.5 rounded-full border border-gray-100 dark:border-white/10 uppercase tracking-[0.2em]">
            Model: {selectedModel.replace('-preview', '')}
         </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 scroll-smooth">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
            <div className={`max-w-[90%] md:max-w-[85%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-blue-50 dark:bg-[#18181b] text-blue-600 dark:text-gray-400 border border-transparent dark:border-white/10'
              }`}>
                <i className={`fa-solid ${msg.role === 'user' ? 'fa-user' : 'fa-robot'} text-xs`}></i>
              </div>
              <div className="space-y-2">
                <div className={`p-5 rounded-[1.8rem] text-sm md:text-base font-medium leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-[#121214] text-gray-700 dark:text-gray-200 border border-gray-50 dark:border-white/5 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
                {msg.agent && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-gray-50 dark:bg-[#18181b] border border-gray-100 dark:border-white/5 rounded-lg w-fit text-[8px] font-black text-blue-500 uppercase tracking-widest">
                    Agent: {msg.agent}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex gap-4">
               <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#18181b] text-blue-600 flex items-center justify-center animate-pulse">
                 <i className="fa-solid fa-ghost fa-spin"></i>
               </div>
               <div className="px-6 py-4 bg-white dark:bg-[#121214] border border-gray-50 dark:border-white/5 rounded-[1.5rem] rounded-tl-none flex gap-2">
                  <span className="w-2 h-2 bg-blue-300 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-blue-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-2 h-2 bg-blue-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
               </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Zone */}
      <div className="px-6 py-6 md:px-10 md:py-8 bg-white dark:bg-[#09090b] border-t border-gray-50 dark:border-white/5 shrink-0">
        <div className="relative group max-w-4xl mx-auto">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2rem] blur opacity-5 group-focus-within:opacity-20 transition duration-500"></div>
          <div className="relative flex items-center">
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Nhập nội dung bạn muốn trò chuyện..."
              className="w-full pl-6 pr-24 py-5 bg-gray-50 dark:bg-[#121214] border-2 border-transparent rounded-[2rem] focus:bg-white dark:focus:bg-[#09090b] focus:border-blue-400 dark:focus:border-blue-500/30 outline-none transition-all font-bold text-base text-gray-900 dark:text-white placeholder:text-gray-400 shadow-inner"
            />
            <button 
              onClick={handleSend}
              disabled={!inputValue.trim() || isTyping}
              className={`absolute right-2 px-6 py-3 rounded-[1.5rem] font-black text-xs flex items-center gap-2 transition-all transform active:scale-95 ${
                !inputValue.trim() || isTyping 
                  ? 'bg-gray-100 dark:bg-[#18181b] text-gray-300 dark:text-gray-600' 
                  : 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 dark:shadow-indigo-900/30'
              }`}
            >
              GỬI
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatView;
