import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles, BookOpen, Brush, Compass, Heart, RotateCcw, Activity } from 'lucide-react';
import { motion } from 'motion/react';

export default function RelaxationSection() {
  const [activeSubTab, setActiveSubTab] = useState<'sounds' | 'quran' | 'draw' | 'stretch'>('sounds');

  // --- AUDIO SYNTHESIZER STATES ---
  const [isAudioRunning, setIsAudioRunning] = useState(false);
  const [soundType, setSoundType] = useState<'off' | 'waves' | 'rain' | 'cafe'>('off');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundNodesRef = useRef<{ source: anyNode; filter?: BiquadFilterNode; gain: GainNode } | null>(null);

  // Custom type helper for our nodes
  type anyNode = any;

  // Cleanup audio upon unmounting
  useEffect(() => {
    return () => {
      stopSynthesizer();
    };
  }, []);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playSynthesizer = (type: 'waves' | 'rain' | 'cafe') => {
    initAudio();
    stopSynthesizer();
    
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;

    // Create a white noise node buffer
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    // Gain node for general volume control
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0, ctx.currentTime);

    let filterNode: BiquadFilterNode | undefined;

    if (type === 'rain') {
      // Rain needs bandpass filtering to sound like high-frequency drops
      filterNode = ctx.createBiquadFilter();
      filterNode.type = 'pink';
      filterNode.type = 'lowpass';
      filterNode.frequency.setValueAtTime(800, ctx.currentTime);
      
      noiseNode.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      // Ramp-up volume
      gainNode.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.5);
    } else if (type === 'waves') {
      // Ocean waves: Lowpass filtered with slow LFO modulation for crashing waves
      filterNode = ctx.createBiquadFilter();
      filterNode.type = 'lowpass';
      filterNode.frequency.setValueAtTime(350, ctx.currentTime);

      noiseNode.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Low frequency wave oscillator to control gain over time
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // 12 seconds per wave

      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.08, ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(gainNode.gain);

      lfo.start();
      noiseNode.start();

      gainNode.gain.setValueAtTime(0.04, ctx.currentTime);
      
      soundNodesRef.current = { source: noiseNode, filter: filterNode, gain: gainNode, lfoNode: lfo } as any;
      setIsAudioRunning(true);
      setSoundType('waves');
      return;
    } else if (type === 'cafe') {
      // Cafe ambient rain/crackles: very soft popping sounds using oscillators + bandpass
      filterNode = ctx.createBiquadFilter();
      filterNode.type = 'bandpass';
      filterNode.frequency.setValueAtTime(1200, ctx.currentTime);
      filterNode.Q.setValueAtTime(2.0, ctx.currentTime);

      noiseNode.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);

      gainNode.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.5);
    }

    noiseNode.start();
    soundNodesRef.current = { source: noiseNode, filter: filterNode, gain: gainNode };
    setIsAudioRunning(true);
    setSoundType(type);
  };

  const stopSynthesizer = () => {
    if (soundNodesRef.current) {
      try {
        soundNodesRef.current.source.stop();
        if ((soundNodesRef.current as any).lfoNode) {
          (soundNodesRef.current as any).lfoNode.stop();
        }
      } catch (e) {}
      soundNodesRef.current = null;
    }
    setIsAudioRunning(false);
    setSoundType('off');
  };

  const playChimeSound = () => {
    try {
      initAudio();
      if (!audioCtxRef.current) return;
      const ctx = audioCtxRef.current;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5 comforting chord
      
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {}
  };


  // --- TASBIH DIGITAL BEAD STATES ---
  const [tasbihCount, setTasbihCount] = useState(0);
  const [tasbihPhrase, setTasbihPhrase] = useState<'subhan' | 'alhamd' | 'allahu'>('subhan');
  const tasbihLabels = {
    subhan: { ar: 'سُبْحَانَ ٱللَّٰهِ', th: 'ซุบฮานัลลอฮ์', desc: 'มหาบริสุทธิ์ยิ่งแด่อัลลอฮ์ (ช่วยปลดเปลื้องความคิดฟุ้งซ่าน)' },
    alhamd: { ar: 'ٱلْحَمْدُ لِلَّٰهِ', th: 'อัลฮัมดูลิลลาฮ์', desc: 'มวลการสรรเสริญเป็นของพระองค์ (ช่วยเพิ่มพูนความสุขสันติ)' },
    allahu: { ar: 'ٱللَّٰهُ أَكْبَرُ', th: 'อัลลอฮุอักบัร', desc: 'อัลลอฮ์ผู้ทรงเกรียงไกรยิ่ง (ช่วยระงับความสั่นกลัวอันยิ่งใหญ่)' }
  };

  const handleTasbihClick = () => {
    setTasbihCount(prev => prev + 1);
    playChimeSound();
  };


  // --- INTERACTIVE PAINT SLATE CANVAS ---
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#86efac'); // Mint green default
  const [brushWidth, setBrushWidth] = useState(8);

  const colors = [
    { name: 'Mint Cozy', hex: '#86efac' },
    { name: 'Sky Soft', hex: '#bae6fd' },
    { name: 'Warm Sand', hex: '#fef3c7' },
    { name: 'Rose Petal', hex: '#fecdd3' },
    { name: 'Lavender Calm', hex: '#e9d5ff' },
    { name: 'Sea Dark', hex: '#115e59' }
  ];

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    
    // Check if touch event
    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const coords = getCoordinates(e);
    if (!coords) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw initial warm grid / text helper
    ctx.fillStyle = '#fafaf9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    if (activeSubTab === 'draw' && canvasRef.current) {
      const canvas = canvasRef.current;
      canvas.width = canvas.parentElement?.clientWidth || 340;
      canvas.height = 240;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#fafaf9';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [activeSubTab]);


  // --- RELAXATION TEXT CONTENTS & VERSES ---
  const quranVerses = [
    {
      surah: 'Surah Al-Inshirah (94:5-6)',
      arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا . إِنَّ مَعَ الْعُสْرِ يُسْرًا',
      thai: '“แท้จริงแล้ว พร้อมกับความยากลำบากนั้น ย่อมมีความง่ายดายอยู่เคียงคู่เสมอ”',
      comfort: 'ก๊ะอยากบอกเธอว่าอุปสรรคใดที่คุณพบเจอตอนนี้ มีวันหมดเวลาของมัน และทางออกจะเปิดขึ้นโดยคุณไม่ทันตั้งตัวนะจ๊ะ'
    },
    {
      surah: 'Surah Ar-Ra’d (13:28)',
      arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
      thai: '“พึงทราบเถิดว่า ด้วยการรำลึกนึกถึงอัลลอฮ์เท่านั้น ที่จะทำให้บรรดาหัวใจสงบผ่อนคลายความหวั่นใจลงได้”',
      comfort: 'เวลาแอร์อัด วิ่งเต้นกดดัน ค่อยๆ หายใจลึกๆ ซิกรุลเลาะฮ์ในใจ พิงหลังหาพระองค์ ปล่อยวางความกังวลชั่วคราวนะคะ'
    },
    {
      surah: 'Surah Al-Baqarah (2:153)',
      arabic: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
      thai: '“แท้จริง อัลลอฮ์ทรงอยู่เคียงข้างและปกป้อง บรรดาผู้ที่มีความอดทนนอบน้อมเสมอ”',
      comfort: 'เธออดทนและพยายามทำดีที่สุดมานานเท่าไหร่แล้ว พระองค์เห็น และยังรักในหัวใจอันเพียรพยายามดวงนี้จ้ะ'
    }
  ];

  const [currentVerseIdx, setCurrentVerseIdx] = useState(0);

  return (
    <div className="space-y-6" id="relaxation-panel-container">
      {/* Selector pills */}
      <div className="grid grid-cols-4 gap-1 bg-teal-50/50 p-1 rounded-2xl border border-teal-100" id="rel-pill-navigation">
        <button
          onClick={() => setActiveSubTab('sounds')}
          className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'sounds' ? 'bg-teal-500 text-white shadow-xs' : 'text-emerald-800'
          }`}
          id="rel-nav-sounds"
        >
          🎵 สังเคราะห์เสียง
        </button>
        <button
          onClick={() => setActiveSubTab('quran')}
          className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'quran' ? 'bg-teal-500 text-white shadow-xs' : 'text-emerald-800'
          }`}
          id="rel-nav-quran"
        >
          📖 กุรอาน & ปัดเป่า
        </button>
        <button
          onClick={() => setActiveSubTab('draw')}
          className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'draw' ? 'bg-teal-500 text-white shadow-xs' : 'text-emerald-800'
          }`}
          id="rel-nav-draw"
        >
          🎨 วาดรูปฮีลใจ
        </button>
        <button
          onClick={() => setActiveSubTab('stretch')}
          className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'stretch' ? 'bg-teal-500 text-white shadow-xs' : 'text-emerald-800'
          }`}
          id="rel-nav-stretch"
        >
          🧘 ละหมาดยืดกาย
        </button>
      </div>

      {/* SUBTAB 1: SYNTHESIZED SOUNDSCAPES */}
      {activeSubTab === 'sounds' && (
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-teal-100 shadow-sm space-y-5" id="relax-sound-panel">
          <div className="space-y-1">
            <h3 className="font-semibold text-base text-emerald-950 font-sans flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse" />
              คาเฟ่ชาชัก & เสียงบำบัดธรรมชาติ (Web Audio API)
            </h3>
            <p className="text-xs text-slate-500 font-sans">
              เราสังเคราะห์คลื่นความถี่บำบัดแบบ Real-time คล้ายคลึงฝนตกและเกลียวคลื่น เพื่อกลบความคิดทับซ้อนและกระตุ้นการโฟกัสให้นอนหลับสบาย
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'waves', emoji: '🌊', name: 'คลื่นปัตตานีอุ่น', desc: 'ผ่อนคลายชีพจรด้วยเสียงคลื่นกระทบฝั่งช้าๆ' },
              { id: 'rain', emoji: '🌧️', name: 'ฝนป่ายะลารื่น', desc: 'คลื่นสีชมพู (Pink Noise) ช่วยสมองฟื้นฟูเสถียร' },
              { id: 'cafe', emoji: '☕', name: 'คาเฟ่นราสงบ', desc: 'ชาชักพองลม เสียงเบาเคาะจอกสะกิดผ่อนคลาย' }
            ].map((sound) => {
              const active = soundType === sound.id;
              return (
                <button
                  key={sound.id}
                  id={`btn-synth-${sound.id}`}
                  onClick={() => playSynthesizer(sound.id as any)}
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                    active
                      ? 'border-emerald-500 bg-emerald-50/50 scale-105 shadow-md shadow-emerald-100/40'
                      : 'border-slate-100 bg-slate-50/60 hover:bg-slate-100/80 text-emerald-950'
                  }`}
                >
                  <span className="text-3xl mb-1">{sound.emoji}</span>
                  <span className="text-xs font-semibold block text-emerald-900 font-sans">{sound.name}</span>
                  <span className="text-[9px] text-slate-400 mt-1 leading-tight font-sans">{sound.desc}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 items-center justify-center p-3 bg-teal-50/40 rounded-xl border border-teal-100/50">
            {soundType !== 'off' ? (
              <button
                id="btn-synth-stop"
                onClick={stopSynthesizer}
                className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all"
              >
                <VolumeX className="w-4 h-4" />
                <span>ปิดเสียงคลื่นบำบัด</span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-500 font-sans flex items-center gap-1.5 animate-soft-pulse">
                🌿 กดสเตชันข้างบนเพื่อเริ่มการบำบัดหัวใจด้วยเสียงจำลองคลื่นฟรีกวอนซี
              </span>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: QURAN THERAPY AND DIGITAL BEAD */}
      {activeSubTab === 'quran' && (
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-teal-100 shadow-sm space-y-6" id="relax-quran-panel">
          {/* Solace verse swiper */}
          <div className="p-4 bg-amber-50/40 border border-amber-200/50 rounded-2xl space-y-3 font-sans relative">
            <span className="absolute -top-2.5 left-4 bg-amber-100 text-amber-800 text-[9px] px-2 py-0.5 rounded-md border border-amber-200 font-semibold uppercase">
              อายะฮ์ปลอบใจเกื้อหนุน
            </span>
            <div className="text-right text-base text-amber-900 font-serif font-semibold pt-1 leading-relaxed">
              {quranVerses[currentVerseIdx].arabic}
            </div>
            <div className="text-xs font-semibold text-emerald-950">
              {quranVerses[currentVerseIdx].thai}
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed italic">
              🍀 คำอธิบาย: {quranVerses[currentVerseIdx].comfort}
            </p>
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span>{quranVerses[currentVerseIdx].surah}</span>
              <button
                id="btn-next-verse"
                onClick={() => setCurrentVerseIdx((currentVerseIdx + 1) % quranVerses.length)}
                className="text-amber-800 hover:underline font-semibold cursor-pointer text-xs"
              >
                เปลี่ยนอายะฮ์ถัดไป →
              </button>
            </div>
          </div>

          {/* Electronic Prayer Bead Tasbih */}
          <div className="bg-teal-50/20 border border-teal-100 p-5 rounded-2xl flex flex-col items-center justify-center space-y-4 font-sans" id="tasbih-calculator">
            <div className="text-center space-y-0.5">
              <span className="text-xs font-semibold text-teal-800 block">ลูกประคำดิจิทัล (ซิกรุลเลาะฮ์คลายกังวล)</span>
              <p className="text-[10px] text-slate-400">คลิกกุนแจเสียงเพื่อตัสเบียะฮ์ความฝัน ละทิ้งความเหนื่อยล้าของวัน</p>
            </div>

            {/* Phrase Picker */}
            <div className="flex gap-1.5 p-1 bg-white/70 rounded-xl border border-teal-50">
              {(['subhan', 'alhamd', 'allahu'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setTasbihPhrase(p);
                    setTasbihCount(0);
                  }}
                  className={`px-3 py-1 text-[10px] font-semibold rounded-lg transition-all cursor-pointer ${
                    tasbihPhrase === p ? 'bg-emerald-500 text-white' : 'text-slate-500 hover:bg-slate-100'
                  }`}
                  id={`tasbih-tab-${p}`}
                >
                  {p === 'subhan' ? 'Subhanallah' : p === 'alhamd' ? 'Alhamdulillah' : 'Allahu Akbar'}
                </button>
              ))}
            </div>

            <div className="space-y-1 text-center">
              <span className="text-xs font-semibold text-emerald-900 block">{tasbihLabels[tasbihPhrase].desc}</span>
              <div className="text-2xl font-serif text-emerald-800 font-extrabold">{tasbihLabels[tasbihPhrase].ar}</div>
            </div>

            {/* Tap Button mimicking real digital counter */}
            <div className="flex items-center gap-6">
              <button
                id="btn-tasbih-increment"
                onClick={handleTasbihClick}
                className="w-24 h-24 rounded-full bg-gradient-to-tr from-teal-400/90 to-emerald-500/90 hover:from-teal-500 hover:to-emerald-600 active:scale-95 text-white flex flex-col items-center justify-center shadow-lg border-4 border-white/40 cursor-pointer select-none"
              >
                <span className="text-3xl font-extrabold font-mono tracking-tight">{tasbihCount}</span>
                <span className="text-[8px] uppercase tracking-widest font-semibold mt-0.5 opacity-80">TAP TO BEAD</span>
              </button>

              <button
                id="btn-tasbih-reset"
                onClick={() => setTasbihCount(0)}
                className="p-2 border border-slate-100 bg-white hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all cursor-pointer shadow-xs"
                title="เริ่มนับใหม่"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: WATERCOLOR SLATE INTERACTIVE PAINT */}
      {activeSubTab === 'draw' && (
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 border border-teal-100 shadow-sm space-y-4" id="relax-drawing-slate">
          <div className="space-y-0.5">
            <h3 className="font-semibold text-sm text-emerald-950 font-sans flex items-center gap-1.5">
              <Brush className="w-4 h-4 text-emerald-600" />
              กระดานน้ำลบปัญหาระบายสี (Watercolor Sandbox)
            </h3>
            <p className="text-[11px] text-slate-500 font-sans">
              ผ่อนคลายจิตสำนึกด้วยการลาก ปาด วาด มื้ออาหาร ทะเล หรือลากเขียนคำระบายความอึดอัดของคุณลงบนกระดานนี้เลยจ้ะ หายกังวลแน่นอน
            </p>
          </div>

          {/* Artist Slate Canvas */}
          <div className="overflow-hidden rounded-2xl border border-teal-100/50 bg-stone-50 shadow-inner cursor-crosshair">
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="w-full block"
            />
          </div>

          {/* Color pickers */}
          <div className="flex items-center justify-between gap-3 font-sans">
            <div className="flex gap-1.5 overflow-x-auto">
              {colors.map((c) => (
                <button
                  key={c.hex}
                  id={`btn-color-${c.name}`}
                  onClick={() => setBrushColor(c.hex)}
                  className={`w-6 h-6 rounded-full transition-all cursor-pointer border ${
                    brushColor === c.hex ? 'ring-2 ring-emerald-500 scale-110 border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                id="range-brush-width"
                type="range"
                min="3"
                max="24"
                value={brushWidth}
                onChange={(e) => setBrushWidth(Number(e.target.value))}
                className="w-16 accent-teal-500"
              />
              <button
                id="btn-clear-canvas"
                onClick={clearCanvas}
                className="p-2 bg-stone-100 hover:bg-stone-200 text-slate-700 text-[10px] font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1"
              >
                <span>ล้างกระดาน</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: MINDFUL STRETCHING AND ISLAMIC MEDITATION */}
      {activeSubTab === 'stretch' && (
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-teal-100 shadow-sm space-y-5" id="relax-stretch-panel">
          <div className="space-y-1">
            <h3 className="font-semibold text-base text-emerald-950 font-sans flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-emerald-600 animate-spin" />
              การฝึกหายใจสัมพันธ์ & ยืดเหยียดผ่อนอารมณ์
            </h3>
            <p className="text-xs text-slate-500 font-sans leading-relaxed">
              การผ่อนคลายร่างกายมีพลังชีวเคมีในการสื่อสารกับสมองว่า 'เราปลอดภัยแล้ว' แนะนำให้คอยทำตามคำแนะนำสั้นๆ นี้เพื่อละคายเครียดจ้ะ
            </p>
          </div>

          {/* Dynamic Breathing Bubble Visual */}
          <div className="p-6 bg-emerald-50/30 rounded-2xl border border-emerald-100/60 flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-400/20 border-2 border-emerald-300 flex items-center justify-center animate-soft-pulse relative shadow-xs">
              <Compass className="w-6 h-6 text-emerald-600 animate-spin" style={{ animationDuration: '8s' }} />
            </div>
            
            <div className="text-center space-y-1 font-sans">
              <strong className="text-xs text-emerald-900">ลมหายใจเข้า (4 วินาที) / ท้องพองรำลึกอัศลาม</strong>
              <p className="text-[10px] text-slate-400">และลมหายใจออกยาวๆ (6 วินาที) / ละวางอุปสรรคให้พระองค์ดูแล</p>
            </div>
          </div>

          <div className="space-y-3 font-sans" id="stretch-steps">
            {[
              { title: '🧘 1. คลายบ่าและกระดูกคอ', text: 'นั่งเยียวยาสบายตา หมุนศีรษะเป็นวงกลมช้าๆ 5 รอบ สลับซ้ายขวา สลัดเกลียดชังความกังวล' },
              { title: '🤲 2. ท่าละหมาดสงบใจ (ทัฟัคคุร)', text: 'นั่งท่าสองเข่าหลับตาเบาๆ ผ่อนคลายกล้ามเนื้อหน้าผาก คาง และคิ้ว กำหนดลมหายใจชวนอบอุ่น' },
              { title: '🪵 3. ยืดต้นแขนสะเด็ดเครียด', text: 'ชูวเหยียดแขนทั้งสองขึนเหนือก้น ลาสอยฝ่ามือเข้าด้วยกัน เอียงเอวช้าๆ ซ้าย-ขวา ช่วยสูบฉีดออกซิเจนเลี้ยงสมอง' }
            ].map((step, idx) => (
              <div key={idx} className="p-3 bg-white border border-teal-50 rounded-xl flex gap-3 items-start">
                <div className="text-xs bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded-lg font-mono">
                  0{idx + 1}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-emerald-950">{step.title}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
