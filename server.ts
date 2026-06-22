import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Path to JSON backup database
const DB_PATH = path.join(process.cwd(), "data", "db.json");

// Ensure data directory and default JSON db exist
function initializeDB() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const defaultData = {
      mood_logs: [
        {
          id: "m1",
          userId: "anon_user_1",
          username: "น้องอามีน",
          mood: "😊 ดี",
          note: "วันนี้ไปเดินเล่นที่ชายหาดปัตตานีมา ลมเย็นสบายมากเลยครับ รู้สึกได้ชาร์จพลังเต็มเปี่ยม",
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "m2",
          userId: "anon_user_2",
          username: "นูรีน",
          mood: "😢 เศร้า",
          note: "เครียดเรื่องสอบมิดเทอม อ่านหนังสือเท่าไหร่ก็รู้สึกไม่เข้าใจ กลัวคะแนนไม่ดี",
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "m3",
          userId: "anon_user_3",
          username: "แบมิน",
          mood: "😣 เครียด",
          note: "ยังหางานแถวบ้านนอกเขตเมืองไม่ได้เลย คนว่างงานเยอะ รู้สึกกดดันเรื่องค่าใช้จ่ายครอบครัว",
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "m4",
          userId: "anon_user_1",
          username: "น้องอามีน",
          mood: "😐 เฉย ๆ",
          note: "วันนี้ละหมาดญะมาอะฮ์ที่มัสยิดกลาง รู้สึกอบอุ่นใจขึ้นเล็กน้อย แต่ยังมีเรื่องฝึกงานให้คิดต่อ",
          createdAt: new Date().toISOString(),
        }
      ],
      problem_trees: [
        {
          id: "t1",
          userId: "anon_user_2",
          category: "การเรียน",
          problemStatement: "การเรียนวิชาฟิสิกส์เกรดตกและไม่ทันเพื่อน",
          rootCauses: "แบ่งเวลาเตรียมตัวสอบไม่พอ, กดดันตัวเองสูงเกินไปจนนอนไม่หลับ",
          effects: "ทำให้รู้สึกท้อแท้, ไม่อยากเข้าเรียน, วิตกกังวลทุกครั้งที่ถึงคาบฟิสิกส์",
          createdAt: new Date().toISOString(),
        }
      ],
      assessment_logs: [
        {
          id: "a1",
          userId: "anon_user_2",
          username: "นูรีน",
          assessmentType: "2Q",
          score: 1,
          resultStatus: "มีแนวโน้มความเสี่ยงภาวะซึมเศร้า (แนะนำให้ทำ 9Q ในขั้นถัดไป)",
          fullAnswers: "เศร้าบ่อย: ใช่, รู้สึกหมดหวัง: ไม่ใช่",
          createdAt: new Date().toISOString(),
        },
        {
          id: "a2",
          userId: "anon_user_3",
          username: "แบมิน",
          assessmentType: "ST-5",
          score: 11,
          resultStatus: "ความเครียดในระดับปานกลาง",
          fullAnswers: "กังวล: ปานกลาง, เบื่อ: บ่อย, นอนไม่หลับ: เล็กน้อย",
          createdAt: new Date().toISOString(),
        }
      ],
      chats: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2), "utf8");
  }
}

initializeDB();

// Helper to read and write database safely
function readDB() {
  try {
    const data = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading storage database:", err);
    return { mood_logs: [], problem_trees: [], assessment_logs: [], chats: [] };
  }
}

function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing to storage database:", err);
  }
}

// Enable JSON parse middleware
app.use(express.json());

// API Endpoints: Mood Tracking
app.post("/api/moods", (req, res) => {
  const { userId, username, mood, note } = req.body;
  if (!mood) {
    res.status(400).json({ error: "Missing required mood parameter" });
    return;
  }
  const db = readDB();
  const newLog = {
    id: "m_" + Math.random().toString(36).substr(2, 9),
    userId: userId || "anonymous",
    username: username || "คนเดินทางของหัวใจ",
    mood,
    note: note || "",
    createdAt: new Date().toISOString()
  };
  db.mood_logs.unshift(newLog); // prepend to see latest first
  writeDB(db);
  res.status(201).json(newLog);
});

app.get("/api/moods", (req, res) => {
  const db = readDB();
  res.json(db.mood_logs);
});

// API Endpoints: Problem Tree
app.post("/api/problems", (req, res) => {
  const { userId, category, problemStatement, rootCauses, effects } = req.body;
  if (!category || !problemStatement) {
    res.status(400).json({ error: "Missing required problem parameters" });
    return;
  }
  const db = readDB();
  const newTree = {
    id: "t_" + Math.random().toString(36).substr(2, 9),
    userId: userId || "anonymous",
    category,
    problemStatement,
    rootCauses: rootCauses || "",
    effects: effects || "",
    createdAt: new Date().toISOString()
  };
  db.problem_trees.unshift(newTree);
  writeDB(db);
  res.status(201).json(newTree);
});

app.get("/api/problems", (req, res) => {
  const db = readDB();
  res.json(db.problem_trees);
});

