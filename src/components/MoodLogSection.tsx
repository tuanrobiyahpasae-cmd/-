import React, { useState } from 'react';
import { Heart, Send, Calendar, Sparkles, Smile, MessageCircle } from 'lucide-react';
import { MoodType, MoodLog } from '../types';
import { motion } from 'motion/react';

interface MoodLogSectionProps {
  userId: string;
  username: string;
  moodLogs: MoodLog[];
  onAddMood: (mood: MoodType, note: string) => Promise<void>;
  isLoading: boolean;
}

export default function MoodLogSection({
  userId,
  username,
  moodLogs,
  onAddMood,
  isLoading
}: MoodLogSectionProps) {
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [note, setNote] = useState('');
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const moodEmojis: { mood: MoodType; bg: string; text: string; label: string; tip: string }[] = [
    { mood: '😊 ดี', bg: 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200', text: 'text-emerald-700', label: 'สุขใจ / สบายดี', tip: 'อัลฮัมดุลิลลาฮ์! ยินดีที่วันนี้เป็นวันที่ดีของคุณนะ' },
    { mood: '😐 เฉย ๆ', bg: 'bg-cream hover:bg-amber-100 border-amber-200', text: 'text-amber-800', label: 'ปานกลาง / เรียบง่าย', tip: 'วันเรียบๆ สบายๆ เป็นจังหวะดีที่จะได้พักผ่อนทบทวนใจ' },
    { mood: '😢 เศร้า', bg: 'bg-blue-50 hover:bg-blue-10 w border-blue-200', text: 'text-blue-700', label: 'หม่นหมอง / ท้อแท้', tip: 'เหนื่อยไหมคนดี? พักพิงใจตรงนี้ เล่าให้พี่ฟังได้นะ' },
    { mood: '😣 เครียด', bg: 'bg-rose-50 hover:bg-rose-100 border-rose-200', text: 'text-rose-700', label: 'กดดัน / วิตกกังวล', tip: 'หายใจเข้าช้าๆ จิบชาอุ่นๆ ปัญหามีทางออกเสมอจ้ะ' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMood) return;
    await onAddMood(selectedMood, note);
    setNote('');
    setSelectedMood(null);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  return (
    <div className="space-y-6" id="mood-section-container">
      {/* Logger Card */}
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-teal-100 shadow-sm" id="mood-logger-card">
        <div className="flex items-center gap-2 mb-4">
          <Smile className="w-5 h-5 text-emerald-600" />
          <h3 className="font-semibold text-lg text-emerald-900 font-sans">
            วันนี้ระดับหัวใจของคุณสั่นไหวอย่างไรบ้าง?
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Mood Selectors */}
          <div className="grid grid-cols-4 gap-3">
            {moodEmojis.map((item) => {
              const isSelected = selectedMood === item.mood;
              return (
                <button
                  key={item.mood}
                  type="button"
                  id={`mood-btn-${item.mood.trim()}`}
                  onClick={() => setSelectedMood(item.mood)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    isSelected ? 'bg-teal-50 border-teal-500 scale-105 shadow-md shadow-teal-100/50' : `${item.bg} border-transparent`
                  }`}
                >
                  <span className="text-3xl mb-1 filter drop-shadow-sm">{item.mood.split(' ')[0]}</span>
                  <span className={`text-xs font-medium ${item.text}`}>{item.mood.split(' ')[1]}</span>
                </button>
              );
            })}
          </div>

          {/* Supportive Prompt Text */}
          {selectedMood && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-emerald-50/50 rounded-xl text-xs text-emerald-800 border border-emerald-100/60"
            >
              🌿 {moodEmojis.find((x) => x.mood === selectedMood)?.tip}
            </motion.div>
          )}

          {/* Notes area */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1" id="mood-label-note">
              เขียนระบายสิ่งที่คุณเจอวันนี้ (ไม่จำเป็นต้องระบุชื่อจริง ปลอดภัย 100%)
            </label>
            <textarea
              id="mood-note-input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="วันนี้เกิดอะไรขึ้นข้างนอก หรือในใจคุณบ้าง? เล่าเรื่องราวของคุณกี่ประโยคก็ได้นะ..."
              rows={3}
              className="w-full text-sm p-3 rounded-2xl border border-teal-100 bg-teal-50/20 focus:outline-none focus:ring-2 focus:ring-teal-300 resize-none placeholder-slate-400"
            />
          </div>

          <button
            type="submit"
            id="save-mood-submit-btn"
            disabled={!selectedMood || isLoading}
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-medium rounded-2xl shadow-sm hover:from-emerald-500 hover:to-teal-600 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Heart className="w-4 h-4" />
            <span>บันทึกความรู้สึกอุ่น ๆ</span>
          </button>
        </form>
      </div>

      {/* Success Banner */}
      {showSuccessToast && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl border border-emerald-200 flex items-center gap-2"
          id="mood-success-toast"
        >
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <p className="text-xs">
            อุ่นใจจัง... ระบบเซฟความรู้สึกของคุณลงคลาวด์ Healjai แล้ว คุณสามารถติดตามการเติบโตได้ตลอดเวลานะคะ
          </p>
        </motion.div>
      )}

      {/* Diary Timeline list */}
      <div className="space-y-3" id="mood-history-list">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-teal-800 flex items-center gap-1.5 font-sans">
            <Calendar className="w-4 h-4 text-teal-600" />
            สมุดความรู้สึกในพื้นที่ปลอดภัย (แบบเรียลไทม์)
          </h4>
          <span className="text-[10px] text-slate-400 bg-white/60 px-2 py-0.5 rounded-full border border-teal-50/50">
            แสดงโพสต์ล่าสุดในชุมชน
          </span>
        </div>

        <div className="space-y-3">
          {moodLogs.length === 0 ? (
            <div className="p-8 text-center bg-white/40 rounded-3xl border border-dashed border-teal-100 text-slate-400 text-xs">
              ยังไม่มีประวัติความรู้สึกในเซสชั่นนี้ เริ่มต้นเช็กอารมณ์ของคุณได้เลยจ้ะ
            </div>
          ) : (
            moodLogs.map((log, index) => {
              const formattedDate = new Date(log.createdAt).toLocaleTimeString('th-TH', {
                hour: '2-digit',
                minute: '2-digit'
              });
              const dateText = new Date(log.createdAt).toLocaleDateString('th-TH', {
                day: 'numeric',
                month: 'short'
              }) + ' เวลา ' + formattedDate;

              return (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={log.id || index}
                  id={`mood-card-${log.id}`}
                  className="bg-white/60 hover:bg-white/80 transition-all rounded-2xl p-4 border border-teal-50 flex items-start gap-3 shadow-xs"
                >
                  <div className="text-3xl bg-teal-50/50 p-2 rounded-xl filter drop-shadow-xs">
                    {log.mood?.split(' ')[0] || '😊'}
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-950 font-sans truncate">
                        {log.username || 'เพื่อนร่วมพื้นที่ปลอดภัย'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {dateText}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed break-words font-sans">
                      {log.note || 'แวะมาสัมผัสหัวใจให้รู้สึกปลอดภัยเฉยๆ นะ 😊'}
                    </p>
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="inline-flex items-center gap-1 text-[9px] bg-teal-50/70 text-teal-800 px-1.5 py-0.5 rounded-md font-sans">
                        <Heart className="w-2.5 h-2.5 text-rose-400 fill-rose-300" />
                        โอบกอดโดยครอบครัวฮีลใจ
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
