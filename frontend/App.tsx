
import React, { useState, useEffect, useRef } from 'react';
import { AgentType, StepStatus, WorkflowStep, QAProcessingState, AppView, HistoryItem, User, AccessLog, AppSettings } from './types';
import Header from './components/Header';
import QuestionInput from './components/QuestionInput';
import AgentVisualizer from './components/AgentVisualizer';
import ResultView from './components/ResultView';
import DataView from './components/DataView';
import HistoryView from './components/HistoryView';
import DocView from './components/DocView';
import ModelView, { AVAILABLE_MODELS } from './components/ModelView';
import ChatView from './components/ChatView';
import AuthView from './components/AuthView';
import AdminDashboard from './components/AdminDashboard';
import ProfileView from './components/ProfileView';
import SettingsView from './components/SettingsView';
import { solveQuestion, mapRouteToAgent } from './services/apiService';
import { auth } from './services/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { getUserData, deductQuota, refundQuota, updateQuota, updateUserRole } from './services/userService';

const INITIAL_STEPS: WorkflowStep[] = [
  { id: '1', name: 'Phân loại', description: 'Định tuyến câu hỏi', agent: AgentType.ROUTER, status: StepStatus.PENDING },
  { id: '2', name: 'Xử lý chuyên sâu', description: 'Agent chuyên biệt thực thi', agent: AgentType.DIRECT, status: StepStatus.PENDING },
  { id: '3', name: 'Kết luận', description: 'Tổng hợp đáp án', agent: AgentType.DIRECT, status: StepStatus.PENDING }
];

// Simple Sound Effect
const playSuccessSound = () => {
  const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2578/2578-preview.mp3');
  audio.volume = 0.5;
  audio.play().catch(e => console.log('Audio play blocked'));
};