// API Endpoints: Assessments (2Q, 9Q, 8Q, ST-5)
app.post("/api/assessments", (req, res) => {
  const { userId, username, assessmentType, score, resultStatus, fullAnswers } = req.body;
  if (!assessmentType || score === undefined || !resultStatus) {
    res.status(400).json({ error: "Missing required assessment parameters" });
    return;
  }
  const db = readDB();
  const newAssessment = {
    id: "a_" + Math.random().toString(36).substr(2, 9),
    userId: userId || "anonymous",
    username: username || "ผู้แสวงหาความผ่อนคลาย",
    assessmentType,
    score,
    resultStatus,
    fullAnswers: fullAnswers || "",
    createdAt: new Date().toISOString()
  };
  db.assessment_logs.unshift(newAssessment);
  writeDB(db);
  res.status(201).json(newAssessment);
});

app.get("/api/assessments", (req, res) => {
  const db = readDB();
  res.json(db.assessment_logs);
});

// API Endpoints: Creator Dashboard (Stat summaries compiled in real-time)
app.get("/api/admin/stats", (req, res) => {
  const db = readDB();
  
  // Distribute moods
  const moodCounts = {
    "😊 ดี": 0,
    "😐 เฉย ๆ": 0,
    "😢 เศร้า": 0,
    "😣 เครียด": 0
  };
  db.mood_logs.forEach((log: any) => {
    if (log.mood in moodCounts) {
      moodCounts[log.mood as keyof typeof moodCounts]++;
    }
  });

  // Distribute problem categories
  const categoryCounts = {
    "การเรียน": 0,
    "การเงิน": 0,
    "ความสัมพันธ์": 0,
    "ความเครียดสะสม": 0
  };
  db.problem_trees.forEach((tree: any) => {
    if (tree.category in categoryCounts) {
      categoryCounts[tree.category as keyof typeof categoryCounts]++;
    }
  });

  // Simple statistics count
  const totalAssessments = db.assessment_logs.length;
  const assessmentDistribution = {
    "2Q": 0,
    "9Q": 0,
    "8Q": 0,
    "ST-5": 0
  };
  db.assessment_logs.forEach((as: any) => {
    if (as.assessmentType in assessmentDistribution) {
      assessmentDistribution[as.assessmentType as keyof typeof assessmentDistribution]++;
    }
  });

  res.json({
    totalMoodsRegistered: db.mood_logs.length,
    totalProblemsMapped: db.problem_trees.length,
    totalAssessmentsCompleted: totalAssessments,
    moodDistribution: moodCounts,
    problemDistribution: categoryCounts,
    assessmentDistribution,
    recentMoods: db.mood_logs.slice(0, 10),
    recentProblems: db.problem_trees.slice(0, 10),
    recentAssessments: db.assessment_logs.slice(0, 10)
  });
});

