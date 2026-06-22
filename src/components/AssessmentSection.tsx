import React, { useState } from 'react';
import { ShieldAlert, Heart, ClipboardCheck, Sparkles, AlertTriangle, ArrowRight, RefreshCw, CheckCircle, PhoneCall } from 'lucide-react';
import { AssessmentLog } from '../types';
import { motion } from 'motion/react';

interface AssessmentSectionProps {
  userId: string;
  username: string;
  onAddAssessment: (
    type: '2Q' | '9Q' | '8Q' | 'ST-5',
    score: number,
    resultStatus: string,
    answers: string
  ) => Promise<void>;
  isLoading: boolean;
}

export default function AssessmentSection({
  userId,
  username,
  onAddAssessment,
  isLoading
}: AssessmentSectionProps) {
  const [activeScale, setActiveScale] = useState<'2Q' | '9Q' | '8Q' | 'ST-5' | 'result'>('2Q');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  
  // Storage for multi-step assessment cascade
  const [saved2QScore, setSaved2QScore] = useState<number | null>(null);
  const [saved9QScore, setSaved9QScore] = useState<number | null>(null);
  const [saved8QScore, setSaved8QScore] = useState<number | null>(null);
  const [savedST5Score, setSavedST5Score] = useState<number | null>(null);

  const [finalReport, setFinalReport] = useState<{
    scale: '2Q' | '9Q' | '8Q' | 'ST-5';
    score: number;
    title: string;
    description: string;
    advancementRecommended: '9Q' | '8Q' | 'none';
  } | null>(null);

  // --- SCALE DEFINITIONS & QUESTIONS (SOFT CONVERSATIONAL WORDING) ---
  const q2Scale = {
    title: 'แบบคัดกรองเบื้องต้นภาวะซึมเศร้า (2Q)',
    desc: 'เช็กแนวโน้มเบื้องต้นภายใน 2 สัปดาห์ที่ผ่านมา เพื่อประคองหัวใจ',
    options: [
      { text: 'ไม่มีเลยจ้ะ', value: 0 },
      { text: 'มีบ้างบางวัน/ใช่จ้ะ', value: 1 }
    ],
    questions: [
      'ช่วง 2 สัปดาห์ที่ผ่านมา รวมวันนี้... คุณรู้สึกหม่นหมอง หดหู่ หรือรู้สึกท้อแท้สิ้นหวังบ่อยไหมจ๊ะ?',
      'ช่วง 2 สัปดาห์ที่ผ่านมา รวมวันนี้... คุณรู้สึกหมดไฟ เบื่อหน่าย ทำสิ่งที่เคยชอบแล้วไม่สนุก ไม่เพลิดเพลินเลยใช่ไหม?'
    ]
  };

  const q9Scale = {
    title: 'แบบประเมินระดับความแรงซึมเศร้า (9Q)',
    desc: 'ประเมินลึกขึ้นเพื่อจัดกลุ่มสุขภาวะและให้คำปรึกษาที่ตรงจุด',
    options: [
      { text: 'ไม่มีเลย', value: 0 },
      { text: 'มีบางวัน (1-7 วัน)', value: 1 },
      { text: 'มีบ่อยมาก (>7 วัน)', value: 2 },
      { text: 'มีทุกวันเลยจ้ะ', value: 3 }
    ],
    questions: [
      'ในสองสัปดาห์นี้... รู้สึกซึมล้า มืดมัว หงอยเหงา หรือหมดหวังในใจ?',
      'รู้สึกเบื่อหน่าย ไม่มีกะจิตกะใจจะจับกิจกรรม หรือความถนัดเดิมเลย?',
      'หลับพังๆ นอนไม่ค่อยหลับเพระาคิดหนัก หรือตรงกันข้ามคือเพลียจนนอนลากงีบทั้งวัน?',
      'รู้สึกสมองเพลีย เหนื่อยล้า คล้ายไม่มีน้ำกำลังหรือขาดพลังงานง่ายผิดจากปกติ?',
      'ทานน้อยจนเบื่ออาหาร หรือตรงข้ามคือเคี้ยวมากผิดธรรมชาติเพื่อดับความอึดอัดเครียด?',
      'แอบเหน็บแนม ดุตัวเอง รู้สึกแย่กับตัวเอง คิดว่าตัวเองล้มเหลว หรือทำให้ครอบครัวในจังหวัดเราผิดหวัง?',
      'สมาธิหลวม สั่นไหว เช่น เวลาอ่านหนังสือ เรียนออนไลน์ หรือเวลาทำงานหน้าจอคอม?',
      'ร่างกายเชื่องช้า พูดขยับตัวเนือยจนคนอื่นทัก หรือกระสับกระส่ายสั่นอยู่ไม่สุขเดินวนเวียนเยอะ?',
      'มีความคิดแว่วผ่านเข้ามาลึกๆ เรื่องทำร้ายตัวเอง หรือคิดว่าหากไม่ได้อยู่ตรงนี้เรื่องคงง่ายขึ้น?'
    ]
  };

  const q8Scale = {
    title: 'แบบคัดกรองการทำร้ายตนเองและประเมินความปลอดภัย (8Q)',
    desc: 'ประเมินสติประคองความปลอดภัยของชีวิตในยามเผชิญวิกฤต',
    options: [
      { text: 'ไม่มีเลยจ้ะ', value: 0 },
      { text: 'มีบ้างในบางยาม', value: 1 }
    ],
    // The coefficients weights for the questions
    coefficients: [1, 2, 2, 6, 8, 9, 4, 10],
    questions: [
      'ช่วง 1 เดือนที่ผ่านมา... แอบมีความอยากจากไป หรือท้อแท้จนคิดว่าหากเสียชีวิตไปอาจจะดีกว่าไหม?',
      'ช่วง 1 เดือนที่ผ่านมา... รู้สึกกู่ไม่กลับจนอยากหาวิธีลุยทำร้ายตัวเอง หรือสัมผัสแผลผุพองด้วยความโกรธ?',
      'ช่วง 1 เดือนที่ผ่านมา... รู้สึกสั่นคลอนลึกๆ จนแอบคิดเรื่องอยากฆ่าตัวตายผ่านเข้ามาสะกิดใจ?',
      'ช่วง 1 เดือนที่ผ่านมา... จิตสับสนเหน็บล้าจนถึงขั้นแอบวางสูตร/แผนการฆ่าตัวตายไว้เงียบๆ?',
      'ช่วง 1 เดือนที่ผ่านมา... มีจังหวะสั่นสติระงับ และพยายามลองลงมือกระทำเพื่อจบชีวิตจริงๆ?',
      'ตลอดชีวิตของคุณที่ผ่านมา... เคยต้องพยายามลงมือทำร้ายตัวเองเพื่อหวังจะเสียชีวิตจริงๆ หรือไม่?',
      'ในนาทีนี้เลย... เธอยังมีความตั้งใจหรือคิดอยากทำร้ายตัวเองเพื่อจากโลกนี้ไปหรือไม่จ๊ะ?',
      'ในสัปดาห์นี้... เคยรู้สึกว่าหมดเรี่ยวแรงควบคุม หรือมีแผนจะลงมือดิ่งภายในเร็วๆ นี้หรือไม่?'
    ]
  };

  const st5Scale = {
    title: 'แบบประเมินความเครียดดัชนีระดับสูง (ST-5)',
    desc: 'เช็กความร้อนใจของสมอง เพื่อปรับพฤติกรรมความผ่อนคลายและลดโรคกายกรรม',
    options: [
      { text: 'แทบไม่มีความเครียดเลย', value: 0 },
      { text: 'บางช่วง/ค่อนข้างน้อย', value: 1 },
      { text: 'เป็นบ่อยครั้ง / ค่อนข้างมาก', value: 2 },
      { text: 'เป็นประจำทุกคืน / สั่นหนัก', value: 3 }
    ],
    questions: [
      'ช่วงนี้มีอาการนอนไม่หลับ หรือหลับเพี้ยนสะดุ้งกลางคืนเพราะเรื่องกังวลติดแผ่นสมองไหม?',
      'รู้สึกเป็นกังวล กระวนกระวาย สั่นในปอด สติไม่อยู่นิ่ง ตื่นเต้นง่ายเกินปกติ?',
      'หมดอารมณ์ขัน ขุ่นมัว โมโหคนง่าย หงุดหงิดกับเรื่องไม่เป็นเรื่องแถวบ้าน?',
      'รู้สึกท้อแท้ ท้อถอยต่อโชคชะตา อยากหลบหนีไปไกลๆ ไม่อยากคุยเผชิญหน้ากับใคร?',
      'มีความจำไม่ค่อยแม่น รู้สึกสับสน คิดงานตรรกะไม่ออก หรือโฟกัสลอยหายระหว่างคุย?'
    ]
  };

  // Get current state configuration based on current tab
  const getCurrentScaleInfo = () => {
    switch (activeScale) {
      case '2Q': return q2Scale;
      case '9Q': return q9Scale;
      case '8Q': return q8Scale;
      case 'ST-5': return st5Scale;
      default: return q2Scale;
    }
  };

  const scaleInfo = getCurrentScaleInfo();

  const handleAnswerSelect = (value: number) => {
    const nextAnswers = [...answers, value];
    
    if (currentQuestionIndex + 1 < scaleInfo.questions.length) {
      setAnswers(nextAnswers);
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Scale evaluation completed! Calculate and route!
      processResults(nextAnswers);
    }
  };

  const processResults = async (finalAnswers: number[]) => {
    let score = 0;
    let statusText = '';
    let recommend: '9Q' | '8Q' | 'none' = 'none';
    let summaryDesc = '';

    if (activeScale === '2Q') {
      score = finalAnswers.reduce((a, b) => a + b, 0);
      setSaved2QScore(score);
      if (score >= 1) {
        statusText = 'พบสัญญาณเตือนความเสี่ยงอาการภาวะซึมเศร้า';
        summaryDesc = 'ผลการสแกนเบื้องต้นพบอาการสะเทือนหัวใจในสัปดาห์นี้ ก๊ะห่วงใยคุณจังค่ะ แนะนำให้ก้าวเดินต่อด้วยใจสงบเพื่อทำแบบประเมินลึกระดับ 9Q นะคะ';
        recommend = '9Q';
      } else {
        statusText = 'หัวใจอยู่ในสภาวะปกติ (ปลอดภัย)';
        summaryDesc = 'ยินดีด้วยนะจ๊ะคนดี วันนี้สมดุลหัวใจและแรงต่อต้านคุณอยู่ในเกณฑ์ดี เลี้ยงตัวเองด้วยความอบอุ่นและทำคุณประโยชน์ตามใจต่อไปน๊า';
      }
    } else if (activeScale === '9Q') {
      score = finalAnswers.reduce((a, b) => a + b, 0);
      setSaved9QScore(score);
      if (score < 7) {
        statusText = 'ไม่มีอาการซึมเศร้า หรือระดับต่ำมาก';
        summaryDesc = 'สภาวะอารมณ์มั่นคงดีมากค่ะ คุณมีความสอดคล้องกับวิถีชีวิต มีความยืดหยุ่นในชีวิตประจำวันอย่างสวยงาม';
      } else if (score <= 12) {
        statusText = 'ภาวะซึมเศร้า อยู่ในระดับน้อย';
        summaryDesc = 'รู้สึกเนือยหม่นๆ เล็กน้อย แนะนำให้ออกไปทำกิจกรรมฟังเพลงสบายๆ ตัสเบียะห์ผ่อนใจ หรือวาดรูปปลดปล่อยสิ่งติดหน้าอกจ้ะ';
      } else if (score <= 18) {
        statusText = 'ภาวะซึมเศร้า ระดับปานกลาง';
        summaryDesc = 'ความหดหู่แทรกซึมรบกวนชีวิตหลายจังหวะ ควรหาเพื่อนร่วมรับฟัง หรือใช้บริการ พี่สาวฮีลใจ มากขึ้น และปรึกษานักสุขภาพจิตจ้ะ';
        recommend = '8Q'; // recommend safety risk check
      } else {
        statusText = 'ภาวะซึมเศร้า ระดับรุนแรงมาก';
        summaryDesc = 'ความเศร้าสะสมพุ่งสูงเกินขีดต้านทาน แนะนำให้ทำแบบประเมินความปลอดภัย 8Q ทันที เพื่อป้องกันเรื่องรบกวนชีวิตจ้ะ';
        recommend = '8Q';
      }
    } else if (activeScale === '8Q') {
      // Weighted answers based on the coefficients index
      score = 0;
      finalAnswers.forEach((val, index) => {
        if (val > 0) {
          score += q8Scale.coefficients[index];
        }
      });
      setSaved8QScore(score);
      if (score === 0) {
        statusText = 'สภาวะปลอดภัย (ไม่มีความเสี่ยงต่อชีวิต)';
        summaryDesc = 'อัลฮัมดุลิลลาฮ์! จิตวิญญาณแห่งการมีชีวิตของคุณมั่นคงปลอดภัย ก๊ะเอาใจช่วยให้รักษารัศมีแห่งชีวิตนี้สตรีทบิวตี้ตลอดนะรัก';
      } else if (score <= 8) {
        statusText = 'มีความเสี่ยงทำร้ายตนเอง ระดับน้อย (เฝ้าระวัง)';
        summaryDesc = 'มีความคิดแทรกแซงกวนตัวในค่ำคืนพ่ายแพ้ แต่อย่าลืมว่าเธอยังคงพึ่งพิงชุมชนและก๊ะได้เสมอ ดึงจิตมาจดจ่อเสียงธรรมชาติและดุอาอ์นะจ๊ะ';
      } else if (score <= 16) {
        statusText = 'มีความเสี่ยงทำร้ายตนเอง ระดับปานกลาง';
        summaryDesc = 'ความสั่นคลอนเริ่มเข้ามาสั่นสติบ่อยครั้ง พี่สาวแนะนำให้ปลดปล่อยเรื่องราวกับสายด่วนสุขภาพจิต 1323 ตลอด 24 ชม. ทันที เป็นเรื่องปกติธรรมชาตินะจ๊ะที่จะปรึกษาเพื่อเซฟชีวิตตัวเรา';
      } else {
        statusText = 'มีความเสี่ยงทำร้ายตนเอง ระดับรุนแรงสูงมาก';
        summaryDesc = 'วิกฤตแรงดันจิตใจเข้มข้นสูงสุด โปรดอย่าอยู่คนเดียวตอนนี้เลยคนดี ก๊ะรักและห่วงใยเธอเป็นที่สุด โปรดแวะติดต่อไปยังสายด่วน 1323 หรือพยาบาลสาธารณสุขใกล้บ้านเพื่อช่วยเหลือความเปราะบางอย่างปลอดภัยกุศลยิ่ง';
      }
    } else if (activeScale === 'ST-5') {
      score = finalAnswers.reduce((a, b) => a + b, 0);
      setSavedST5Score(score);
      if (score < 5) {
        statusText = 'ความเครียดระดับต่ำ (ปกติ)';
        summaryDesc = 'สมองของคุณไหลลื่นสบายตัว ไม่มีเรื่องกดทับเป็นปัญหาความเครียด ทำกิจกรรมผัดผ่อนทั่วไปได้สบายเกื้อหนุนใจ';
      } else if (score <= 7) {
        statusText = 'ความเครียดระดับปานกลาง';
        summaryDesc = 'มีความอึดอัดแน่นหน้าอกบางจังหวะ แนะนำหลบไปละหมาดสงบเงียบ จิบชาชักนุ่มๆ แผ่คลื่นฝนป่าในสเตชันสังเคราะห์เสียงบำบัดสัก 10 นาทีนะ';
      } else if (score <= 9) {
        statusText = 'ความเครียดระดับสูงมาก';
        summaryDesc = 'ระดับความร้อนจิตสะสมสูง วิตกกังวลอารมณ์ดุดัน แนะนำให้ผ่อนคลายด้วยกิจกรรมปาดรูป หรือบรีฟปัญหาออกมาในป่าต้นไม้ปัญหากับเราจะดีมากจ้ะ';
      } else {
        statusText = 'ความเครียดรุนแรงวิกฤต';
        summaryDesc = 'ร่างกายกระสับกระส่ายส่งสัญญาณพังปวดหมอง ปวดหัวเบาๆ มีทางออกเสมอน้องรัก ปิดสากลทักษะ และปรึกษาพี่เพื่อคลายเกลียวพะวง';
      }
    }

    // Submit report in real-time to the cloud database mock express API so developers/counselors can review!
    try {
      await onAddAssessment(activeScale, score, statusText, finalAnswers.join(', '));
    } catch (e) {
      console.warn("Backend saving assessment log failure:", e);
    }

    setFinalReport({
      scale: activeScale,
      score,
      title: statusText,
      description: summaryDesc,
      advancementRecommended: recommend
    });
    
    // Switch view to display report summary
    setActiveScale('result');
  };

  const handleCascadeJourney = (targetScale: '9Q' | '8Q' | 'ST-5' | '2Q') => {
    // Reset answers and wizard indices to fresh start
    setAnswers([]);
    setCurrentQuestionIndex(0);
    setFinalReport(null);
    setActiveScale(targetScale);
  };

  return (
    <div className="space-y-6" id="assessment-section-box">
      {/* Dynamic Header */}
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-teal-100 shadow-sm" id="scale-intro-plate">
        <div className="flex items-center gap-2 mb-2">
          <ClipboardCheck className="w-5 h-5 text-teal-600 animate-pulse" />
          <h3 className="font-semibold text-lg text-emerald-950 font-sans">
            ระบบสแกนสมานใจ (Conversational clinical scale)
          </h3>
        </div>
        <p className="text-xs text-slate-500 font-sans leading-relaxed">
          ตามมาตรฐานองค์การอนามัยโลก (WHO) และกรมสุขภาพจิตไทย คัดกรองซึมเศร้า (2Q/9Q) เช็กความปลอดภัย (8Q) และความอบอุ่นระดับความเครียด (ST-5) เพื่อรับรู้ทิศทางลมหายใจตนเองอย่างนุ่มนวล
        </p>

        {/* Dynamic score summary badges in real-time */}
        {(saved2QScore !== null || savedST5Score !== null) && (
          <div className="mt-3 pt-3 border-t border-teal-50 flex flex-wrap gap-2 text-[10px]">
            <span className="text-slate-400 font-sans font-medium">บันทึกตรวจสุขภาพจิตลื่นเซสชัน:</span>
            {saved2QScore !== null && (
              <span className="bg-teal-50 border border-teal-150 text-teal-800 px-2 rounded-full font-medium">
                2Q: {saved2QScore}/2 คะแนน
              </span>
            )}
            {saved9QScore !== null && (
              <span className="bg-sky-50 border border-sky-150 text-sky-800 px-2 rounded-full font-medium">
                9Q: {saved9QScore}/27 คะแนน
              </span>
            )}
            {saved8QScore !== null && (
              <span className="bg-rose-50 border border-rose-150 text-rose-800 px-2 rounded-full font-medium">
                8Q 安全: {saved8QScore} คะแนน
              </span>
            )}
            {savedST5Score !== null && (
              <span className="bg-amber-50 border border-amber-150 text-amber-800 px-2 rounded-full font-medium">
                เครียด (ST-5): {savedST5Score}/15 คะแนน
              </span>
            )}
          </div>
        )}
      </div>

      {activeScale !== 'result' ? (
        /* WIZARD QUESTION STEPS LAYOUT */
        <div className="bg-white rounded-3xl p-6 border border-teal-100 shadow-sm space-y-6 font-sans relative" id="wizard-screen">
          
          {/* Progress Indicator */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-emerald-900">{scaleInfo.title}</span>
              <span>
                ข้อ {currentQuestionIndex + 1} จาก {scaleInfo.questions.length}
              </span>
            </div>
            
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-400 h-2 transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / scaleInfo.questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Question Bubble Conversational Style */}
          <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100/60 relative" id="active-question-card">
            <span className="text-3xl absolute -top-5 left-4 filter drop-shadow">🧕</span>
            <div className="pt-2 text-sm font-semibold text-slate-800 leading-relaxed font-sans">
              "{scaleInfo.questions[currentQuestionIndex]}"
            </div>
          </div>

          {/* Options Selection Buttons */}
          <div className="space-y-2.5">
            {scaleInfo.options.map((opt, i) => (
              <button
                key={i}
                id={`btn-scale-opt-${i}`}
                type="button"
                onClick={() => handleAnswerSelect(opt.value)}
                className="w-full text-left p-3.5 text-xs font-semibold text-slate-700 bg-teal-50/10 hover:bg-emerald-50/60 border border-teal-100 hover:border-emerald-300 rounded-xl transition-all cursor-pointer shadow-xs active:scale-99"
              >
                {opt.text}
              </button>
            ))}
          </div>

          {/* Footer cancel/switch options */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">คัดกรองลับ ปลอบใจสากล ปลอดภัย</span>
            
            {/* Quick swap buttons */}
            <div className="flex gap-2 font-semibold">
              <button
                id="btn-switch-st5"
                onClick={() => handleCascadeJourney('ST-5')}
                className="text-teal-600 hover:underline cursor-pointer"
              >
                เช็กเครียดแทน (ST-5)
              </button>
              <button
                id="btn-switch-2q"
                onClick={() => handleCascadeJourney('2Q')}
                className="text-amber-800 hover:underline cursor-pointer"
              >
                คัดเบื้องต้นใหม่ (2Q)
              </button>
            </div>
          </div>

        </div>
      ) : (
        /* REPORT AND ACTIONABLE OUTCOMES SUMMARY VIEW */
        <div className="bg-white rounded-3xl p-6 border border-teal-100 shadow-sm space-y-6 font-sans" id="reporting-screen">
          <div className="text-center space-y-2 relative pt-2">
            <span className="text-4xl">🌸</span>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-full">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              สรุปทัศนะสุขภาพใจรอบปัจจุบัน
            </div>
            
            <h4 className="text-base font-bold text-slate-800 pt-1 font-sans">
              {finalReport?.scale === '2Q' ? 'ระดับสัญญาณเบื้องต้น 2Q' : 
               finalReport?.scale === '9Q' ? 'ดัชนีระดับอาการซึมเศร้า 9Q' : 
               finalReport?.scale === '8Q' ? 'สเกลประเมินความปลอดภัยชีวิต 8Q' : 
               'สเกลดัชนีความร้อนสับสนประสาท ST-5'}
            </h4>
          </div>

          {/* Result Status Spotlight Card */}
          <div className="p-5 bg-gradient-to-b from-teal-50/40 to-amber-50/20 rounded-2xl border border-teal-100/50 space-y-4 text-center">
            <div className="space-y-0.5">
              <span className="text-[11px] text-slate-400 font-medium">ผลการประเมินวิจัยสรุปได้ว่า:</span>
              <div className="text-lg font-bold text-teal-900 font-sans">
                {finalReport?.title}
              </div>
            </div>

            {/* Score point circle bar */}
            <div className="inline-flex flex-col items-center justify-center p-3.5 bg-white/80 rounded-full border border-teal-150/40 min-w-[70px] aspect-square">
              <span className="text-3xl font-extrabold text-teal-800 font-mono tracking-tighter">
                {finalReport?.score}
              </span>
              <span className="text-[8px] uppercase font-bold text-slate-400">score</span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed max-w-[95%] mx-auto block font-sans">
              🌿 {finalReport?.description}
            </p>
          </div>

          {/* CASCADING FLOW LOGIC BUTTONS */}
          <div className="space-y-3 font-sans" id="cascade-next-actions">
            
            {/* If 2Q recommended advancement to 9Q */}
            {finalReport?.advancementRecommended === '9Q' && (
              <button
                id="btn-advance-9q"
                onClick={() => handleCascadeJourney('9Q')}
                className="w-full py-3.5 px-4 bg-teal-500 hover:bg-teal-600 text-white font-semibold text-xs rounded-2xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 animate-bounce"
              >
                <span>ตรวจลึกระดับ 9Q ตามคำแนะนำสาธารณสุขกันจ้ะ</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {/* If 9Q suggested safety risk 8Q check */}
            {finalReport?.advancementRecommended === '8Q' && (
              <button
                id="btn-advance-8q"
                onClick={() => handleCascadeJourney('8Q')}
                className="w-full py-3.5 px-4 bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs rounded-2xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-white animate-pulse" />
                <span>ประเมินความปลอดภัยดวงใจลึก (8Q)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {/* Standard Helpline quick backup recommendation */}
            <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100 flex items-start gap-3">
              <div className="p-2 bg-white rounded-xl text-rose-500 shadow-xs border border-rose-100">
                <PhoneCall className="w-4 h-4 animate-bounce" />
              </div>
              <div className="text-left space-y-1 flex-1">
                <span className="text-xs font-bold text-rose-900 block font-sans">สายด่วนช่วยเหลือสุขภาพจิต (ตลอด 24 ชั่วโมง)</span>
                <p className="text-[10px] text-slate-500 font-sans">
                  หากพบว่าสภาวะใจดิ่งลงจนเก็บไม่ไหว สายด่วนรัฐ 1323 บริการฟรี ตราบเท่าที่คุณต้องการคนประคองขอบสะหมาน
                </p>
                <a
                  href="tel:1323"
                  className="inline-flex items-center gap-1.5 mt-1.5 text-[11px] font-bold text-rose-700 bg-white border border-rose-200 px-3 py-1 rounded-xl cursor-all-scroll shadow-xs"
                >
                  📞 โทร 1323 ฟรี 24 ชั่วโมง
                </a>
              </div>
            </div>

            {/* Reset / Done button */}
            <div className="flex gap-2 pt-2">
              <button
                id="btn-reset-diagnostic"
                onClick={() => handleCascadeJourney('2Q')}
                className="flex-1 py-3 bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold rounded-2xl cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>เริ่มประเมินความผิดปกติใหม่</span>
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
