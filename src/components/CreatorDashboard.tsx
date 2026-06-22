import React, { useEffect, useState } from 'react';
import { Activity, RefreshCw, BarChart2, ShieldAlert, Users, TrendingUp, HelpCircle, Heart, Check, Trash } from 'lucide-react';
import { motion } from 'motion/react';

interface CreatorDashboardProps {
  onFetchStats: () => Promise<any>;
}

export default function CreatorDashboard({ onFetchStats }: CreatorDashboardProps) {
  const [stats, setStats] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'metrics' | 'moods' | 'problems' | 'assessments'>('metrics');

  const loadData = async () => {
    setIsRefreshing(true);
    setErrorMessage('');
    try {
      const data = await onFetchStats();
      setStats(data);
    } catch (e) {
      setErrorMessage('ไม่สามารถดึงข้อมูลแบบเรียลไทม์จากระบบเซิร์ฟเวอร์สำรองได้ชั่วคราว');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // Poll every 9 seconds for that real-time live connection experience
    const interval = setInterval(loadData, 9000);
    return () => clearInterval(interval);
  }, []);

  if (!stats) {
    return (
      <div className="p-12 text-center bg-white/70 backdrop-blur-md rounded-3xl border border-teal-100 flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 text-teal-500 animate-spin" />
        <p className="text-xs text-slate-500 font-sans font-semibold">กำลังจำลองเชื่อมต่อคลาวด์และโหลดฐานข้อมูล Healjai แบบเรียลไทม์...</p>
      </div>
    );
  }

  // Helper max value for scaling SVGs bar charts
  const getMax = (obj: Record<string, number>) => {
    const vals = Object.values(obj);
    return Math.max(...vals, 1);
  };

  const moodMax = getMax(stats.moodDistribution || {});
  const problemMax = getMax(stats.problemDistribution || {});

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border border-teal-100 shadow-sm space-y-6" id="dashboard-system-box">
      {/* Header Admin */}
      <div className="flex items-center justify-between border-b border-teal-50 pb-4" id="db-header-admin">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
            <h3 className="font-bold text-base text-emerald-950 font-sans uppercase tracking-tight">
              HEALJAI - แผงควบคุมผู้สร้างแบบเรียลไทม์
            </h3>
          </div>
          <p className="text-[10px] text-slate-400 font-sans font-medium">
            เช็กสถิติเยียวยา สัญญาณสุขภาพ และต้นไม้ระดับปัญหาของทุกคนในชุมชน (เชื่อมคลาวด์สด)
          </p>
        </div>

        <button
          id="btn-db-refresh"
          onClick={loadData}
          disabled={isRefreshing}
          className="p-2 bg-teal-50 hover:bg-teal-100 text-teal-800 disabled:opacity-40 rounded-xl cursor-all-scroll transition-all"
          title="ซิงก์เรียลไทม์"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {errorMessage && (
        <div className="p-3 bg-rose-50 text-rose-800 rounded-xl text-xs border border-rose-100 font-sans">
          ⚠️ {errorMessage}
        </div>
      )}

      {/* Numerical Counter KPI Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/60 font-sans space-y-1 text-center shadow-xs">
          <span className="text-[10px] text-slate-400 block font-semibold leading-tight">บันทึกอารมณ์ทั้งหมด</span>
          <div className="text-2xl font-black text-emerald-800 font-mono tracking-tighter">
            {stats.totalMoodsRegistered}
          </div>
          <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md font-bold uppercase">
            Logs size
          </span>
        </div>

        <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100/60 font-sans space-y-1 text-center shadow-xs">
          <span className="text-[10px] text-slate-400 block font-semibold leading-tight">โครงสร้างต้นไม้ปัญหา</span>
          <div className="text-2xl font-black text-amber-800 font-mono tracking-tighter">
            {stats.totalProblemsMapped}
          </div>
          <span className="text-[8px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-md font-bold uppercase">
            Trees Size
          </span>
        </div>

        <div className="p-4 bg-sky-50/50 rounded-2xl border border-sky-100/60 font-sans space-y-1 text-center shadow-xs">
          <span className="text-[10px] text-slate-400 block font-semibold leading-tight">ทำผลการคัดกรองใจ</span>
          <div className="text-2xl font-black text-sky-800 font-mono tracking-tighter">
            {stats.totalAssessmentsCompleted}
          </div>
          <span className="text-[8px] bg-sky-100 text-sky-800 px-1.5 py-0.5 rounded-md font-bold uppercase">
            Diagnostics
          </span>
        </div>
      </div>

      {/* Tab Switchers for secondary detail reviews */}
      <div className="flex bg-slate-50/80 rounded-xl p-1 border border-slate-100 text-[10px] font-bold" id="db-sub-navigation">
        {(['metrics', 'moods', 'problems', 'assessments'] as const).map((t) => (
          <button
            key={t}
            id={`db-tab-${t}`}
            onClick={() => setActiveSubTab(t)}
            className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === t ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-400 hover:bg-white/40'
            }`}
          >
            {t === 'metrics' ? '📊 กราฟและสัดส่วน' : t === 'moods' ? '😊 อารมณ์ไลฟ์' : t === 'problems' ? '🌳 ต้นไม้ขยายรอย' : '📋 ประเมินแล็บ'}
          </button>
        ))}
      </div>

      {/* PANEL 1: GRAPHS & METRIC DISTRIBUTION */}
      {activeSubTab === 'metrics' && (
        <div className="space-y-5" id="db-metrics-panel">
          
          {/* Custom SVG/Bar Chart for Mood Distribution */}
          <div className="space-y-2 font-sans">
            <span className="text-xs font-semibold text-slate-600 block">1. อัตราส่วนสภาวะอารมณ์วัยรุ่นใต้ (Mood distribution)</span>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2.5">
              {Object.entries(stats.moodDistribution || {}).map(([mood, count]: any) => {
                const percent = (count / moodMax) * 100;
                return (
                  <div key={mood} className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] font-medium text-slate-600">
                      <span>{mood}</span>
                      <span className="font-mono">{count} ราย ({(percent || 0).toFixed(0)}% ของสเกลสุด)</span>
                    </div>
                    <div className="w-full bg-slate-200/50 h-2 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        className="bg-emerald-400 h-2 rounded-full"
                        style={{
                          backgroundColor: mood.includes('ดี') ? '#34d399' : mood.includes('เฉย') ? '#fbbf24' : mood.includes('เศร้า') ? '#60a5fa' : '#f87171'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom SVG/Bar Chart for Problem Distribution */}
          <div className="space-y-2 font-sans">
            <span className="text-xs font-semibold text-slate-600 block">2. สเกลจำแนกหมวดปัญหาที่ถูกฟ้องร้องมากสุด</span>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2.5">
              {Object.entries(stats.problemDistribution || {}).map(([cat, count]: any) => {
                const percent = (count / problemMax) * 100;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] font-medium text-slate-600">
                      <span className="font-semibold">{cat}</span>
                      <span className="font-mono">{count} ต้นไม้</span>
                    </div>
                    <div className="w-full bg-slate-200/50 h-1.5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        className="bg-amber-400 h-1.5 rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PANEL 2: RECENT MOOD TIMELINE LIST */}
      {activeSubTab === 'moods' && (
        <div className="space-y-3" id="db-moods-panel">
          <span className="text-xs font-semibold text-slate-600 block">ตารางความในใจผู้ใช้ล่าสุด (เรียลไทม์)</span>
          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {stats.recentMoods?.map((log: any, idx: number) => (
              <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1 text-xs">
                <div className="flex justify-between items-center">
                  <strong className="text-emerald-950 font-sans">{log.username || 'นิรนาม'}</strong>
                  <span className="text-[9px] text-slate-400 font-mono">
                    {new Date(log.createdAt).toLocaleTimeString('th-TH')}
                  </span>
                </div>
                <div className="flex gap-1.5 items-center">
                  <span className="bg-white border text-[10px] px-1 rounded rounded-full font-mono">{log.mood}</span>
                  <span className="text-slate-500 font-sans break-all">{log.note || 'ไม่ได้ระบุบันทึกรายละเอียด'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PANEL 3: REAL-TIME SHARED PROBLEM TREES */}
      {activeSubTab === 'problems' && (
        <div className="space-y-3" id="db-problems-panel">
          <span className="text-xs font-semibold text-slate-600 block">ข้อมูลโครงสร้างปัญหาที่ผู้เรียน/ผู้พึ่งลงบันทึก</span>
          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {stats.recentProblems?.map((tree: any, idx: number) => (
              <div key={idx} className="p-3 bg-amber-50/20 border border-amber-100/50 rounded-xl text-[11px] space-y-1 font-sans">
                <div className="flex justify-between">
                  <strong className="text-amber-900 border-b border-dashed border-amber-200">หมวด: {tree.category}</strong>
                  <span className="text-[9px] text-slate-400 font-mono">
                    {new Date(tree.createdAt).toLocaleDateString('th-TH')}
                  </span>
                </div>
                <p className="text-slate-800 font-medium font-sans">🌿 ปัญหา: {tree.problemStatement}</p>
                <div className="text-[10px] text-slate-500">
                  ราก: {tree.rootCauses} | ส่งผล: {tree.effects}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PANEL 4: CLINICAL SCALE DIAGNOSTIC REPORTS */}
      {activeSubTab === 'assessments' && (
        <div className="space-y-3" id="db-assessments-panel">
          <span className="text-xs font-semibold text-slate-600 block">ผลวิเคราะห์ระดับจิตวิญญาณและความเสี่ยงภัย</span>
          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {stats.recentAssessments?.map((as: any, idx: number) => (
              <div key={idx} className="p-3 bg-sky-50/20 border border-sky-100/50 rounded-xl text-[11px] space-y-1 font-sans">
                <div className="flex justify-between items-center">
                  <strong className="text-sky-900">ตรวจคัดกรองประเภท: {as.assessmentType}</strong>
                  <span className="text-[10px] bg-sky-100 px-1.5 rounded-full text-slate-700 font-mono">
                    คะแนน: {as.score}
                  </span>
                </div>
                <p className="text-slate-800 font-medium">ผู้ประเมิน: {as.username || 'บุคคลในพื้นที่'}</p>
                <p className="text-emerald-800 bg-white/80 p-1 rounded font-semibold text-[10px] border border-teal-50">
                  🔬 หมวดสรุปแพทย์: {as.resultStatus}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Creator reassurance credit lines */}
      <div className="text-center bg-teal-50/20 p-2 border border-teal-100/40 rounded-xl text-[10px] text-teal-800 font-sans font-semibold">
        🤲 ข้อมูลทั้งหมดถูกเชื่อมต่อไว้ในฐานข้อมูลคลาวด์ Healjai และจัดตั้งอย่างปลอดภัย ไร้การเปิดเผยชื่อจริงผู้รักสมาน
      </div>
    </div>
  );
}