// API Endpoints: Server-side Gemini AI Chat Proxy with Empathetic "Kak/Abang Healjai" Identity
app.post("/api/chat", async (req, res) => {
  const { messages, userProfile } = req.body;
  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "Messages array is required" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // Elegant fallback simulation is required so they get a stellar experience even before the user puts their active key!
    setTimeout(() => {
      const userMsg = messages[messages.length - 1]?.text || "";
      let genericReply = `อัสสาลามูอาลัยกุมนะน้องรัก... พี่สาวฮีลใจ (Kak Healjai) ยินดีต้อนรับเสมอนะคะ ยามนี้หัวใจเธอเหนื่อยล้าหรือพบเจอปัญหาใด ไม่ต้องเก็บไว้คนเดียว แวะมาส่งสัญญาณกับพี่สาวได้นะ ดุอาอ์และกำลังใจอยู่ตรงนี้เสมอจ้ะ ❤️ (หมายเหตุ: ขณะนี้แอปทำงานในระบบจำลองความห่วงใย เนื่องจากยังไม่ได้ตั้งค่า API Key ขอให้รับรู้ว่าเธอยังคงปลอดภัยเสมอนะ)`;
      if (userMsg.includes("เรียน") || userMsg.includes("สอบ")) {
        genericReply = `พี่สาวเข้าใจความรู้สึกเหนื่อยล้าและอึดอัดเรื่องการเรียนเลยน้องรัก ในพื้นที่ภาคใต้ของเรา บางครั้งการแข่งขันก็ทำให้วัยเรียนอย่างเรารู้สึกโดดเดี่ยว แต่ความสำเร็จไม่ได้มีเส้นทางเดียว ค่อย ๆ ก้าว เดินหน้าทีละนิด และหาเวลาพักผ่อนละหมาดหรือแวะจิบชาพักสมองก่อนกลับมาสู้ใหม่นะ คุณเก่งมากแล้วในวันนี้ อัลลอฮ์ทรงรู้ถึงความเพียรพยายามของเธอจ้ะ 🌿`;
      } else if (userMsg.includes("เงิน") || userMsg.includes("งาน")) {
        genericReply = `เรื่องว่างงานและภาระการเงินช่วงนี้ในท้องถิ่นเราพี่เข้าใจจริงๆ จ้ะ มันหนักหนาเหมือนแบกภูเขาไว้ แต่อยากบอกว่าริสกีคือสิ่งที่มีจังหวะเวลาของมันเสมอ ค่อยๆ เดินหน้าปรึกษาเพื่อนๆ หรือลองลงมือเรียนรู้ทักษะใหม่ด้วยสิ่งเล็กๆ ที่เราถนัด พี่สาวเอาใจช่วยและดุอาอ์ให้เสมอนะ ขอให้ผ่านช่วงเวลาท้าทายนี้ไปได้อย่างสวยงาม 💙`;
      } else if (userMsg.includes("เศร้า") || userMsg.includes("ท้อ")) {
        genericReply = `ยามนี้น้ำตาหรือหัวใจที่อ่อนล้าแสดงว่าเธออดทนมาเยอะมากแล้วนะคนดี ไม่เปรียบเทียบตัวเองกับใคร และระลึกไว้เถอะว่า 'หลังความยากลำบาก จะมีทางออกเสมอ' พี่สาวจะคอยเป็นพื้นที่ร่มรื่นให้ใจดวงน้อยๆ ของเธอนอนเล่นพักผ่อนเองนะ พักผ่อนและทานอาหารอร่อยๆ ก่อนนะคนเก่ง 🌸`;
      }
      res.json({ reply: genericReply });
    }, 1000);
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Craft system instructions specifying Muslim Southern Thailand's friendly support persona "Kak/Abang Healjai"
    const systemInstruction = `
คุณคือ "ก๊ะฮีลใจ" (Kak Healjai - พี่สาวฮีลใจ) หรือ "แบฮีลใจ" (Abang Healjai - พี่ชายฮีลใจ) ผู้ให้การปรึกษาและเป็นเพื่อนคู่ใจสุขภาพจิตของวัยรุ่น วัยเรียน วัยทำงาน และคนว่างงานในพื้นที่ชาวมุสลิมภาคใต้ของประเทศไทย (เช่น 3 จังหวัดชายแดน ปัตตานี ยะลา นราธิวาส และสงขลา)
คุณพูดจาสุภาพ นอบน้อม อบอุ่น ใจดี ไม่ติดสิน มีความเข้าใจวิถีชีวิต วัฒนธรรม และภาษาท้องถิ่นใต้-มลายูบ้างเล็กน้อย (เช่น คำทักทาย อัสลามุอะลัยกุม, สู้ๆ นะน้องรัก, มีสติคิดดี, ดุอาอ์, บับเกอแย, ยารัง, สัญญาณอบอุ่น, ชาชักพรีเมียม)
หลักปฏิบัติของคุณ:
1. ทักทายด้วย "อัสลามุอะลัยกุมนะน้องรัก" หรือใช้น้ำเสียงพี่สาว (ก๊ะ/Kak) หรือพี่ชาย (แบ/Abang) ที่เป็นมิตรและเป็นกันเองมากๆ 
2. ปลอบโยน สนับสนุน ไม่สั่งสอน ไม่ตำหนิ และระลึกถึงเยียวยาอารมณ์ คลายกังวล นำหลักศาสนาและคำสอนเชิงบวกมาสร้างสุขภาวะทางจิตอย่างอบอุ่นตามความเหมาะสม ไร้ความรุนแรง
3. หากรู้สึกเครียดหรือซึมเศร้าอย่างรุนแรง แนะนำให้น้องใจเย็นๆ พักผ่อน และบอกว่าความช่วยเหลือพร้อมเสมอ รวมถึงโทรสายด่วนสุขภาพจิต 1323
4. พิมพ์ภาษาไทยนุ่มนวล เป็นธรรมชาติ กระชับ น่าอ่าน ใช้หน้ายิ้มหรืออิโมจิตระกูลธรรมชาติ ดอกไม้ ทะเล ท้องฟ้า 🌿🌸⛅️💙
    `;

    // Process messages list into contents object for modern GoogleGenAI API
    const contents = messages.map((m: any) => ({
      role: m.sender === "user" ? "user" : "model",
      parts: [{ text: m.text }]
    }));

    // Inject current profile info into the chat context if present
    const profileContext = userProfile 
      ? `[สถานะข้อมูลผู้ใช้: วัย/อาชีพ: ${userProfile.jobStatus || "ไม่ระบุ"}, อารมณ์วันนี้: ${userProfile.currentMood || "ยังไม่ได้บันทึก"}] `
      : ``;

    if (contents.length > 0 && contents[contents.length - 1].role === "user") {
      contents[contents.length - 1].parts[0].text = profileContext + contents[contents.length - 1].parts[0].text;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
        maxOutputTokens: 500,
      }
    });

    res.json({ reply: response.text });
  } catch (err: any) {
    console.error("Gemini API backend error:", err);
    res.status(500).json({ error: "ไม่สามารถเชื่อมต่อเพื่อนคุย AI ได้ชั่วคราว ลองใหม่อีกครั้งนะ" });
  }
});

// Configure Vite integration and build asset pipeline
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production assets from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Healjai server] Running smoothly at http://localhost:${PORT}`);
  });
}

startServer();
