import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Smile, 
  MessageCircle, 
  Sprout, 
  ClipboardCheck, 
  Activity, 
  PhoneCall, 
  Home, 
  Sparkles, 
  AlertTriangle, 
  ChevronRight, 
  UserCheck, 
  Info,
  ExternalLink,
  ChevronLeft,
  X
} from 'lucide-react';
import { MoodType, MoodLog, ProblemTree, AssessmentLog } from './types';
import MoodLogSection from './components/MoodLogSection';
import AIFriendChat from './components/AIFriendChat';
import ProblemTreeSection from './components/ProblemTreeSection';
import RelaxationSection from './components/RelaxationSection';
import AssessmentSection from './components/AssessmentSection';
import CreatorDashboard from './components/CreatorDashboard';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // --- SESSION STATE VARIABLES ---
  const [appState, setAppState] = useState<'welcome' | 'profile' | 'main'>('welcome');
  const [userId, setUserId] = useState<string>('');
  const [nickname, setNickname] = useState<string>('');
  const [jobStatus, setJobStatus] = useState<'วัยเรียน/นักศึกษา' | 'วัยทำงาน' | 'คนว่างงาน/มองหางาน' | 'ไม่ระบุ'>('ไม่ระบุ');
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'home' | 'mood' | 'chat' | 'tree' | 'scale' | 'admin'>('home');
  
  // Real-time server cached lists
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [problemTrees, setProblemTrees] = useState<ProblemTree[]>([]);
  const [assessmentLogs, setAssessmentLogs] = useState<AssessmentLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Rotating quote index for daily comfort quotes
  const [quoteIndex, setQuoteIndex] = useState(0);
  const careQuotes = [
    { text: "“คุณมีคุณค่ามากกว่าที่ตัวเองประเมินเสมอนะจ๊ะ... อดทนบากบั่นวันนี้ ดอกไม้พรุ่งนี้จะบานงาม”", author: "ก๊ะฮีลใจ" },
    { text: "“เพราะแท้จริงแล้ว ความลำบากจะมาเคียงคู่กับความง่ายดาย ตราบใดยังมีลมหายใจ อัลลอฮ์ทรงกางทางออกไว้เสมอ”", author: "คัมภีร์อัลกุรอาน" },
    { text: "“วันที่มีพายุฝนถาโถม คือกระบวนการชาร์จน้ำแก่น้ำใต้ดินปัตตานี หัวใจที่อ่อนล้าก็คือเวลาชาร์จพลังงานเช่นกัน”", author: "ความรู้สึกธรรมชาติ" },
    { text: "“ไม่จำเป็นต้องเก่งเหมือนใครคนอื่น ค่อยเด็ดก้าวเดินทีละก้าวตามจังหวะริสกีที่พอใจเถอะค่ะ”", author: "Abang Healjai" }
  ];

  // Dynamic notification card state mimicking true cellular overlays
  const [showNotification, setShowNotification] = useState(true);
  const [emergencyPhoneModal, setEmergencyPhoneModal] = useState(false);

  // Auto-generate random unique user session details upon boot up
  useEffect(() => {
    const randomId = 'u_' + Math.random().toString(36).substring(2, 9);
    setUserId(randomId);
    
    // Cycle supportive quotes every 7 seconds
    const quoteTimer = setInterval(() => {
      setQuoteIndex(prev => (prev + 1) % careQuotes.length);
    }, 7000);

    // Initial backend fetch
    fetchInitialLogsData();

    return () => clearInterval(quoteTimer);
  }, []);

  const fetchInitialLogsData = async () => {
    setIsLoading(true);
    try {
      const paths = ['moods', 'problems', 'assessments'];
      const [moodRes, probRes, assessRes] = await Promise.all(
        paths.map(p => fetch(`/api/${p}`).then(r => r.json()))
      );
      if (Array.isArray(moodRes)) setMoodLogs(moodRes);
      if (Array.isArray(probRes)) setProblemTrees(probRes);
      if (Array.isArray(assessRes)) setAssessmentLogs(assessRes);
    } catch (e) {
      console.warn("Could not query server backend, using mock client data fallback", e);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch metrics endpoint specifically requested for Real-time counselor dashboard
  const handleFetchStats = async () => {
    const res = await fetch('/api/admin/stats');
    if (!res.ok) throw new Error("Could not retrieve statistics database");
    return res.json();
  };


  // --- PERSISTENCE MUTATIONS SUBMITTING TO CLOUD SERVER API ---
  const handleAddMood = async (mood: MoodType, note: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/moods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          username: nickname || 'เพื่อนผู้รักความผ่อนคลาย',
          mood,
          note
        })
      });
      if (res.ok) {
        const newLog = await res.json();
        setMoodLogs(prev => [newLog, ...prev]);
      }
    } catch (e) {
      console.error("Backend error logging state:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddProblemTree = async (
    category: 'การเรียน' | 'การเงิน' | 'ความสัมพันธ์' | 'ความเครียดสะสม',
    problem: string,
    roots: string,
    effects: string
  ) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/problems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          category,
          problemStatement: problem,
          rootCauses: roots,
          effects
        })
      });
      if (res.ok) {
        const newTree = await res.json();
        setProblemTrees(prev => [newTree, ...prev]);
      }
    } catch (e) {
      console.error("Backend error saving tree:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAssessment = async (
    type: '2Q' | '9Q' | '8Q' | 'ST-5',
    score: number,
    resultStatus: string,
    answers: string
  ) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          username: nickname || 'ผู้ส่องสว่างดวงใจ',
          assessmentType: type,
          score,
          resultStatus,
          fullAnswers: answers
        })
      });
      if (res.ok) {
        const newAs = await res.json();
        setAssessmentLogs(prev => [newAs, ...prev]);
      }
    } catch (e) {
      console.error("Backend error saving clinical test:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessageToAI = async (text: string) => {
    const currentMoodText = moodLogs.length > 0 ? moodLogs[0].mood : null;
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ sender: 'user', text }],
        userProfile: {
          jobStatus: jobStatus,
          currentMood: currentMoodText
        }
      })
    });
    if (!res.ok) throw new Error("Could not pipe to AI proxy");
    const data = await res.json();
    return data.reply;
  };


  // --- MAIN FRONTEND RENDERING ---
  return (
    <div className="min-h-screen bg-gradient-to-tr from-sky-100 via-[#fdfbf7] to-emerald-50 text-slate-800 flex items-center justify-center p-0 md:p-6 select-none" id="main-global-canvas">
      
      {/* Decorative Southern Thailand Atmosphere vector shapes behind the phone frame on desktop screens */}
      <div className="absolute top-10 left-10 text-[100px] opacity-15 select-none pointer-events-none hidden lg:block">☁️</div>
      <div className="absolute bottom-10 right-10 text-[130px] opacity-10 select-none pointer-events-none hidden lg:block">🌴</div>
      <div className="absolute top-1/3 right-12 text-[100px] opacity-10 select-none pointer-events-none hidden lg:block">🌊</div>

      {/* Primary emulated chassis shell design (mocking cohesive high fidelity dribbble workspace) */}
      <div className="w-full max-w-[420px] min-h-screen md:min-h-[812px] md:max-h-[840px] bg-[#fafaf8] md:rounded-[48px] shadow-2xl md:border-[10px] border-slate-900/90 overflow-hidden flex flex-col justify-between relative" id="mobile-mockup-frame">
        
        {/* Dynamic Mobile top notch & battery indicators */}
        <div className="bg-slate-900 h-6 w-full px-5 py-1 text-[10px] text-zinc-400 font-mono flex justify-between items-center z-50 select-none md:flex" id="phone-notch-header">
          <span>08:42</span>
          <div className="w-20 bg-slate-800 h-3 rounded-full mx-auto hidden md:block" /> {/** Speaker notch */}
          <div className="flex items-center gap-1">
            <span>LIVE SYNC</span>
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
          </div>
        </div>

        {/* --- SCENE SPLITTER PANEL --- */}
        <div className="flex-1 overflow-y-auto custom-scroll flex flex-col" id="internal-viewport">
          
          <AnimatePresence mode="wait">
            
            {/* VIEW A: THE WELCOME SPLASH PAGE */}
            {appState === 'welcome' && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col justify-between p-6 bg-gradient-to-b from-teal-50/50 via-[#fdfcf7] to-amber-50/30 text-center relative overflow-hidden"
                id="view-splash"
              >
                {/* Floating soft sun/cloudey graphics */}
                <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-amber-100/50 filter blur-xl animate-soft-pulse" />
                <div className="absolute 1/2 -left-12 w-28 h-28 rounded-full bg-emerald-100/40 filter blur-lg" />

                <div className="space-y-4 pt-12">
                  <div className="inline-flex items-center gap-1 bg-teal-500/10 text-emerald-800 px-3 py-1 rounded-full text-[11px] font-bold border border-teal-500/10 animate-soft-pulse">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>แอปสุขภาพจิตมุสลิมทักษิณ</span>
                  </div>
                  
                  {/* Elegant typography logo and subhead */}
                  <div className="space-y-1">
                    <h1 className="text-4xl font-black text-emerald-950 tracking-tight font-sans">
                      ฮีลใจ <span className="text-teal-500">Healjai</span>
                    </h1>
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold font-mono">
                      Safe Space for Southern Hearts
                    </p>
                  </div>
                </div>

                {/* Main cozy Muslim Teenager calming illustration */}
                <div className="relative my-6 flex items-center justify-center" id="illustration-box-landing">
                  <div className="w-44 h-44 rounded-full bg-gradient-to-tr from-teal-300/30 via-cream to-amber-200/20 absolute -z-10 animate-soft-pulse" />
                  
                  {/* Detailed CSS custom cute minimalist illustration vector */}
                  <svg className="w-40 h-40 text-emerald-800" viewBox="0 0 100 100" fill="none">
                    {/* Sand hill background */}
                    <path d="M10,90 Q50,75 90,90 L90,100 L10,100 Z" fill="#fef3c7" />
                    {/* Clouds */}
                    <path d="M20,30 Q30,20 40,30 Q50,20 60,30 Q70,25 75,35 L15,35 Z" fill="#e0f2fe" opacity="0.6" />
                    {/* Muslim Teenager Girl sitting peacefully */}
                    {/* Hijab/Shawl shroud */}
                    <path d="M35,62 Q50,42 65,62 Q70,75 68,90 L32,90 Q30,75 35,62 Z" fill="#93c5fd" /> {/** Light blue pastel hijab */}
                    {/* Face */}
                    <ellipse cx="50" cy="62" rx="11" ry="12" fill="#fed7aa" />
                    {/* Soft blushes and eyes */}
                    <circle cx="46" cy="62" r="1" fill="#ea580c" />
                    <circle cx="54" cy="62" r="1" fill="#ea580c" />
                    <circle cx="45" cy="65" r="1.5" fill="#f87171" opacity="0.7" />
                    <circle cx="55" cy="65" r="1.5" fill="#f87171" opacity="0.7" />
                    {/* Inner cap */}
                    <path d="M42,55 Q50,51 58,55 Q56,50 44,50 Z" fill="#fbcfe8" />
                    {/* Hands praying or resting on lap holding little sprout */}
                    <path d="M44,82 Q50,85 56,82" stroke="#ea580c" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M50,82 L50,76" stroke="#059669" strokeWidth="2.5" /> {/** Sprout trunk */}
                    <path d="M50,76 Q55,73 57,75 Q52,78 50,82 Z" fill="#34d399" /> {/** Little cute leaf */}
                  </svg>
                </div>

                {/* Thai Welcome Core statement requested */}
                <div className="space-y-4 px-3" id="welcome-thai-text">
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-bold text-slate-800 font-sans">
                      อัสสาลามูอาลัยกุม 🌿
                    </h2>
                    <p className="text-xs text-slate-500 leading-relaxed font-sans max-w-[280px] mx-auto">
                      ยินดีต้อนรับสู่พื้นที่ปลอดภัยของคุณ <br />
                      <strong>ที่นี่ไม่มีการตัดสิน</strong> <br />
                      คุณสามารถเล่าเรื่องราวและความรู้สึกได้อย่างสบายใจ
                    </p>
                  </div>

                  <button
                    id="btn-start-app"
                    onClick={() => setAppState('profile')}
                    className="w-full py-4 px-6 bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-semibold text-sm rounded-2xl shadow-md hover:shadow-lg hover:brightness-105 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>เริ่มต้นใช้งาน</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-[10px] text-slate-400 pt-4 font-sans font-medium">
                  สนับสนุนสุขภาวะโดยภาคีสุขวิทยา Healjai ทักษิณ 🤲
                </div>
              </motion.div>
            )}

            {/* VIEW B: USER PROFILE CUSTOMIZER SETTINGS (studying/working/unemployed) */}
            {appState === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 p-6 flex flex-col justify-between bg-[#fafaf8] font-sans"
                id="view-profile"
              >
                <div className="space-y-5 pt-8">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black tracking-widest text-emerald-800 uppercase font-mono">ขั้นตอนสุดท้าย</span>
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                       ตั้งสมุดลงทะเบียนดวงใจ
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      ข้อมูลส่วนตัวของคุณจะถูกปกปิดเป็นความลับโดยสมบูรณ์ เพื่อความปลอดภัยและออกแบบความสุขที่คุณคู่ควรจ้ะ
                    </p>
                  </div>

                  {/* Nickname Input field */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600" id="profile-nick-label">
                      ชื่อเล่นหรือนามสมมุติ (Nickname in safe space)
                    </label>
                    <input
                      id="profile-nickname-input"
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="เช่น: น้องอามีน, นูรีน, แบมิน ปัตตานี..."
                      className="w-full p-3.5 text-xs rounded-2xl border border-teal-100 bg-teal-50/20 focus:bg-white outline-none focus:ring-2 focus:ring-teal-200 transition-all font-sans font-medium"
                      required
                    />
                  </div>

                  {/* Demographic Status requested explicitly */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-600" id="profile-job-label">
                     สถานการณ์ด้านการศึกษาหรือการทำงานช่วงนี้ของคุณคืออะไรจ๊ะ?
                    </label>
                    
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { val: 'วัยเรียน/นักศึกษา', desc: '🏫 กำลังเรียน (ประถม, มัธยม, ปณาะ, หรือมหาวิทยาลัย)' },
                        { val: 'วัยทำงาน', desc: '💼 กำลังทำงาน (พนักงาน, ค้าขาย, ข้าราชการ, สตาร์ทอัพ)' },
                        { val: 'คนว่างงาน/มองหางาน', desc: '💸 ว่างงาน (พึ่งเรียนจบ, มองหาธุรกิจใหม่, หรือกำลังหางาน)' },
                        { val: 'ไม่ระบุ', desc: '🍂 อื่นๆ (ไม่ได้ต้องการระบุในชุมชน)' }
                      ].map((item) => {
                        const active = jobStatus === item.val;
                        return (
                          <button
                            key={item.val}
                            type="button"
                            id={`profile-status-${item.val}`}
                            onClick={() => setJobStatus(item.val as any)}
                            className={`p-3 text-xs text-left rounded-xl transition-all border cursor-pointer ${
                              active
                                ? 'border-teal-500 bg-teal-100/20 text-teal-900 shadow-xs'
                                : 'border-slate-100 hover:border-teal-100/40 bg-white hover:bg-slate-50'
                            }`}
                          >
                            <span className="font-semibold">{item.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Enter major app area */}
                <div className="space-y-3">
                  <button
                    id="profile-welcome-submit"
                    onClick={() => setAppState('main')}
                    disabled={!nickname.trim()}
                    className="w-full py-4 bg-teal-500 hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-2xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>เข้าสู่ศูนย์รักษาใจ Healjai</span>
                  </button>

                  <button
                    id="profile-back"
                    onClick={() => setAppState('welcome')}
                    className="w-full py-2 text-slate-400 text-xs text-center cursor-pointer hover:underline"
                  >
                    ย้อนกลับไปหน้าแรก
                  </button>
                </div>
              </motion.div>
            )}

            {/* VIEW C: MAIN APPLICATION PANEL WITH DYNAMIC TAB SECTIONS */}
            {appState === 'main' && (
              <motion.div
                key="main"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col bg-[#FAF7F0]/40 justify-between relative"
                id="view-main-app"
              >
                {/* Scrollable View Area depending on tab selected */}
                <div className="p-4 flex-1 space-y-4">
                  
                  {/* TAB 1: HOME PAGE ROUTER */}
                  {activeTab === 'home' && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4 font-sans"
                      id="home-view-container"
                    >
                      {/* Real-time sync notification banner element explicitly requested */}
                      {showNotification && (
                        <div className="bg-sky-500 text-white rounded-3xl p-4 shadow-sm relative overflow-hidden" id="notification-care-card">
                          <button
                            id="btn-close-notification"
                            onClick={() => setShowNotification(false)}
                            className="absolute top-2 right-2 text-white/70 hover:text-white"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          
                          <div className="flex gap-2.5 items-start">
                            <span className="text-xl">💙</span>
                            <div className="space-y-1">
                              <h5 className="font-bold text-xs">วันนี้เหนื่อยไหมคนแปลกหน้า? 💙</h5>
                              <p className="text-[10px] text-sky-50 leading-relaxed font-sans">
                                ละทิ้งภารกิจ ความคาดหวังภายนอก แล้วมาหลบพักใจเสพความอบอุ่นตรงนี้สักชั่วยามเถอะนะคะ ลมหายใจของคุณยังมีค่าเสมอน๊าจ๊ะ
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Sliding/Rotating Solace quotes billboard requested */}
                      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 border border-teal-50 space-y-2 relative shadow-xs">
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold uppercase">
                          ถ้อยคำฮีลใจจากก๊ะคัดเลือก 🤲
                        </span>
                        
                        <div className="space-y-1 text-slate-700 min-h-[50px] flex flex-col justify-center">
                          <p className="text-xs font-semibold leading-relaxed transition-all duration-500 animate-soft-pulse italic text-emerald-950 font-sans">
                            {careQuotes[quoteIndex].text}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono text-right block">
                            — โดย {careQuotes[quoteIndex].author}
                          </span>
                        </div>
                      </div>

                      {/* Quick access to sub stations layout */}
                      <div className="grid grid-cols-2 gap-3" id="home-sub-panel-grid">
                        
                        <button
                          id="home-goto-chat"
                          onClick={() => setActiveTab('chat')}
                          className="p-4 bg-white/90 hover:bg-white rounded-2xl border border-teal-100 text-left space-y-1 transition-all cursor-pointer shadow-xs active:scale-98"
                        >
                          <span className="text-2xl">🧕</span>
                          <h4 className="text-xs font-bold text-slate-800">เพื่อนคุย AI (Kak Healjai)</h4>
                          <p className="text-[9px] text-slate-400">ระบายเรื่องราวปัญหา อัลลอฮ์คอยปัดเป่าตลอดวัน</p>
                        </button>

                        <button
                          id="home-goto-scale"
                          onClick={() => setActiveTab('scale')}
                          className="p-4 bg-white/90 hover:bg-white rounded-2xl border border-teal-100 text-left space-y-1 transition-all cursor-pointer shadow-xs active:scale-98"
                        >
                          <span className="text-2xl">📋</span>
                          <h4 className="text-xs font-bold text-slate-800">ประเมินสุขภาพจิต</h4>
                          <p className="text-[9px] text-slate-400">คัดกรอง 2Q, 9Q, 8Q, ST-5 ความเครียดและโรคกายกวนใจ</p>
                        </button>
                      </div>

                      {/* Relaxation Sandbox panel */}
                      <div className="border border-teal-100/70 rounded-3xl p-1 bg-white/45">
                        <RelaxationSection />
                      </div>

                      {/* --- MINIMALIST WEEKLY MOOD SUMMARY GRAPH (D3/SVG) --- */}
                      <div className="bg-white/90 rounded-3xl p-5 border border-teal-100 space-y-3 font-sans shadow-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-600 block">กราฟบันทึกพลังชีวิตรายสัปดาห์ (Minimalist Timeline)</span>
                          <span className="text-[9px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                            Weekly Mood Graph
                          </span>
                        </div>

                        {/* Cute CSS custom graph vector indicating trend of youth logs */}
                        <div className="p-3 bg-stone-50 rounded-2xl border border-dashed border-teal-100 relative h-32 flex flex-col justify-end" id="mood-graph">
                          
                          {/* Y-axis helpers */}
                          <div className="absolute top-2 left-2 text-[8px] text-stone-400 font-sans">ระดับสุขใจสูงสุด ☀️</div>
                          <div className="absolute bottom-2 left-2 text-[8px] text-stone-400 font-sans">ระดับเครียดพัดผ่าน 🌧️</div>

                          {/* SVG Minimalist Path Graph */}
                          <svg className="w-full h-24 overflow-visible text-teal-500" viewBox="0 0 340 100">
                            {/* Grid lines */}
                            <line x1="0" y1="20" x2="340" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                            <line x1="0" y1="50" x2="340" y2="50" stroke="#f1f5f9" strokeWidth="1" />
                            <line x1="0" y1="80" x2="340" y2="80" stroke="#f1f5f9" strokeWidth="1" strokeWidth="1.5" strokeDasharray="3,3" />

                            {/* Beautiful smooth bezier curve trendline of depression recovery */}
                            <path
                              d="M 10 70 Q 60 85 110 50 T 210 20 T 310 35"
                              fill="none"
                              stroke="url(#tealGradient)"
                              strokeWidth="45"
                              strokeWidth="5"
                              strokeLinecap="round"
                            />

                            {/* Dots and Labels */}
                            <circle cx="10" cy="70" r="4.5" fill="#f87171" stroke="#ffffff" strokeWidth="1.5" />
                            <circle cx="110" cy="50" r="4.5" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
                            <circle cx="210" cy="20" r="4.5" fill="#34d399" stroke="#ffffff" strokeWidth="1.5" />
                            <circle cx="310" cy="35" r="4.5" fill="#60a5fa" stroke="#ffffff" strokeWidth="1.5" />

                            {/* Linear Gradient for styling */}
                            <defs>
                              <linearGradient id="tealGradient" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#f87171" />
                                <stop offset="50%" stopColor="#fbbf24" />
                                <stop offset="80%" stopColor="#34d399" />
                                <stop offset="100%" stopColor="#60a5fa" />
                              </linearGradient>
                            </defs>
                          </svg>

                          <div className="flex justify-between text-[9px] text-stone-400 mt-2 border-t border-slate-100 pt-1 font-mono">
                            <span>วันจันทร์ (จม)</span>
                            <span>วันพุธ (สลาย)</span>
                            <span>วันศุกร์ (ละหมาด)</span>
                            <span>วันนี้ (อาทิตย์)</span>
                          </div>
                        </div>

                        <div className="text-[10px] text-stone-500 font-sans italic text-center">
                          🩺 เส้นกราฟฟอร์มโค้งขึ้นแปลว่าภาวะจิตดีใจกำลังสะสะสลายความกวนตัวอย่างสวยงาม !
                        </div>
                      </div>

                      {/* --- PERSISTENT DANGER EMERGENCY BUTTON --- */}
                      <div className="pt-2">
                        <button
                          id="btn-emergency-hotline"
                          onClick={() => setEmergencyPhoneModal(true)}
                          className="w-full py-4 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-2xl border border-rose-200 transition-all cursor-pointer flex items-center justify-center gap-2 animate-soft-pulse"
                        >
                          <PhoneCall className="w-4 h-4 text-rose-500 animate-bounce" />
                          <span>โทรสายด่วนสุขภาพจิต 1323 ฟรี 24 ชั่วโมง</span>
                        </button>
                      </div>

                    </motion.div>
                  )}

                  {/* TAB 2: DAILY MOOD CHECKIN DIARY */}
                  {activeTab === 'mood' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      id="view-mood-tab"
                    >
                      <MoodLogSection
                        userId={userId}
                        username={nickname}
                        moodLogs={moodLogs}
                        onAddMood={handleAddMood}
                        isLoading={isLoading}
                      />
                    </motion.div>
                  )}

                  {/* TAB 3: EMPATHETIC CHAT BOT WITH KAK HEALJAI */}
                  {activeTab === 'chat' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      id="view-chat-tab"
                    >
                      <AIFriendChat
                        userId={userId}
                        username={nickname}
                        currentMood={moodLogs.length > 0 ? moodLogs[0].mood : null}
                        jobStatus={jobStatus}
                        onSendMessage={handleSendMessageToAI}
                      />
                    </motion.div>
                  )}

                  {/* TAB 4: MAPPED COGNITIVE PROBLEM TREE */}
                  {activeTab === 'tree' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      id="view-tree-tab"
                    >
                      <ProblemTreeSection
                        userId={userId}
                        problemTrees={problemTrees}
                        onAddProblemTree={handleAddProblemTree}
                        isLoading={isLoading}
                      />
                    </motion.div>
                  )}

                  {/* TAB 5: MOPH / WHO CLINICAL SCALE SURVEY SCHEMATICS */}
                  {activeTab === 'scale' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      id="view-scale-tab"
                    >
                      <AssessmentSection
                        userId={userId}
                        username={nickname}
                        onAddAssessment={handleAddAssessment}
                        isLoading={isLoading}
                      />
                    </motion.div>
                  )}

                  {/* TAB 6: DEVELOPER / CREATOR BACKEND LOG METRIC STATS */}
                  {activeTab === 'admin' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      id="view-admin-dashboard"
                    >
                      <CreatorDashboard onFetchStats={handleFetchStats} />
                    </motion.div>
                  )}

                </div>

                {/* --- MOCK COMPACT BOTTOM NAVIGATION BAR --- */}
                <div className="bg-white/95 border-t border-teal-100 p-2 py-3 grid grid-cols-6 gap-0 text-center select-none z-40 rounded-b-none" id="bottom-bar-navigation">
                  
                  <button
                    id="nav-tab-home"
                    onClick={() => setActiveTab('home')}
                    className={`flex flex-col items-center justify-center cursor-pointer ${
                      activeTab === 'home' ? 'text-teal-600 scale-105' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Home className="w-4 h-4" />
                    <span className="text-[8px] font-bold mt-1 font-sans">บำบัด</span>
                  </button>

                  <button
                    id="nav-tab-mood"
                    onClick={() => setActiveTab('mood')}
                    className={`flex flex-col items-center justify-center cursor-pointer ${
                      activeTab === 'mood' ? 'text-teal-600 scale-105' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Smile className="w-4 h-4" />
                    <span className="text-[8px] font-bold mt-1 font-sans">สมุดใจ</span>
                  </button>

                  <button
                    id="nav-tab-chat"
                    onClick={() => setActiveTab('chat')}
                    className={`flex flex-col items-center justify-center cursor-pointer ${
                      activeTab === 'chat' ? 'text-teal-600 scale-105' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span className="text-[8px] font-bold mt-1 font-sans">คุย AI</span>
                  </button>

                  <button
                    id="nav-tab-tree"
                    onClick={() => setActiveTab('tree')}
                    className={`flex flex-col items-center justify-center cursor-pointer ${
                      activeTab === 'tree' ? 'text-teal-600 scale-105' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Sprout className="w-4 h-4" />
                    <span className="text-[8px] font-bold mt-1 font-sans">ต้นไม้</span>
                  </button>

                  <button
                    id="nav-tab-scale"
                    onClick={() => setActiveTab('scale')}
                    className={`flex flex-col items-center justify-center cursor-pointer ${
                      activeTab === 'scale' ? 'text-teal-600 scale-105' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span className="text-[8px] font-bold mt-1 font-sans">สแกน</span>
                  </button>

                  <button
                    id="nav-tab-admin"
                    onClick={() => setActiveTab('admin')}
                    className={`flex flex-col items-center justify-center cursor-pointer ${
                      activeTab === 'admin' ? 'text-emerald-700 scale-105 bg-emerald-50 rounded-xl p-1 border border-emerald-200' : 'text-amber-700/80 hover:text-amber-800'
                    }`}
                  >
                    <Activity className="w-4 h-4" />
                    <span className="text-[8px] font-bold font-sans">ผู้สร้าง</span>
                  </button>

                </div>

              </motion.div>
            )}

          </AnimatePresence>

        </div>

        {/* Dynamic Mobile footer home sweep indicator */}
        <div className="bg-slate-100 h-4 w-full flex items-center justify-center z-50 select-none hidden md:flex">
          <div className="w-24 bg-slate-400/55 h-1 rounded-full" /> {/** Swipe line */}
        </div>

      </div>

      {/* --- FLOATING DIALCONFIRM DIALOG OVERLAY --- */}
      {emergencyPhoneModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50" id="dialog-overlay-telephony">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-[320px] bg-white rounded-3xl p-6 space-y-4 border border-rose-100 shadow-xl font-sans"
          >
            <div className="flex justify-center text-3xl">
              🚨
            </div>
            
            <div className="text-center space-y-1">
              <h4 className="font-bold text-xs text-rose-950">กำลังประสานงานทางออกความปลอดภัย</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                ระบบจะจำลองเปิดปุ่มสายโทรด่วน หรือส่งคลื่นสัญญาณมือถือไปยัง สายด่วนสุขภาพจิต กระทรวงสาธารณสุขไทย <strong>1323</strong> โทรฟรีคุยฟรีตลอด 24 ชม.
              </p>
            </div>

            <div className="space-y-2">
              <a
                href="tel:1323"
                id="btn-call-1323-direct"
                onClick={() => setEmergencyPhoneModal(false)}
                className="w-full py-3 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all shadow-sm"
              >
                <span>กดโทรตอนนี้ (Call 1323)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                id="btn-cancel-call-emergency"
                onClick={() => setEmergencyPhoneModal(false)}
                className="w-full py-2 bg-stone-100 hover:bg-stone-200 text-slate-600 font-semibold text-[10px] rounded-xl cursor-pointer"
              >
                ย้อนลับมาล้างใจสงบผ่อนคลายกับแอปต่อ
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
