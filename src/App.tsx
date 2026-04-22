import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Settings, 
  MessageCircle, 
  Sparkles, 
  Send, 
  User, 
  ArrowLeft,
  Calendar,
  BookOpen,
  ClipboardList
} from 'lucide-react';
import { generateDodamResponse, summarizeConversation } from './lib/gemini';
import { cn } from './lib/utils';
import ReactMarkdown from 'react-markdown';

type Role = 'user' | 'model';

interface Message {
  role: Role;
  text: string;
}

export default function App() {
  const [view, setView] = useState<'home' | 'teacher' | 'student-setup' | 'chat' | 'summary'>('home');
  const [theme, setTheme] = useState('오늘 기분은 어때?');
  const [studentName, setStudentName] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [summary, setSummary] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await generateDodamResponse(theme, studentName, [...messages, userMessage]);
      if (response) {
        setMessages(prev => [...prev, { role: 'model', text: response }]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "미안해, 잠시 생각 중이야. 다시 말해줄래?" }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFinishChat = async () => {
    setView('summary');
    setIsTyping(true);
    try {
      const result = await summarizeConversation(theme, studentName, messages);
      setSummary(result || "요약을 가져오지 못했어요.");
    } catch (error) {
      setSummary("요약 중 오류가 발생했습니다.");
    } finally {
      setIsTyping(false);
    }
  };

  const resetAll = () => {
    setView('home');
    setMessages([]);
    setStudentName('');
    setSummary('');
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-sans selection:bg-brand-yellow/30 selection:text-brand-text">
      <main className="relative max-w-4xl mx-auto px-4 py-8 h-screen flex flex-col">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col items-center justify-center space-y-12"
            >
              <div className="text-center space-y-4">
                <motion.div 
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="inline-block p-6 bg-brand-yellow rounded-3xl mb-4 shadow-md"
                >
                  <span className="text-5xl">🍎</span>
                </motion.div>
                <h1 className="text-5xl font-bold tracking-tight text-brand-text">마음튼튼 AI 상담소</h1>
                <p className="text-xl text-gray-500 font-medium">따뜻한 대화가 시작되는 공간</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full max-w-2xl">
                <button 
                  onClick={() => setView('teacher')}
                  className="group p-8 bg-white border-2 border-blue-50 rounded-[32px] hover:border-brand-blue transition-all text-left shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-100 transition-colors">
                    <Settings className="text-brand-blue w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">선생님 공간</h3>
                  <p className="text-sm text-gray-500 leading-relaxed font-medium">상담 주제를 설정하고 리포트를 확인합니다.</p>
                </button>

                <button 
                  onClick={() => setView('student-setup')}
                  className="group p-8 bg-white border-2 border-blue-50 rounded-[32px] hover:border-brand-blue transition-all text-left shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-100 transition-colors">
                    <Sparkles className="text-green-600 w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">학생 대화방</h3>
                  <p className="text-sm text-gray-500 leading-relaxed font-medium">도담 선생님과 즐겁게 대화해요.</p>
                </button>
              </div>
            </motion.div>
          )}

          {view === 'teacher' && (
            <motion.div 
              key="teacher"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button onClick={() => setView('home')} className="p-3 bg-white hover:bg-gray-50 rounded-full transition-colors shadow-sm"><ArrowLeft /></button>
                  <h2 className="text-3xl font-bold">상담 설정</h2>
                </div>
              </div>

              <div className="bg-white p-10 rounded-[40px] shadow-lg border-4 border-white space-y-8">
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-[0.2em] px-2 text-center sm:text-left">오늘의 상담 주제</label>
                  <input 
                    type="text" 
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    className="w-full text-2xl font-bold p-6 bg-blue-50/50 border-2 border-transparent focus:border-brand-blue rounded-3xl focus:outline-none transition-all placeholder:text-gray-300"
                    placeholder="주제를 입력해주세요"
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {['오늘 기분은 어때?', '나의 꿈 이야기', '요즘 고민이 있어', '학교 생활 어때?', '친구와 사이좋게'].map(t => (
                    <button 
                      key={t}
                      onClick={() => setTheme(t)}
                      className={cn(
                        "p-5 rounded-2xl border-2 text-lg font-semibold transition-all flex items-center gap-3",
                        theme === t ? "bg-white border-brand-blue text-brand-blue shadow-md" : "bg-gray-50 border-transparent text-gray-400 hover:border-gray-200"
                      )}
                    >
                      <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm bg-blue-100">📅</span>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-brand-yellow rounded-3xl p-6 shadow-sm border-b-4 border-yellow-500">
                <p className="text-sm text-yellow-900 font-bold leading-relaxed">
                  💡 팁: 학생들에게 친숙한 주제를 정해주시면 더 진솔한 대화가 가능합니다!
                </p>
              </div>

              <button 
                onClick={() => setView('home')}
                className="w-full py-5 bg-brand-blue text-white font-bold text-xl rounded-3xl hover:bg-blue-600 transition-all shadow-lg active:scale-[0.98]"
              >
                설정 완료
              </button>
            </motion.div>
          )}

          {view === 'student-setup' && (
            <motion.div 
              key="student-setup"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex-1 flex flex-col justify-center items-center space-y-10"
            >
              <div className="w-24 h-24 bg-brand-yellow rounded-[32px] flex items-center justify-center shadow-md -rotate-3 hover:rotate-0 transition-transform">
                <User className="w-12 h-12 text-brand-text" />
              </div>
              <div className="text-center space-y-3">
                <h2 className="text-4xl font-bold">안녕! 네 이름이 뭐야?</h2>
                <p className="text-gray-500 font-medium">토리와 대화하기 전에 이름을 알려줘!</p>
              </div>
              <div className="w-full max-w-sm space-y-6">
                <input 
                  type="text" 
                  autoFocus
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && studentName && setView('chat')}
                  className="w-full p-6 text-center text-4xl font-bold bg-white rounded-3xl border-2 border-gray-100 focus:border-brand-blue text-brand-text placeholder:text-gray-200 focus:outline-none transition-all shadow-sm"
                  placeholder="이름"
                />
                <button 
                  disabled={!studentName}
                  onClick={() => setView('chat')}
                  className="w-full py-6 bg-brand-blue text-white font-bold text-xl rounded-2xl hover:bg-blue-600 disabled:bg-gray-200 transition-all shadow-lg active:scale-95"
                >
                  시작하기 🚀
                </button>
              </div>
            </motion.div>
          )}

          {view === 'chat' && (
            <motion.div 
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col h-full overflow-hidden bg-white rounded-[40px] shadow-2xl border-4 border-white"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 bg-brand-blue">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-3xl shadow-inner">
                    🤖
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-xl">마음봇 토리</h3>
                    <p className="text-blue-100 text-[10px] uppercase tracking-widest font-bold">Consultation Active</p>
                  </div>
                </div>
                <button 
                  onClick={handleFinishChat}
                  className="px-5 py-2.5 bg-white/20 text-white text-sm font-bold rounded-full hover:bg-white/30 transition-colors backdrop-blur-sm"
                >
                  기록 저장 및 종료
                </button>
              </div>

              {/* Chat Area */}
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth bg-white"
              >
                {messages.length === 0 && (
                  <div className="flex justify-center py-10">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-blue-50 p-8 rounded-[32px] text-center max-w-sm border border-blue-100"
                    >
                      <p className="text-xl font-bold text-brand-blue mb-2 italic">"{theme}"</p>
                      <p className="text-lg font-medium text-gray-700">안녕 {studentName}!<br/>오늘 선생님이랑 신나게 대화해볼까?</p>
                    </motion.div>
                  </div>
                )}
                
                {messages.map((msg, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "flex gap-4 max-w-[85%]",
                      msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                    )}
                  >
                    {! (msg.role === 'user') && (
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center text-xl shadow-sm">
                        🤖
                      </div>
                    )}
                    <div className={cn(
                      "px-6 py-4 rounded-[28px] shadow-sm text-lg leading-relaxed",
                      msg.role === 'user' 
                        ? "bg-brand-blue text-white bubble-user" 
                        : "bg-gray-100 text-brand-text bubble-bot"
                    )}>
                      {msg.role === 'model' ? (
                        <div className="prose prose-lg prose-slate max-w-none">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      )}
                    </div>
                  </motion.div>
                ))}
                
                {isTyping && (
                  <div className="flex gap-2 p-5 bg-gray-50 w-24 rounded-full border border-gray-100">
                    <div className="w-2.5 h-2.5 bg-brand-blue rounded-full animate-bounce" />
                    <div className="w-2.5 h-2.5 bg-brand-blue rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-2.5 h-2.5 bg-brand-blue rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                )}
              </div>

              {/* Input Area */}
              <div className="p-6 bg-gray-50 border-t border-gray-100">
                <div className="relative">
                  <input 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="여기에 마음을 적어주세요..."
                    className="w-full p-6 pr-20 bg-white border-2 border-gray-200 rounded-[30px] focus:outline-none focus:border-brand-blue transition-all font-bold text-lg shadow-sm"
                  />
                  <button 
                    onClick={handleSendMessage}
                    disabled={!input.trim() || isTyping}
                    className="absolute right-3 top-3 w-14 h-14 bg-brand-red text-white rounded-2xl transition-all hover:brightness-110 disabled:bg-gray-200 active:scale-90 flex items-center justify-center shadow-lg"
                  >
                    <span className="text-2xl">🚀</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'summary' && (
            <motion.div 
              key="summary"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-4">
                <div className="inline-block p-6 bg-white rounded-[32px] shadow-md border-b-4 border-gray-100">
                  <ClipboardList className="text-brand-blue w-10 h-10" />
                </div>
                <h2 className="text-4xl font-bold text-brand-text mb-2 tracking-tight">{studentName} 학생 상담 결과</h2>
                <div className="bg-brand-blue/10 px-6 py-2 rounded-full inline-block">
                  <span className="text-brand-blue font-bold text-sm tracking-widest uppercase">Secret Teacher Report</span>
                </div>
              </div>

              <div className="bg-white p-10 rounded-[48px] shadow-xl border-t-8 border-brand-blue min-h-[300px]">
                {isTyping ? (
                  <div className="flex flex-col items-center justify-center p-20 space-y-6">
                    <div className="w-12 h-12 border-4 border-brand-blue border-t-transparent rounded-full animate-spin" />
                    <p className="text-xl font-bold text-gray-400">데이터를 분석하고 있습니다...</p>
                  </div>
                ) : (
                  <div className="prose prose-xl prose-slate max-w-none prose-p:leading-relaxed prose-strong:text-brand-blue">
                    <ReactMarkdown>{summary}</ReactMarkdown>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-[32px] p-8 shadow-sm flex flex-col sm:flex-row gap-6 border-2 border-gray-100">
                <button 
                  onClick={resetAll}
                  className="flex-1 py-6 bg-brand-text text-white font-bold text-xl rounded-2xl shadow-xl hover:brightness-125 transition-all"
                >
                  기록 종료 및 서버 초기화
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
