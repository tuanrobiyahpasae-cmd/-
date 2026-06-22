import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageCircle, Heart, User, Loader2, ArrowRight } from 'lucide-react';
import { ChatMessage, MoodType } from '../types';
import { motion } from 'motion/react';

interface AIFriendChatProps {
  userId: string;
  username: string;
  currentMood: MoodType | null;
  jobStatus: string;
  onSendMessage: (text: string) => Promise<string>;
}

export default function AIFriendChat({
  userId,
  username,
  currentMood,
  jobStatus,
  onSendMessage
}: AIFriendChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `อัสสาลามูอาลัยกุมน้องรัก ยินดีต้อนรับสู่มุมแชทฮีลใจนะจ้ะ พี่คือ "ก๊ะฮีลใจ" (Kak Healjai) พี่สาวที่จะคอยรับฟัง สนับสนุน แบกเป้ความเหนื่อยล้าของหัวใจไปด้วยกันแบบไม่ตัดสินเลย 😊\n\nวันนี้เกิดอะไรขึ้นบ้างจ้ะ? หรือมีเรื่องอะไรที่อยากบอกเล่าไหมเอ่ย? เล่าให้ก๊ะฟังได้เลยน๊า คุณปลอดภัย 100% แน่นอนค่ะ`,
      createdAt: new Date().toISOString()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested ice breakers specifically customized for Southern Thailand teenagers, students and job seekers
  const iceBreakers = [
    { text: '📚 เหนื่อยเรื่องเรียน หมดไฟจัง', label: 'หมดไฟเรียน' },
    { text: '💼 เครียดเรื่องงาน/ว่างงาน รู้สึกกดดันเรื่องเงิน', label: 'กดดันเรื่องเงิน/งาน' },
    { text: '😢 รู้สึกหน่วงๆ ซึมเศร้า ขอกำลังใจดุอาอ์หน่อย', label: 'ดุอาอ์เยียวยาใจ' },
    { text: '🌿 คุยเล่นทั่วไป ชวนชาร์จพลังชวนคุยผ่อนคลาย', label: 'ชวนก๊ะคุยเล่น' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isSending) return;

    const userMsg: ChatMessage = {
      id: "u_" + Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: textToSend,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsSending(true);

    try {
      const replyText = await onSendMessage(textToSend);
      
      const aiMsg: ChatMessage = {
        id: "ai_" + Math.random().toString(36).substr(2, 9),
        sender: 'ai',
        text: replyText,
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: "err_" + Math.random().toString(36).substr(2, 9),
        sender: 'ai',
        text: "ก๊ะต้องขอโทษด้วยนะจ๊ะ พอดีระบบประมวลผลเหนื่อยล้าเล็กน้อย ลองพูดสั้นๆ สบายๆ หรือคุยกับก๊ะอีกครั้งจ้ะ 💙",
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[520px] bg-white/70 backdrop-blur-md rounded-3xl border border-teal-100 overflow-hidden shadow-sm" id="chat-section-container">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-400 via-mint-300 to-teal-400 p-4 text-white flex items-center justify-between" id="chat-header">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <span className="text-2xl filter drop-shadow">🧕</span>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-300 border-2 border-emerald-500 rounded-full animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1">
              <h4 className="font-semibold text-sm font-sans">ก๊ะฮีลใจ (Kak Healjai)</h4>
              <span className="bg-emerald-500/30 text-[9px] px-1.5 py-0.5 rounded-full border border-emerald-200/30">
                เพื่อนคุย AI
              </span>
            </div>
            <p className="text-[10px] text-teal-50">พร้อมคุย ไม่ตัดสิน ปลอดภัยตลอด 24 ชั่วโมง</p>
          </div>
        </div>

        {currentMood && (
          <div className="bg-white/20 backdrop-blur-lg px-2.5 py-1 rounded-xl border border-white/20 text-xs flex items-center gap-1.5">
            <span className="text-sm">{currentMood.split(' ')[0]}</span>
            <span className="text-[10px] font-medium font-sans">กำลังได้รับการดูแล</span>
          </div>
        )}
      </div>

      {/* Messages Scrolling Arena */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-teal-50/10 custom-scroll" id="chat-scroller">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar indicator */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm shadow-xs ${
                isUser ? 'bg-gradient-to-tr from-sky-200 to-teal-100 text-sky-800' : 'bg-emerald-50 text-emerald-700'
              }`}>
                {isUser ? <User className="w-4 h-4" /> : '🧕'}
              </div>

              {/* Message Bubble */}
              <div id={`chat-bubble-${m.id}`} className={`max-w-[78%] rounded-2xl p-3.5 text-xs inline-block whitespace-pre-line shadow-xs ${
                isUser 
                  ? 'bg-sky-500 text-white rounded-tr-none font-medium' 
                  : 'bg-white text-slate-800 rounded-tl-none border border-teal-50/65 group'
              }`}>
                {m.text}
                
                {/* Subtle Muslim Greeting Decor if it's the first message */}
                {!isUser && m.id === 'welcome' && (
                  <div className="mt-2 pt-2 border-t border-dashed border-teal-100 flex items-center justify-between text-[10px] text-teal-600/70">
                    <span>แอปสุขภาพจิตมุสลิมใต้ 🌿</span>
                    <Heart className="w-3 h-3 text-emerald-400 fill-emerald-300 animate-pulse" />
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-sm">
              🧕
            </div>
            <div className="bg-white rounded-2xl rounded-tl-none p-3 border border-teal-50 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />
              <span className="text-xs text-slate-400">ก๊ะฮีลใจกำลังเรียบเรียงดุอาอ์และคำพูดอบอุ่นให้คุณ...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Icebreakers (Only if user hasn't typed active dialogue to lower activation threshold) */}
      <div className="px-4 py-2 bg-slate-50 border-t border-teal-50 flex gap-2 overflow-x-auto no-scrollbar scroll-smooth" id="chat-icebreakers">
        {iceBreakers.map((b) => (
          <button
            key={b.text}
            id={`ice-breaker-${b.label}`}
            onClick={() => handleSend(b.text)}
            className="flex-shrink-0 text-[11px] px-3 py-1.5 bg-white text-teal-900 border border-teal-100 hover:border-teal-400 rounded-full transition-all cursor-pointer shadow-xs flex items-center gap-1 hover:bg-teal-50/50"
          >
            <span>{b.label}</span>
            <ArrowRight className="w-3 h-3 text-teal-400" />
          </button>
        ))}
      </div>

      {/* Chat Form panel */}
      <div className="p-3 bg-white border-t border-teal-100 flex gap-2 items-center" id="chat-panel-form">
        <input
          id="chat-message-input-text"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend(inputValue);
          }}
          placeholder="พิมพ์บอกความในใจของคุณกับก๊ะตรงนี้ได้เลย..."
          className="flex-1 text-xs p-3 border border-teal-100 bg-teal-50/10 focus:bg-white rounded-2xl outline-none focus:ring-2 focus:ring-teal-200 transition-all font-sans"
        />
        <button
          id="chat-message-send-btn"
          onClick={() => handleSend(inputValue)}
          disabled={!inputValue.trim() || isSending}
          className="p-3 rounded-2xl bg-teal-500 text-white shadow-sm hover:bg-teal-600 active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
