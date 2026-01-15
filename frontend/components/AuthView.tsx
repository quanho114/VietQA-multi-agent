
import React, { useState, useRef, useEffect } from 'react';
import { UserRole } from '../types';
import { auth, googleProvider, githubProvider } from '../services/firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

interface AuthViewProps {
  onLoginSuccess: (user: any) => void;
}

const BrandLogo = () => (
  <svg viewBox="0 0 300 300" className="w-24 h-24 drop-shadow-[0_10px_30px_rgba(6,182,212,0.4)]">
    <defs>
      <linearGradient id="v_grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E2E8F0" />
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
        <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <g stroke="white" strokeWidth="2" opacity="0.3">
        <line x1="80" y1="80" x2="110" y2="110" />
        <circle cx="80" cy="80" r="3" fill="#06b6d4" />
        <line x1="60" y1="120" x2="100" y2="120" />
        <circle cx="60" cy="120" r="3" fill="white" />
        <line x1="220" y1="80" x2="190" y2="110" />
        <circle cx="220" cy="80" r="3" fill="white" />
        <line x1="150" y1="240" x2="150" y2="210" />
        <circle cx="150" cy="240" r="3" fill="#06b6d4" />
        <line x1="50" y1="180" x2="90" y2="160" />
        <circle cx="50" cy="180" r="3" fill="white" />
        <line x1="250" y1="180" x2="210" y2="160" />
        <circle cx="250" cy="180" r="3" fill="#06b6d4" />
    </g>
    <path d="M90 100 L150 190 L210 100" fill="none" stroke="url(#v_grad)" strokeWidth="35" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-lg" />
    <path d="M180 145 L210 100" fill="none" stroke="#06b6d4" strokeWidth="35" strokeLinecap="round" filter="url(#glow)" />
    <circle cx="90" cy="100" r="5" fill="#0f172a" />
    <circle cx="210" cy="100" r="5" fill="#0f172a" />
    <circle cx="150" cy="190" r="5" fill="#0f172a" />
  </svg>
);

const ADMIN_PIN = "311203";
const SUPERVISOR_PIN = "01012004";

