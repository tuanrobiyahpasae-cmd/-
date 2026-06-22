import React, { useState } from 'react';
import { GitFork, Sprout, AlertCircle, Sparkles, HelpCircle, Flame, Plus, Check } from 'lucide-react';
import { ProblemTree } from '../types';
import { motion } from 'motion/react';

interface ProblemTreeSectionProps {
  userId: string;
  problemTrees: ProblemTree[];
  onAddProblemTree: (
    category: 'การเรียน' | 'การเงิน' | 'ความสัมพันธ์' | 'ความเครียดสะสม',
    problem: string,
    roots: string,
    effects: string
  ) => Promise<void>;
  isLoading: boolean;
}

export default function ProblemTreeSection({
  userId,
  problemTrees,
  onAddProblemTree,
  isLoading
}: ProblemTreeSectionProps) {
  const [category, setCategory] = useState<'การเรียน' | 'การเงิน' | 'ความสัมพันธ์' | 'ความเครียดสะสม'>('การเรียน');
  const [problem, setProblem] = useState('');
  const [roots, setRoots] = useState('');
  const [effects, setEffects] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'create' | 'forest'>('create');

  const categories = [
    { value: 'การเรียน', label: '📚 การเรียน', desc: 'เครียดเรื่องการจัดตารางเวลาเรียน, สอบมิดเทอม/ไฟนอล, หรือกลัวอนาคต', color: 'border-blue-200 text-blue-700 bg-blue-50/50' },
    { value: 'การเงิน', label: '💸 การเงิน', desc: 'ภาระค่าใช้จ่ายครอบครัว, ว่างงานชั่วคราว, หรือขาดแคลนทุนการศึกษา', color: 'border-yellow-200 text-yellow-700 bg-yellow-50/50' },
    { value: 'ความสัมพันธ์', label: '🤝 ความสัมพันธ์', desc: 'ขัดแย้งกับคนที่บ้าน, เข้ากับสังคมมหาลัยไม่ได้, หรือเพิ่งเลิกรา', color: 'border-rose-200 text-rose-700 bg-rose-50/50' },
    { value: 'ความเครียดสะสม', label: '😣 ความเครียดสะสม', desc: 'ความคิดฟุ้งซ่านสะสมกังวลใจแบบยังหาเหตุผลเด่นไม่ได้', color: 'border-purple-200 text-purple-700 bg-purple-50/50' }
  ] as const;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problem.trim() || !roots.trim() || !effects.trim()) return;

    await onAddProblemTree(category, problem, roots, effects);
    setProblem('');
    setRoots('');
    setEffects('');
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 4000);
    setActiveTab('forest'); // switch to forest view to see saved tree!
  };

  return (
    <div className="space-y-6" id="problem-tree-container">
      {/* View Toggle */}
      <div className="flex bg-teal-100/30 p-1.5 rounded-2xl border border-teal-50" id="problem-navigation">
        <button
          id="btn-pt-create"
          onClick={() => setActiveTab('create')}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            activeTab === 'create' ? 'bg-white text-emerald-900 shadow-sm' : 'text-emerald-800 hover:bg-white/40'
          }`}
        >
          🌱 ปลูกต้นไม้ปัญหาของคุณ
        </button>
        <button
          id="btn-pt-forest"
          onClick={() => setActiveTab('forest')}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            activeTab === 'forest' ? 'bg-white text-emerald-900 shadow-sm' : 'text-emerald-800 hover:bg-white/40'
          }`}
        >
          🌳 ป่าไม้แห่งมิตรภาพ ({problemTrees.length})
        </button>
      </div>

      {activeTab === 'create' ? (
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-teal-100 shadow-sm space-y-6" id="problem-creator-box">
          <div className="space-y-1">
            <h3 className="font-semibold text-lg text-emerald-950 font-sans flex items-center gap-1.5">
              <Sprout className="w-5 h-5 text-emerald-600 animate-bounce" />
              วิเคราะห์ความเครียดด้วย "ต้นไม้ปัญหา"
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed font-sans">
              การระบายปัญหาที่ดี เริ่มต้นจากการแยกแยะและเรียบเรียงให้ออกมาเป็นรูปธรรม ก๊ะอยากชวนทุกคนมาปลูกต้นไม้ปัญหาด้วยกันค่ะ
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Step 1: Category Picker */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-emerald-900 font-sans">1. เลือกประเภทป่าที่ต้นไม้ต้นนี้เติบโต</span>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCategory(c.value)}
                    className={`p-2.5 text-xs text-left rounded-xl transition-all border cursor-pointer ${
                      category === c.value 
                        ? 'border-teal-500 bg-teal-50/50 shadow-xs ring-1 ring-teal-200' 
                        : 'border-slate-100 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="font-semibold block mb-0.5">{c.label}</span>
                    <span className="text-[10px] text-slate-400 font-sans">ี่ระบุเฉพาะส่วนเกี่ยวกะ {c.value}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Live Problem Tree Visual Canvas Preview */}
            <div className="relative p-6 bg-gradient-to-b from-teal-50/30 to-amber-50/20 rounded-2xl border border-dashed border-teal-100 flex flex-col items-center justify-center min-h-[170px]" id="tree-canvas-box">
              <div className="absolute top-2 right-2 text-[9px] bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-md px-1.5 py-0.5 font-sans font-medium">
                โมเดลต้นไม้จำลองของคุณ
              </div>

              {/* Dynamic SVG Tree showing typed components */}
              <svg className="w-24 h-24 text-emerald-700" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
                {/* Leaves Branch */}
                <path d="M50,40 Q25,20 20,40 Q25,60 50,55" fill="#fbcfe8" fillOpacity={effects ? "0.9" : "0.2"} stroke="#fb7185" />
                <path d="M50,40 Q75,20 80,40 Q75,60 50,55" fill="#bae6fd" fillOpacity={effects ? "0.9" : "0.2"} stroke="#38bdf8" />
                <path d="M50,30 Q50,5 35,15 Q30,30 50,30" fill="#a7f3d0" fillOpacity={problem ? "0.9" : "0.2"} stroke="#34d399" />
                <path d="M50,30 Q50,5 65,15 Q70,30 50,30" fill="#a7f3d0" fillOpacity={problem ? "0.9" : "0.2"} stroke="#34d399" />
                
                {/* Trunk */}
                <path d="M45,30 L45,70 L55,70 L55,30 Z" fill="#d97706" fillOpacity={problem ? "1" : "0.3"} stroke="#b45309" />
                
                {/* Roots */}
                <path d="M45,70 Q25,85 15,90 M50,70 Q50,90 50,95 M55,70 Q75,85 85,90" stroke="#78350f" strokeWidth="2.5" strokeDasharray={roots ? undefined : "3,3"} />
              </svg>

              <div className="text-center space-y-1 mt-2 max-w-[85%]">
                <span className="text-[10px] text-slate-500 font-sans block truncate">
                  <strong className="text-pink-600">ใบ:</strong> {effects ? effects : '(ยังไม่ได้พิมพ์ใบ/อาการ)'}
                </span>
                <span className="text-[10px] text-slate-500 font-sans block truncate">
                  <strong className="text-emerald-700">ลำต้น:</strong> {problem ? problem : '(ยังไม่ได้คัดกรองปัญหา)'}
                </span>
                <span className="text-[10px] text-slate-500 font-sans block truncate">
                  <strong className="text-amber-800">รากแก้ว:</strong> {roots ? roots : '(ยังไม่ได้ระบุสาเหตุเกื้อหนุน)'}
                </span>
              </div>
            </div>

            {/* Inputs */}
            <div className="space-y-4 font-sans">
              {/* Trunk */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1" id="lbl-pt-trunk">
                  🌳 ลำต้น / ปัญหาหลักที่รบกวนจิตใจคุณช่วงนี้มีอะไรบ้าง?
                </label>
                <input
                  id="pt-trunk-input"
                  type="text"
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  placeholder="เช่น: นอนไม่หลับสะสมเพราะเครียดวิชาเคมี, หรือหางานทำในยะลาไม่ได้เลย"
                  className="w-full text-xs p-3 rounded-2xl border border-teal-100 bg-teal-50/10 focus:outline-none focus:ring-2 focus:ring-teal-200"
                  required
                />
              </div>

              {/* Roots */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1" id="lbl-pt-roots">
                  🪵 รากแก้ว / ค้นหาต้นตอ สาเหตุของความเครียดนี้มาจากอะไรจ๊ะ?
                </label>
                <textarea
                  id="pt-roots-input"
                  value={roots}
                  onChange={(e) => setRoots(e.target.value)}
                  placeholder="เช่น: พื้นฐาน ม.ปลาย ไม่ค่อยเข้าใจ, หรือไม่มีคนแนะนำเขียนเรซูเม่ที่ดี"
                  rows={2}
                  className="w-full text-xs p-3 rounded-2xl border border-teal-100 bg-teal-50/10 focus:outline-none focus:ring-2 focus:ring-teal-200 resize-none"
                  required
                />
              </div>

              {/* Leaves */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1" id="lbl-pt-leaves">
                  🍃 ใบไม้และผลกระทบ / ปัญหานี้ส่งผลกระทบสะเทือนอย่างไรต่อร่างกายและอารมณ์?
                </label>
                <textarea
                  id="pt-leaves-input"
                  value={effects}
                  onChange={(e) => setEffects(e.target.value)}
                  placeholder="เช่น: ทำให้ลามไปปวดหัวไมเกรน, ทะเลาะกับเพื่อนบ่อยขึ้น, หรืออารมณ์ดิ่งง่าย"
                  rows={2}
                  className="w-full text-xs p-3 rounded-2xl border border-teal-100 bg-teal-50/10 focus:outline-none focus:ring-2 focus:ring-teal-200 resize-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              id="pt-submit-btn"
              disabled={!problem.trim() || !roots.trim() || !effects.trim() || isLoading}
              className="w-full py-3 bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold rounded-2xl shadow-sm cursor-pointer transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>รดน้ำต้นไม้ปัญหานี้ลงป่าบำบัด</span>
            </button>
          </form>
        </div>
      ) : (
        /* The Shared forest View list */
        <div className="space-y-4" id="forest-view">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-emerald-900 font-sans">🌲 ป่าไม้แห่งความเข้าใจ (Problem Tree Community)</h4>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              ส่องดูเรื่องราวของพี่น้องในพื้นที่ปัตตานี ยะลา นราธิวาส เพื่อรับรู้ว่าคุณไม่ใช่ผู้เดียวที่มีอุปสรรค ทุกต้นไม้ต่างเผชิญดินท้าทายกันทั้งนั้น
            </p>
          </div>

          <div className="grid gap-4">
            {problemTrees.map((item, idx) => {
              const catColor = categories.find(x => x.value === item.category)?.color || 'bg-slate-100 border-slate-200';
              return (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={item.id || idx}
                  className="bg-white/80 border border-teal-50/50 p-5 rounded-2xl space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${catColor}`}>
                      {item.category}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {new Date(item.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>

                  <div className="space-y-2.5 font-sans">
                    {/* Trunk */}
                    <div className="flex items-start gap-2">
                      <span className="text-base">🌳</span>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">ลำต้น (ปัญหาหลัก):</span>
                        <p className="text-xs font-semibold text-slate-800">{item.problemStatement}</p>
                      </div>
                    </div>

                    {/* Roots */}
                    <div className="flex items-start gap-2 pl-1.5 border-l-2 border-amber-200/50">
                      <span className="text-sm">🪵</span>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">รากเหลี่ยม (สาเหตุเบื้องหลัง):</span>
                        <p className="text-xs text-slate-600">{item.rootCauses}</p>
                      </div>
                    </div>

                    {/* Leaves */}
                    <div className="flex items-start gap-2 pl-1.5 border-l-2 border-pink-200/50">
                      <span className="text-xs">🍃</span>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">กิ่งก้าน (ผลกระทบต่อใจ):</span>
                        <p className="text-xs text-slate-600">{item.effects}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 text-right border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[9px] text-teal-600 font-sans italic">"ร่วมรักษาใจในผืนป่าทักษิณ"</span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full font-medium">
                      <Check className="w-3 h-3 text-sky-500" />
                      ก๊ะฮีลใจให้ดุอาอ์แล้ว 🤲
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
