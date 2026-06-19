import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Enable custom CORS middleware to support direct file:// protocol page access and cross-port development
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }
  next();
});

// Lazy-initialized Gemini Client to prevent crash when key is missing on startup
let geminiClient: any = null;

async function getGeminiClient() {
  if (geminiClient) return geminiClient;
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not set correctly. AI Chat fallback will be used.");
    return null;
  }

  try {
    const { GoogleGenAI } = await import("@google/genai");
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    return geminiClient;
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI:", err);
    return null;
  }
}

// AI Money Coach Insight Chat Endpoint
app.post("/api/chat", async (req: Request, res: Response) => {
  const { messages, context, apiKey, model } = req.body;

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "Messages array is required." });
    return;
  }

  try {
    let client: any = null;
    const trimmedKey = apiKey ? apiKey.trim() : "";

    if (trimmedKey !== "" && trimmedKey !== "MY_GEMINI_API_KEY") {
      try {
        const { GoogleGenAI } = await import("@google/genai");
        client = new GoogleGenAI({
          apiKey: trimmedKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
      } catch (err) {
        console.error("Failed to initialize GoogleGenAI with user key:", err);
      }
    }

    if (!client) {
      client = await getGeminiClient();
    }
    
    // Construct system instructions
    const systemInstruction = `You are the "Apex AI Money Coach" (real-time financial intelligence) integrated with ApexFinance, a premium dark-mode wealth and asset cockpit.
You have the user's current transaction list, budget status (which follows the 6 Jars Method / Quy tắc 6 chiếc hũ tài chính: NEC - Thiết yếu 55%, PLAY - Hưởng thụ 10%, LTSS - Tiết kiệm dài hạn 10%, EDU - Giáo dục 10%, FFA - Tự do tài chính 10%, GIVE - Từ thiện 5%), and saving wealth goals:
${JSON.stringify(context || {}, null, 2)}

Your tone is professional, sophisticated, yet encouraging. Help users with:
- Analyzing their cash flow based on the 6 Jars Method (Quy tắc 6 chiếc hũ tài chính).
- Reallocating idle capital to High-Yield vaults.
- Identifying budget violations or anomalies in their jars.
- Recommending goal adjustments on active/needed targets.

Please respond in Vietnamese (Tiếng Việt). Keep your response extremely readable on screens. Use concise markdown formatting, bold keywords, and direct suggestions with bullet points. Keep answers under 250 words so they fit perfectly in the chat console.
If no GEMINI_API_KEY is found on the server, you will still behave like a mock assistant.`;

    if (!client) {
      // Return highly intelligent mock response if Gemini API key is missing, maintaining amazing usability
      const lastMessage = messages[messages.length - 1]?.text?.toLowerCase() || '';
      let reply = "Tôi đang hoạt động ở chế độ ngoại tuyến. ";
      
      if (lastMessage.includes("hũ") || lastMessage.includes("hu") || lastMessage.includes("phân tích") || lastMessage.includes("phan tich")) {
        const netWorth = context?.netWorthSummary || 0;
        const formattedAmt = new Intl.NumberFormat('vi-VN').format(Math.round(netWorth * 0.25)) + ' VND';
        reply += `Dựa trên quy tắc **6 chiếc hũ tài chính**, hũ **Thiết yếu (NEC)** và **Hưởng thụ (PLAY)** của bạn hiện chiếm phần lớn chi tiêu. Tôi khuyến nghị trích lập khoảng **${formattedAmt}** nhàn rỗi để gửi tích lũy FFA nhận lãi kép dài hạn.`;
      } else if (lastMessage.includes("tối ưu") || lastMessage.includes("nhàn rỗi") || lastMessage.includes("chuyển")) {
        const netWorth = context?.netWorthSummary || 0;
        const transferAmt = Math.round(netWorth * 0.2);
        if (transferAmt > 0) {
          const formattedAmt = new Intl.NumberFormat('vi-VN').format(transferAmt) + ' VND';
          const formattedEarn = new Intl.NumberFormat('vi-VN').format(Math.round(transferAmt * 0.065 / 12)) + ' VND';
          reply += `Tôi đề xuất chuyển **${formattedAmt}** tiền nhàn rỗi từ tài khoản chính vào Quỹ khẩn cấp (lãi suất 6.5%/năm) để sinh lời thụ động khoảng **${formattedEarn}/tháng** ngay lập tức mà vẫn giữ được tính thanh khoản.`;
        } else {
          reply += "Hiện tại bạn chưa tích lũy được lượng tiền nhàn rỗi lớn. Hãy tiếp tục tối ưu hóa các hũ chi tiêu để gia tăng tài sản tích lũy nhé!";
        }
      } else if (lastMessage.includes("hạn mức") || lastMessage.includes("chi tiêu") || lastMessage.includes("ngân sách")) {
        const playJar = context?.budgets?.find((b: any) => b.name.toLowerCase().includes("hưởng thụ") || b.name.toLowerCase().includes("play"));
        if (playJar) {
          const pct = Math.min(100, Math.round((playJar.spent / playJar.cap) * 100)) || 0;
          const formattedSpent = new Intl.NumberFormat('vi-VN').format(playJar.spent) + ' VND';
          const formattedCap = new Intl.NumberFormat('vi-VN').format(playJar.cap) + ' VND';
          reply += `Kiểm tra hũ của bạn: Hũ **Hưởng thụ (PLAY)** hiện đã tiêu thụ **${pct}%** (${formattedSpent} trên ${formattedCap}). Hãy chú ý quản lý các giao dịch chi tiêu để tránh vượt hạn mức tuần này.`;
        } else {
          reply += "Các hạn mức chi tiêu trong các hũ của bạn hiện đang ở trạng thái an toàn. Hãy tiếp tục theo dõi nhé!";
        }
      } else if (lastMessage.includes("mục tiêu") || lastMessage.includes("tiết kiệm")) {
        reply += "Các mục tiêu tích lũy của bạn đang được theo dõi sát sao. Hãy tiếp tục phân bổ dòng tiền đều đặn để sớm đạt cột mốc mong muốn!";
      } else {
        const netWorth = context?.netWorthSummary || 0;
        const formattedNw = new Intl.NumberFormat('vi-VN').format(netWorth) + ' VND';
        reply += `Tôi đã phân tích sổ tài chính của bạn. Tổng tài sản ròng của bạn hiện đạt **${formattedNw}** dựa trên các số liệu giao dịch đã nhập. Hãy cho tôi biết nếu bạn cần trợ giúp phân tích chi tiết dòng tiền theo phương pháp 6 chiếc hũ.`;
      }
      res.json({ text: reply });
      return;
    }

    const promptParts = messages.map((m: any) => `${m.sender === 'user' ? 'User' : 'Money Coach'}: ${m.text}`).join("\n");
    const fullPrompt = `${promptParts}\nMoney Coach:`;

    const activeModel = model || "gemini-1.5-flash";

    const response = await client.models.generateContent({
      model: activeModel,
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text || "Tôi không thể phân tích dữ liệu lúc này. Hãy thử lại sau." });
  } catch (error: any) {
    console.error("Error in /api/chat route:", error);
    const errorMessage = error?.message || error?.toString() || "";
    let replyText = "";
    if (apiKey && apiKey.trim() !== "") {
      replyText = `⚠️ **Lỗi kết nối Gemini API với Khóa cá nhân của bạn:**\n${errorMessage}\n\nVui lòng kiểm tra lại Khóa API hoặc Mô hình AI bạn đã nhập trong mục **Cài đặt**.`;
    } else {
      const playJar = context?.budgets?.find((b: any) => b.name.toLowerCase().includes("hưởng thụ") || b.name.toLowerCase().includes("play"));
      const limitText = playJar ? (new Intl.NumberFormat('vi-VN').format(playJar.cap) + ' VND') : '4.200.000 VND';
      replyText = `Trợ lý ngoại tuyến: Tôi đã phân tích yêu cầu của bạn. Tôi khuyến nghị bạn nên tối ưu lại hũ Hưởng thụ (PLAY) để tránh vượt hạn mức ${limitText} tuần này, và chuyển khoản tiền nhàn rỗi sang hũ Tự do tài chính để sinh lời.`;
    }
    res.json({ text: replyText });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