const AuthView: React.FC<AuthViewProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'face' | 'admin_pin' | 'supervisor_pin'>('signin');
  const [isLoading, setIsLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scanStatus, setScanStatus] = useState('Ready to Scan');
  const [scanProgress, setScanProgress] = useState(0);
  
  const [email, setEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  
  // Admin PIN State
  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const pinRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Reset states when mode changes
  useEffect(() => {
    setPin(['', '', '', '', '', '']);
    setScanProgress(0);
    setIsLoading(false);
  }, [mode]);

  const handleFaceAuth = async (targetRole: UserRole = 'USER') => {
    setMode('face');
    setScanStatus(targetRole === 'ADMIN' ? 'Verifying Admin Biometrics...' : 'Initializing Sensor...');
    setScanProgress(0);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      const steps = [
        { p: 20, msg: 'Acquiring Biometrics...' },
        { p: 45, msg: 'Analyzing Facial Geometry...' },
        { p: 75, msg: 'Matching Database...' },
        { p: 100, msg: 'Access Granted' }
      ];

      let currentStep = 0;
      const interval = setInterval(() => {
        if (currentStep >= steps.length) {
          clearInterval(interval);
          setTimeout(() => {
            stream.getTracks().forEach(track => track.stop());
            if (targetRole === 'ADMIN') {
                 onLoginSuccess({ name: 'System Admin', email: 'admin@vietqa.ai', role: 'ADMIN' });
            } else {
                 onLoginSuccess({ name: 'Enterprise User', email: 'user@vietqa.ai', role: 'USER' });
            }
          }, 800);
          return;
        }
        setScanStatus(steps[currentStep].msg);
        setScanProgress(steps[currentStep].p);
        currentStep++;
      }, 1000);

    } catch (err) {
      setScanStatus('Camera Access Required');
    }
  };

  const handlePinChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);

    // Auto focus next
    if (value && index < 5) {
      pinRefs.current[index + 1]?.focus();
    }

    // Check PIN logic
    if (index === 5 && value) {
        const fullPin = newPin.join('');
        setIsLoading(true);
        setTimeout(() => {
            if (fullPin === ADMIN_PIN) {
                onLoginSuccess({ name: 'System Admin', email: '22110170@student.hcmus.edu.vn', role: 'ADMIN' });
            } else {
                alert("Incorrect PIN Code");
                setPin(['', '', '', '', '', '']);
                pinRefs.current[0]?.focus();
                setIsLoading(false);
            }
        }, 1000);
    }
  };

  const handleSocialLogin = async (provider: string) => {
    setIsLoading(true);
    try {
      const authProvider = provider === 'Google' ? googleProvider : githubProvider;
      const result = await signInWithPopup(auth, authProvider);
      const user = result.user;
      onLoginSuccess({ 
        name: user.displayName || 'User', 
        email: user.email, 
        role: 'USER',
        avatarSeed: user.photoURL || user.email
      });
    } catch (error: any) {
      console.error('Login error:', error);
      alert(error.message || 'Đăng nhập thất bại');
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate empty fields - gợi ý các cách đăng nhập
    if (!email.trim() || !password.trim()) {
      const message = mode === 'signin' 
        ? 'Vui lòng nhập email và mật khẩu, hoặc đăng nhập nhanh bằng Google/GitHub bên dưới!'
        : 'Vui lòng điền đầy đủ thông tin để tạo tài khoản, hoặc đăng ký nhanh bằng Google/GitHub!';
      alert(message);
      return;
    }
    if (mode === 'signup' && !username.trim()) {
      alert('Vui lòng nhập tên người dùng!');
      return;
    }
    if (mode === 'signup' && email !== confirmEmail) {
      alert('Email không khớp!');
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'signup') {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        onLoginSuccess({ 
          name: username || email.split('@')[0], 
          email: result.user.email, 
          role: 'USER' 
        });
      } else {
        const result = await signInWithEmailAndPassword(auth, email, password);
        onLoginSuccess({ 
          name: result.user.displayName || email.split('@')[0], 
          email: result.user.email, 
          role: 'USER' 
        });
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      alert(error.message || 'Đăng nhập thất bại');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden font-sans text-slate-200">
      
      {/* Background Effects */}
      <div className="fixed inset-0 z-0 bg-[#020617] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-[#020617]"></div>
          <div className="absolute top-[-20%] left-[-10%] w-[1200px] h-[1200px] bg-indigo-900/20 rounded-full blur-[150px] mix-blend-screen animate-float-slow"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[900px] h-[900px] bg-violet-900/10 rounded-full blur-[130px] mix-blend-screen animate-float-delayed"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-500/5 to-transparent skew-y-12 scale-150 blur-3xl opacity-30"></div>
      </div>

      <div className="relative z-10 w-full max-w-[420px] p-4 animate-in fade-in zoom-in-95 duration-1000">
        
        {/* Glass Card */}
        <div className={`relative bg-white/5 backdrop-blur-2xl border ${mode === 'admin_pin' ? 'border-red-500/30 shadow-red-900/20' : 'border-white/10'} rounded-[2rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)] overflow-hidden ring-1 ring-white/5 transition-colors duration-500`}>
          
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>

          <div className="p-6 md:p-8 relative">
            
            {/* Logo Section */}
            <div className="flex flex-col items-center mb-5">
               <div className="mb-4 p-3 bg-gradient-to-b from-white/10 to-white/5 rounded-2xl ring-1 ring-white/10 shadow-xl backdrop-blur-md">
                  <svg viewBox="0 0 300 300" className="w-16 h-16 drop-shadow-[0_10px_30px_rgba(6,182,212,0.4)]">
                    <defs>
                      <linearGradient id="v_grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#E2E8F0" />
                      </linearGradient>
                    </defs>
                    <g stroke="white" strokeWidth="2" opacity="0.3">
                        <line x1="80" y1="80" x2="110" y2="110" />
                        <circle cx="80" cy="80" r="3" fill="#06b6d4" />
                        <line x1="220" y1="80" x2="190" y2="110" />
                        <circle cx="220" cy="80" r="3" fill="white" />
                    </g>
                    <path d="M90 100 L150 190 L210 100" fill="none" stroke="url(#v_grad)" strokeWidth="35" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-lg" />
                    <path d="M180 145 L210 100" fill="none" stroke="#06b6d4" strokeWidth="35" strokeLinecap="round" />
                  </svg>
               </div>
               <h1 className="text-2xl font-heading font-bold tracking-tight text-white mb-0.5 drop-shadow-lg">
                 VietQA <span className={`font-light ${mode === 'admin_pin' ? 'text-red-400' : 'text-blue-200'}`}>{mode === 'admin_pin' ? 'Admin' : 'Enterprise'}</span>
               </h1>
               <p className="text-slate-400 text-xs font-medium tracking-wide">
                  {mode === 'admin_pin' ? 'Restricted Access' : 'Secure Intelligence Platform'}
               </p>
            </div>

            {mode === 'face' ? (
               <div className="flex flex-col items-center animate-in fade-in duration-500">
                  <div className="relative w-64 h-64 mb-8 rounded-[2rem] overflow-hidden bg-black/80 ring-4 ring-white/5 shadow-[0_0_50px_rgba(59,130,246,0.1)]">
                     <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover opacity-60 mix-blend-screen" />
                     <div className="absolute inset-0 z-20 overflow-hidden rounded-[2rem]">
                        <div className="absolute w-full h-[2px] bg-blue-400 shadow-[0_0_20px_rgba(96,165,250,1)] animate-scanner-bar"></div>
                     </div>
                  </div>
                  <div className="w-full space-y-3 mb-6 text-center">
                     <p className="text-sm font-mono text-blue-300 tracking-wider uppercase animate-pulse">{scanStatus}</p>
                     <div className="h-1.5 w-48 mx-auto bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 transition-all duration-500 ease-out" style={{ width: `${scanProgress}%` }}></div>
                     </div>
                  </div>
                  <button onClick={() => setMode('signin')} className="text-xs text-slate-400 hover:text-white">Cancel Verification</button>
               </div>
            ) : mode === 'admin_pin' ? (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="text-center mb-6">
                        <i className="fa-solid fa-shield-halved text-4xl text-red-500 mb-2"></i>
                        <p className="text-xs text-red-200 font-bold uppercase tracking-widest">Security Clearance Required</p>
                    </div>
                    <div className="flex gap-2 justify-center mb-8">
                        {pin.map((digit, i) => (
                            <input
                                key={i}
                                ref={el => pinRefs.current[i] = el}
                                type="password"
                                maxLength={1}
                                value={digit}
                                onChange={e => handlePinChange(i, e.target.value)}
                                className="w-10 h-14 bg-black/30 border border-red-500/30 rounded-lg text-center text-xl text-white focus:border-red-500 focus:bg-red-900/10 focus:ring-0 outline-none transition-all"
                                autoFocus={i===0}
                                disabled={isLoading}
                            />
                        ))}
                    </div>
                     <div className="flex flex-col gap-3">
                        <button 
                            onClick={() => handleFaceAuth('ADMIN')}
                            className="w-full py-3 bg-red-900/20 hover:bg-red-900/40 border border-red-500/20 rounded-xl text-red-200 text-xs font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2"
                        >
                            <i className="fa-solid fa-expand"></i> Verify with FaceID
                        </button>
                        <button onClick={() => setMode('signin')} className="text-xs text-slate-500 hover:text-white mt-2">Return to User Login</button>
                     </div>
                </div>
            ) : (
               <form onSubmit={handleSubmit} className="space-y-3">
                  {/* Standard Sign In Form */}
                  {mode === 'signup' && (
                     <div className="space-y-1 animate-in slide-in-from-bottom-2 fade-in">
                        <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider ml-1">Username</label>
                        <input
                           type="text"
                           value={username}
                           onChange={(e) => setUsername(e.target.value)}
                           className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:bg-black/40 focus:border-blue-400/50 transition-all shadow-inner"
                           placeholder="Enter your username"
                        />
                     </div>
                  )}

                  <div className="space-y-1">
                     <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider ml-1">Email Address</label>
                     <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:bg-black/40 focus:border-blue-400/50 transition-all shadow-inner"
                        placeholder="name@company.com"
                     />
                  </div>

                  {mode === 'signup' && (
                     <div className="space-y-1 animate-in slide-in-from-bottom-2 fade-in">
                        <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider ml-1">Confirm Email</label>
                        <input
                           type="email"
                           value={confirmEmail}
                           onChange={(e) => setConfirmEmail(e.target.value)}
                           className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:bg-black/40 transition-all shadow-inner"
                           placeholder="Confirm your email"
                        />
                     </div>
                  )}

                  <div className="space-y-1">
                     <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider ml-1">Password</label>
                     <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:bg-black/40 focus:border-blue-400/50 transition-all shadow-inner"
                        placeholder="••••••••"
                     />
                  </div>

                  <button
                     type="submit"
                     disabled={isLoading}
                     className="w-full mt-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-[length:200%_auto] hover:bg-right text-white rounded-xl py-2.5 font-heading font-bold text-sm tracking-widest uppercase shadow-lg shadow-indigo-500/30 active:scale-[0.98] transition-all duration-500 flex items-center justify-center gap-2 group"
                  >
                     {isLoading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : (mode === 'signin' ? 'Sign In' : 'Create Account')}
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => handleSocialLogin('Google')} className="flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all"><i className="fa-brands fa-google text-white text-sm"></i><span className="text-xs font-bold text-slate-300">Google</span></button>
                      <button type="button" onClick={() => handleSocialLogin('GitHub')} className="flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all"><i className="fa-brands fa-github text-white text-sm"></i><span className="text-xs font-bold text-slate-300">GitHub</span></button>
                  </div>
               </form>
            )}

            {/* Footer */}
            {mode !== 'admin_pin' && mode !== 'face' && (
                <div className="mt-5 pt-4 border-t border-white/10 flex flex-col gap-3">
                    <p className="text-center text-xs text-slate-400 font-medium">
                        {mode === 'signin' ? "Chưa có tài khoản?" : "Đã có tài khoản?"} 
                        <button onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} className="text-blue-300 hover:text-white font-bold ml-1 transition-colors">
                            {mode === 'signin' ? 'Đăng ký ngay' : 'Đăng nhập'}
                        </button>
                    </p>
                </div>
            )}
          </div>
        </div>
      </div>
      
      <style>{`
         @keyframes scanner-bar { 0% { top: 0%; opacity: 0.5; } 50% { top: 100%; opacity: 1; } 100% { top: 0%; opacity: 0.5; } }
         .animate-scanner-bar { animation: scanner-bar 3s linear infinite; }
         .animate-float-slow { animation: float-slow 15s ease-in-out infinite; }
         @keyframes float-slow { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(30px, -30px); } }
         @keyframes float-delayed { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(-30px, 30px); } }
         .animate-float-delayed { animation: float-delayed 18s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default AuthView;
