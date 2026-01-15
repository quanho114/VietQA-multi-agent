
import React from 'react';

interface QuestionInputProps {
  onSolve: (question: string, choices: string[]) => void;
  disabled: boolean;
  quotaExhausted?: boolean;
  finalChoice?: string | null;
  question: string;
  setQuestion: (val: string) => void;
  choices: string[];
  setChoices: (val: string[]) => void;
}

const QuestionInput: React.FC<QuestionInputProps> = ({ 
  onSolve, disabled, quotaExhausted, finalChoice, question, setQuestion, choices, setChoices 
}) => {

  const handleChoiceChange = (index: number, value: string) => {
    const newChoices = [...choices];
    newChoices[index] = value;
    setChoices(newChoices);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      onSolve(question, choices.filter(c => c.trim()));
    }
  };

  const samples = [
    { q: "Căn bậc hai của 144 cộng với 25 là bao nhiêu?", c: ["13", "17", "37", "49"], label: "Toán" },
    { q: "Ai là tác giả của 'Truyện Kiều'?", c: ["Nguyễn Du", "Nguyễn Trãi", "Hồ Xuân Hương", "Đoàn Thị Điểm"], label: "Văn học" },
  ];

  return (
    <div className="bg-white dark:bg-[#09090b] p-6 md:p-8 rounded-3xl border border-gray-100 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none relative overflow-hidden group h-full flex flex-col transition-all duration-500">
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500 to-indigo-500 opacity-80"></div>
      
      <form onSubmit={handleSubmit} className="relative z-10 flex flex-col h-full">
        <div className="mb-6 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-400 uppercase tracking-wide">Câu hỏi đầu vào</label>
            <span className="text-[10px] bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-lg font-bold tracking-wide border border-transparent dark:border-blue-500/20">INPUT ZONE</span>
          </div>
          <div className="relative flex-1 group/textarea">
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full min-h-[220px] h-full p-5 text-lg text-gray-800 dark:text-gray-100 bg-gray-50 dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-2xl focus:bg-white dark:focus:bg-[#121214] focus:border-blue-500 dark:focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-300 ease-out resize-none font-medium placeholder:text-gray-400 dark:placeholder:text-gray-600 group-hover/textarea:border-blue-200 dark:group-hover/textarea:border-blue-500/20"
              placeholder="Nhập hoặc dán câu hỏi trắc nghiệm của bạn ở đây..."
              disabled={disabled}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          {choices.map((choice, index) => {
            const letter = String.fromCharCode(65 + index);
            const isCorrect = finalChoice === letter;
            return (
              <div key={index} className="relative group/choice transform transition-all duration-300 hover:-translate-y-0.5">
                <span className={`absolute left-4 top-1/2 -translate-y-1/2 font-bold text-sm z-10 transition-colors ${isCorrect ? 'text-white' : 'text-blue-600 dark:text-gray-400'}`}>
                  {letter}.
                </span>
                <input
                  type="text"
                  value={choice}
                  onChange={(e) => handleChoiceChange(index, e.target.value)}
                  className={`w-full pl-10 pr-4 py-3.5 border outline-none transition-all duration-300 ease-out font-medium text-sm rounded-xl ${
                    isCorrect 
                      ? 'bg-green-500 border-green-600 text-white shadow-lg shadow-green-200 dark:shadow-none scale-105' 
                      : 'bg-white dark:bg-[#121214] border-gray-200 dark:border-white/5 text-gray-700 dark:text-gray-200 focus:border-blue-500 dark:focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 hover:border-gray-300 dark:hover:border-white/10'
                  }`}
                  placeholder={`Lựa chọn ${letter}`}
                  disabled={disabled}
                />
              </div>
            );
          })}
        </div>

        <button
          type="submit"
          disabled={disabled || !question.trim()}
          className={`w-full py-4 rounded-xl font-bold text-base transition-all duration-300 ease-spring transform shadow-lg flex items-center justify-center gap-3 ${
            disabled || !question.trim() 
              ? 'bg-gray-100 dark:bg-[#18181b] text-gray-400 dark:text-gray-600 cursor-not-allowed shadow-none border border-transparent dark:border-white/5' 
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-1 active:scale-95'
          }`}
        >
          {disabled ? <><i className="fa-solid fa-circle-notch fa-spin"></i> Đang phân tích...</> : <><i className="fa-solid fa-wand-magic-sparkles"></i> Giải quyết ngay</>}
        </button>
      </form>
      
      <div className="mt-6 pt-5 border-t border-gray-50 dark:border-white/5 flex items-center justify-between">
        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Mẫu tham khảo</h4>
        <div className="flex flex-wrap gap-2 justify-end">
          {samples.map((s, idx) => (
            <button
              key={idx}
              onClick={() => { setQuestion(s.q); setChoices(s.c); }}
              className="px-3 py-1.5 bg-white dark:bg-[#18181b] border border-gray-200 dark:border-white/10 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-400 hover:border-blue-400 hover:text-blue-600 dark:hover:text-white transition-all duration-300 ease-spring flex items-center gap-2 hover:bg-blue-50 dark:hover:bg-white/5 hover:-translate-y-0.5 active:scale-95"
            >
              <span>{s.label}</span> 
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuestionInput;