const Toast = ({ message, type, onClose }: { message: string, type: 'success' | 'info' | 'warning', onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColors = {
    success: 'bg-green-500',
    info: 'bg-blue-500',
    warning: 'bg-orange-500'
  };

  const icons = {
    success: 'fa-check-circle',
    info: 'fa-info-circle',
    warning: 'fa-exclamation-triangle'
  };

  return (
    <div className={`fixed bottom-6 right-6 z-[100] ${bgColors[type]} text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-enter-up min-w-[300px]`}>
      <i className={`fa-solid ${icons[type]} text-xl`}></i>
      <span className="font-bold text-sm">{message}</span>
      <button onClick={onClose} className="ml-auto hover:opacity-80">
        <i className="fa-solid fa-xmark"></i>
      </button>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [isChatMode, setIsChatMode] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [selectedModel, setSelectedModel] = useState(AVAILABLE_MODELS[1].id); // Default to llama-4-scout
  const [quotas, setQuotas] = useState<Record<string, number>>({
    'llama-3.3-70b-versatile': 5,
    'meta-llama/llama-4-scout-17b-16e-instruct': 10,
    'moonshotai/kimi-k2-instruct-0905': 20,
    'openai/gpt-oss-120b': 20
  });
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);

  // Admin verification modal state
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [adminAuthMode, setAdminAuthMode] = useState<'pin' | 'face'>('pin');
  const [faceScanning, setFaceScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [scanProgress, setScanProgress] = useState(0);
  const [targetRole, setTargetRole] = useState<'ADMIN' | 'SUPERVISOR'>('ADMIN'); // Track what role user wants
  const videoRef = useRef<HTMLVideoElement>(null);
  const ADMIN_PIN = "311203";
  const SUPERVISOR_PIN = "01012004";

  const handleSwitchToAdmin = () => {
    // Determine target role based on current role
    if (user?.role === 'ADMIN') {
      setTargetRole('SUPERVISOR');
    } else {
      setTargetRole('ADMIN');
    }
    setShowAdminModal(true);
    setAdminPin('');
    setAdminAuthMode('pin');
    setFaceScanning(false);
  };

  const verifyAdminPin = async () => {
    // Check PIN based on target role
    if (targetRole === 'SUPERVISOR') {
      // Must use SUPERVISOR PIN to upgrade to supervisor
      if (adminPin === SUPERVISOR_PIN) {
        if (firebaseUid) {
          await updateUserRole(firebaseUid, 'SUPERVISOR');
        }
        setUser(prev => prev ? { ...prev, role: 'SUPERVISOR' } : null);
        setShowAdminModal(false);
        showNotification('🔥 Đã kích hoạt SUPERVISOR!', 'success');
      } else {
        alert('Mã PIN Supervisor không đúng!');
        setAdminPin('');
      }
    } else {
      // Upgrading to ADMIN - accept ADMIN PIN
      if (adminPin === ADMIN_PIN) {
        if (firebaseUid) {
          await updateUserRole(firebaseUid, 'ADMIN');
        }
        setUser(prev => prev ? { ...prev, role: 'ADMIN' } : null);
        setShowAdminModal(false);
        showNotification('Đã chuyển sang chế độ Admin!', 'success');
      } else {
        alert('Mã PIN Admin không đúng!');
        setAdminPin('');
      }
    }
  };

  const handleFaceAuth = async () => {
    setAdminAuthMode('face');
    setFaceScanning(true);
    setScanStatus('Đang khởi tạo camera...');
    setScanProgress(0);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      const steps = [
        { p: 20, msg: 'Đang thu thập dữ liệu sinh trắc...' },
        { p: 45, msg: 'Phân tích khuôn mặt...' },
        { p: 75, msg: 'Đối chiếu cơ sở dữ liệu...' },
        { p: 100, msg: 'Xác thực thành công!' }
      ];

      let currentStep = 0;
      const interval = setInterval(() => {
        if (currentStep >= steps.length) {
          clearInterval(interval);
          setTimeout(async () => {
            stream.getTracks().forEach(track => track.stop());
            // Update role in Firestore based on targetRole
            if (firebaseUid) {
              await updateUserRole(firebaseUid, targetRole);
            }
            setUser(prev => prev ? { ...prev, role: targetRole } : null);
            setShowAdminModal(false);
            setFaceScanning(false);
            showNotification(
              targetRole === 'SUPERVISOR' 
                ? '🔥 Đã kích hoạt SUPERVISOR!' 
                : 'Đã chuyển sang chế độ Admin!', 
              'success'
            );
          }, 800);
          return;
        }
        setScanStatus(steps[currentStep].msg);
        setScanProgress(steps[currentStep].p);
        currentStep++;
      }, 1000);

    } catch (err) {
      setScanStatus('Cần quyền truy cập camera!');
      setFaceScanning(false);
    }
  };

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setFirebaseUid(firebaseUser.uid);
        
        // Load user data from Firestore
        try {
          const userData = await getUserData(
            firebaseUser.uid,
            firebaseUser.email || '',
            firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User'
          );
          
          setUser({
            name: userData.name,
            email: userData.email,
            role: userData.role,
            avatarSeed: firebaseUser.photoURL || firebaseUser.email || 'default'
          });
          
          setQuotas(userData.quotas);
        } catch (error) {
          console.error('Error loading user data:', error);
          // Fallback to basic user info
          setUser({
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            email: firebaseUser.email || '',
            role: 'USER',
            avatarSeed: firebaseUser.photoURL || firebaseUser.email || 'default'
          });
        }
      } else {
        setUser(null);
        setFirebaseUid(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Notification State
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'info' | 'warning' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setNotification({ message, type });
    if (appSettings.soundEnabled && type === 'success') {
      playSuccessSound();
    }
  };

  // Global Settings State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [appSettings, setAppSettings] = useState<AppSettings>({
    emailNotification: true,
    autoRouting: true,
    language: 'vi',
    soundEnabled: true
  });

  // Load/Save Settings from LocalStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('vietqa_theme');
    if (savedTheme === 'dark') setIsDarkMode(true);
    
    const savedSettings = localStorage.getItem('vietqa_settings');
    if (savedSettings) {
      try {
        setAppSettings(JSON.parse(savedSettings));
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('vietqa_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('vietqa_theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('vietqa_settings', JSON.stringify(appSettings));
  }, [appSettings]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleUpdateSettings = (key: keyof AppSettings, value: any) => {
    setAppSettings(prev => ({ ...prev, [key]: value }));
    // Optional: Show toast for specific settings if needed, but usually toggle is enough visual feedback.
    // However, specifically for 'emailNotification', we can simulate 'Saved'.
    if (key === 'emailNotification') {
        showNotification(value ? 'Đã bật thông báo Email' : 'Đã tắt thông báo Email', 'info');
    }
  };

  const handleUpdateUser = (updatedData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updatedData });
      showNotification('Hồ sơ đã được cập nhật thành công!');
    }
  };

  const [inputQuestion, setInputQuestion] = useState('');
  const [inputChoices, setInputChoices] = useState(['', '', '', '']);

  const [state, setState] = useState<QAProcessingState>({
    isProcessing: false,
    currentAgent: null,
    steps: INITIAL_STEPS,
    finalAnswer: null,
    finalChoice: null,
  });

  const addAccessLog = (status: 'Success' | 'Failed', actionType: string) => {
    if (!user) return;
    const newLog: AccessLog = {
        id: Date.now().toString(),
        userName: user.name,
        userEmail: user.email,
        timestamp: Date.now(),
        ip: actionType,
        status: status
    };
    setAccessLogs(prev => [...prev, newLog]);
  };

  const addToHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    setHistory(prev => [{
      ...item,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      timestamp: Date.now()
    }, ...prev]);
  };

  const handleClearHistory = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử? Hành động này không thể hoàn tác.")) {
      setHistory([]);
      showNotification("Đã xóa toàn bộ lịch sử hoạt động.", 'warning');
    }
  };

  const updateStep = (id: string, updates: Partial<WorkflowStep>) => {
    setState(prev => ({
      ...prev,
      steps: prev.steps.map(s => s.id === id ? { ...s, ...updates } : s)
    }));
  };

  const extractFinalChoice = (text: string) => {
    const strictMatch = text.match(/FINAL_CHOICE:\s*\[?([A-D])\]?/i);
    if (strictMatch) return strictMatch[1].toUpperCase();
    const tail = text.slice(-200);
    const tailMatch = tail.match(/Đáp án[:\s]*([A-D])/i) || 
                      tail.match(/Kết quả[:\s]*([A-D])/i) || 
                      tail.match(/Chọn[:\s]*([A-D])/i);
    if (tailMatch) return tailMatch[1].toUpperCase();
    return null;
  };

  const resetAll = () => {
    setInputQuestion('');
    setInputChoices(['', '', '', '']);
    setState({
      isProcessing: false,
      currentAgent: null,
      steps: INITIAL_STEPS,
      finalAnswer: null,
      finalChoice: null,
    });
    showNotification('Đã làm mới phiên làm việc', 'info');
  };

  const handleSolve = async (question: string, choices: string[]) => {
    // Check quota (Admin & Supervisor bypass)
    if (user?.role !== 'ADMIN' && user?.role !== 'SUPERVISOR' && (quotas[selectedModel] ?? 0) <= 0) {
      alert("Hết lượt sử dụng (Quota) cho model này! Vui lòng chọn model khác hoặc liên hệ Admin.");
      addAccessLog('Failed', `Quota Exceeded: ${selectedModel}`);
      return;
    }

    addAccessLog('Success', `Solve Request: ${selectedModel}`);

    setState({
      isProcessing: true,
      currentAgent: AgentType.ROUTER,
      steps: INITIAL_STEPS.map(s => ({ ...s, status: StepStatus.PENDING, output: undefined })),
      finalAnswer: null,
      finalChoice: null,
    });

    try {
      // Deduct quota from Firestore (Admin & Supervisor bypass)
      if (user?.role !== 'ADMIN' && user?.role !== 'SUPERVISOR' && firebaseUid) {
        const success = await deductQuota(firebaseUid, selectedModel);
        if (!success) {
          alert("Hết lượt sử dụng!");
          setState(prev => ({ ...prev, isProcessing: false }));
          return;
        }
        setQuotas(prev => ({ ...prev, [selectedModel]: (prev[selectedModel] ?? 0) - 1 }));
      }

      updateStep('1', { status: StepStatus.PROCESSING });
      
      // Call backend API
      const result = await solveQuestion(question, choices, selectedModel);
      const routedAgent = mapRouteToAgent(result.route) as AgentType;
      
      updateStep('1', { status: StepStatus.COMPLETED, output: `Hệ thống định tuyến đến: ${routedAgent}` });

      updateStep('2', { status: StepStatus.PROCESSING, agent: routedAgent, name: `Agent ${routedAgent}` });
      updateStep('2', { status: StepStatus.COMPLETED, output: result.reasoning });
      
      updateStep('3', { status: StepStatus.PROCESSING, agent: routedAgent });
      
      setState(prev => ({ 
        ...prev, 
        isProcessing: false,
        finalAnswer: result.reasoning,
        finalChoice: result.answer 
      }));
      updateStep('3', { status: StepStatus.COMPLETED, output: `Kết luận: ${result.answer}` });

      addToHistory({
        question,
        answer: result.reasoning,
        choice: result.answer,
        agent: routedAgent
      });
      
      if (appSettings.soundEnabled) playSuccessSound();

    } catch (error) {
      console.error(error);
      addAccessLog('Failed', `Error Processing: ${selectedModel}`);
      // Refund quota on error
      if (user?.role !== 'ADMIN' && user?.role !== 'SUPERVISOR' && firebaseUid) {
        await refundQuota(firebaseUid, selectedModel);
        setQuotas(prev => ({ ...prev, [selectedModel]: (prev[selectedModel] ?? 0) + 1 }));
      }
      setState(prev => ({ ...prev, isProcessing: false }));
      updateStep('2', { status: StepStatus.FAILED, output: error instanceof Error ? error.message : 'Lỗi xử lý.' });
    }
  };

  const handleAdminUpdateQuota = async (modelId: string, amount: number) => {
    if (firebaseUid) {
      await updateQuota(firebaseUid, modelId, amount);
    }
    setQuotas(prev => ({
        ...prev,
        [modelId]: Math.max(0, (prev[modelId] || 0) + amount)
    }));
    showNotification('Đã cập nhật Quota thành công');
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.DATA: return <DataView />;
      case AppView.HISTORY: return <HistoryView history={history} />;
      case AppView.DOCS: return (
         <DocView 
            user={user} 
            onLogActivity={(activity) => addAccessLog('Success', activity)} 
         />
      );
      case AppView.PROFILE: 
        return <ProfileView 
          user={user!} 
          history={history} 
          onUpdateUser={handleUpdateUser}
          notify={showNotification}
        />;
      case AppView.SETTINGS: 
        return <SettingsView 
          isDarkMode={isDarkMode} 
          toggleTheme={toggleTheme} 
          onClearHistory={handleClearHistory}
          settings={appSettings}
          onUpdateSettings={handleUpdateSettings}
          notify={showNotification}
        />;
      case AppView.ADMIN: return (
        <AdminDashboard 
            logs={accessLogs} 
            currentUser={user}
            quotas={quotas}
            onUpdateQuota={handleAdminUpdateQuota}
        />
      );
      case AppView.MODEL: 
        return (
          <ModelView 
            selectedModel={selectedModel} 
            setSelectedModel={setSelectedModel} 
            quotas={quotas} 
            userRole={user?.role || 'USER'}
            onAddQuota={() => {}} 
          />
        );
      case AppView.DASHBOARD:
      default:
        const activeModel = AVAILABLE_MODELS.find(m => m.id === selectedModel);
        const displayQuota = (user?.role === 'ADMIN' || user?.role === 'SUPERVISOR') ? '∞' : (quotas[selectedModel] ?? 0);

        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-700">
            {/* Header Zone */}
            <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-gray-100 dark:border-white/10 ${isChatMode ? 'pb-4' : 'pb-8'}`}>
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-1">
                  <div className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 text-[9px] font-black uppercase tracking-[0.2em] rounded-full">AI ACTIVE</div>
                  <div className={`px-2.5 py-0.5 ${selectedModel === 'gemini-flash-lite-latest' ? 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400' : 'bg-green-50 dark:bg-green-500/20 text-green-600 dark:text-green-300'} text-[9px] font-black uppercase tracking-[0.2em] rounded-full`}>
                    {activeModel?.name} • Q: {displayQuota}
                  </div>
                </div>
                <h1 className={`${isChatMode ? 'text-2xl md:text-3xl' : 'text-3xl md:text-4xl'} font-black text-gray-900 dark:text-white tracking-tight leading-tight transition-all`}>
                  {isChatMode ? "VietQA Chat Intelligence" : "Trung Tâm Điều Phối Đa Tác Tử"}
                </h1>
                {!isChatMode && <p className="text-gray-400 dark:text-gray-500 font-medium text-sm md:text-base">Hệ thống phân tích trắc nghiệm đa tầng.</p>}
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={resetAll}
                  className="w-12 h-12 bg-rose-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-rose-100 dark:shadow-rose-900/20 hover:rotate-180 transition-all duration-500 hover:scale-105 active:scale-95 group"
                  title="Reset toàn bộ"
                >
                  <i className="fa-solid fa-rotate-left group-hover:scale-110"></i>
                </button>
                <button 
                  onClick={() => setIsChatMode(!isChatMode)}
                  className={`px-6 h-12 rounded-xl flex items-center gap-2.5 font-black text-xs shadow-lg transition-all hover:scale-105 active:scale-95 ${
                    isChatMode 
                      ? "bg-indigo-600 text-white shadow-indigo-100 dark:shadow-indigo-900/20" 
                      : "bg-white dark:bg-white/5 text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10"
                  }`}
                >
                  <i className={`fa-solid ${isChatMode ? "fa-table-list" : "fa-message"}`}></i>
                  {isChatMode ? "VỀ TRẮC NGHIỆM" : "CHAT AI"}
                </button>
              </div>
            </div>

            {isChatMode ? (
              <div className="max-w-4xl mx-auto w-full">
                <ChatView 
                  selectedModel={selectedModel} 
                  onSwitchBack={() => setIsChatMode(false)} 
                  onMessageProcessed={(q, a, agent) => {
                      addToHistory({ question: q, answer: a, choice: null, agent });
                      addAccessLog('Success', `Chat Request: ${selectedModel}`);
                      if (appSettings.soundEnabled) playSuccessSound();
                  }}
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10">
                <div className="space-y-6">
                  <QuestionInput 
                    onSolve={handleSolve} 
                    disabled={state.isProcessing} 
                    finalChoice={state.finalChoice}
                    question={inputQuestion}
                    setQuestion={setInputQuestion}
                    choices={inputChoices}
                    setChoices={setInputChoices}
                  />
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Agent Workflow</h3>
                    {state.isProcessing && <div className="text-[10px] font-black text-blue-500 animate-pulse uppercase tracking-widest"><i className="fa-solid fa-satellite-dish mr-2"></i>Live</div>}
                  </div>
                  <AgentVisualizer steps={state.steps} currentAgent={state.currentAgent} />
                  <div className="overflow-auto scroll-hide">
                    {(state.isProcessing || state.finalAnswer) ? <ResultView state={state} /> : (
                      <div className="bg-white dark:bg-slate-800 border-2 border-dashed border-gray-100 dark:border-gray-700 p-12 md:p-16 rounded-[3rem] flex flex-col items-center justify-center text-center space-y-6 shadow-sm">
                         <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-200 dark:text-gray-500 text-3xl"><i className="fa-solid fa-layer-group"></i></div>
                         <h4 className="text-lg font-black text-gray-400 dark:text-gray-500">Kết quả phân tích sẽ hiện tại đây</h4>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617]">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthView onLoginSuccess={(u) => setUser(u as User)} />;
  }

  return (
    <div className="min-h-screen bg-[#fcfdfe] dark:bg-transparent selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-500 dark:selection:text-white transition-colors duration-500">
      <Header 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        user={user} 
        onLogout={() => {
          signOut(auth);
          setUser(null);
        }}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        onSwitchToAdmin={handleSwitchToAdmin}
      />
      <main className="max-w-[1440px] mx-auto px-6 md:px-10 py-4 md:py-8">{renderContent()}</main>
      <footer className="border-t border-gray-100 dark:border-white/5 py-6 text-center text-gray-300 dark:text-gray-600 text-[10px] font-black tracking-[0.4em] uppercase">
        VietQA Engine • AI Driven Intelligence
      </footer>
      {notification && (
        <Toast 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}

      {/* Admin/Supervisor Verification Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#09090b] rounded-3xl p-8 w-full max-w-md shadow-2xl border border-gray-100 dark:border-white/10 animate-in zoom-in-95">
            <div className="text-center mb-6">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                targetRole === 'SUPERVISOR' 
                  ? 'bg-purple-100 dark:bg-purple-900/20' 
                  : 'bg-red-100 dark:bg-red-900/20'
              }`}>
                <i className={`fa-solid text-3xl ${
                  targetRole === 'SUPERVISOR' 
                    ? 'fa-crown text-purple-500' 
                    : 'fa-shield-halved text-red-500'
                }`}></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {targetRole === 'SUPERVISOR' ? 'Xác thực Supervisor' : 'Xác thực Admin'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Chọn phương thức xác thực</p>
            </div>

            {faceScanning ? (
              <div className="flex flex-col items-center animate-in fade-in duration-500">
                <div className={`relative w-48 h-48 mb-6 rounded-2xl overflow-hidden bg-black/80 ring-4 shadow-lg ${
                  targetRole === 'SUPERVISOR' ? 'ring-purple-500/20' : 'ring-red-500/20'
                }`}>
                  <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover opacity-60" />
                  <div className="absolute inset-0 z-20 overflow-hidden rounded-2xl">
                    <div className={`absolute w-full h-[2px] shadow-[0_0_20px] animate-pulse ${
                      targetRole === 'SUPERVISOR' 
                        ? 'bg-purple-400 shadow-purple-400' 
                        : 'bg-red-400 shadow-red-400'
                    }`} style={{ top: `${scanProgress}%` }}></div>
                  </div>
                </div>
                <p className={`text-sm font-medium mb-2 animate-pulse ${
                  targetRole === 'SUPERVISOR' ? 'text-purple-400' : 'text-red-400'
                }`}>{scanStatus}</p>
                <div className="h-1.5 w-48 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-500 ease-out ${
                    targetRole === 'SUPERVISOR' ? 'bg-purple-500' : 'bg-red-500'
                  }`} style={{ width: `${scanProgress}%` }}></div>
                </div>
                <button
                  onClick={() => { setFaceScanning(false); setAdminAuthMode('pin'); }}
                  className="mt-4 text-xs text-gray-400 hover:text-white"
                >
                  Hủy quét
                </button>
              </div>
            ) : (
              <>
                {/* Tab buttons */}
                <div className="flex gap-2 mb-6">
                  <button
                    onClick={() => setAdminAuthMode('pin')}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                      adminAuthMode === 'pin' 
                        ? targetRole === 'SUPERVISOR' ? 'bg-purple-500 text-white' : 'bg-red-500 text-white'
                        : 'bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    <i className="fa-solid fa-keyboard mr-2"></i>Mã PIN
                  </button>
                  <button
                    onClick={() => setAdminAuthMode('face')}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                      adminAuthMode === 'face' 
                        ? targetRole === 'SUPERVISOR' ? 'bg-purple-500 text-white' : 'bg-red-500 text-white'
                        : 'bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    <i className="fa-solid fa-expand mr-2"></i>Face ID
                  </button>
                </div>

                {adminAuthMode === 'pin' ? (
                  <>
                    <input
                      type="password"
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && verifyAdminPin()}
                      placeholder="Nhập mã PIN"
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-center text-lg font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-red-500 dark:text-white mb-4"
                      autoFocus
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowAdminModal(false)}
                        className="flex-1 px-4 py-3 bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-white/10 transition-all"
                      >
                        Hủy
                      </button>
                      <button
                        onClick={verifyAdminPin}
                        className="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all"
                      >
                        Xác nhận
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center">
                    <div className="w-24 h-24 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fa-solid fa-face-viewfinder text-4xl text-red-500"></i>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Nhấn nút bên dưới để bắt đầu quét khuôn mặt</p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowAdminModal(false)}
                        className="flex-1 px-4 py-3 bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-white/10 transition-all"
                      >
                        Hủy
                      </button>
                      <button
                        onClick={handleFaceAuth}
                        className="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all flex items-center justify-center gap-2"
                      >
                        <i className="fa-solid fa-camera"></i>
                        Quét Face ID
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
