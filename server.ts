import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.get("/api/ping", (req, res) => {
    res.json({ pong: true, time: new Date().toISOString() });
  });

  // Initialize Gemini according to latest guidelines
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "DUMMY_KEY",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Routes
  app.post("/api/extract", async (req, res) => {
    console.log("Extraction request received:", req.body.mode);
    const { links = [], parameters = [], mode = "synthesis", html = "" } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY is missing from environment");
      return res.status(500).json({ 
        error: "Configuration Error", 
        message: "Gemini API Key is not configured. Please check your Secrets in Settings." 
      });
    }

    try {
      let prompt = "";
      let logs: string[] = [];

      if (mode === "deep-scan") {
        if (html) {
          logs.push("Authentic Source Code Detected. Initializing structural parsing...");
          prompt = `
            Act as an Expert Data Forensic Analyst. I have provided the RAW HTML source code of a Facebook post.
            
            TASK: Extract EVERY real comment, user name, reaction, and timestamp found in the provided HTML code.
            REQUIRED PARAMETERS: ${parameters.join(", ")}
            
            UNBIASED EXTRACTION: Do not invent names or comments. If you don't find real comments, respond with an empty array.
            
            If "Sentiment" is requested, analyze the extracted comment and label it exactly as: "good", "bad", "sad", or "happy".

            HTML CONTENT: 
            ${html.substring(0, 20000)}
            
            Format the output as a clean JSON array of objects.
          `;
        } else if (links && links.length > 0) {
          logs.push(`Attempting direct link access for: ${links[0]}`);
          try {
            const fbRes = await fetch(links[0], {
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
            });
            if (fbRes.status === 403 || fbRes.status === 404 || fbRes.status === 302) {
              return res.status(403).json({ 
                error: "Access Blocked", 
                message: "Meta has blocked direct automated access to this link. To extract real comments, you must use the 'Paste Source Code' method instead.",
                logs: ["Connection established", "Meta Security Shield detected", "Access denied (403)"]
              });
            }
          } catch (e) {
            logs.push("Network timeout or connection refused by Meta servers.");
          }
        }
      }

      if (!prompt) {
        logs.push("Initializing AI Synthesis Engine...");
        prompt = `
          Act as a Social Research Simulator. Generate a HIGH-QUALITY synthetic dataset for testing purposes.
          
          Context: Comments and reactions for Facebook posts: ${links.join(", ")}
          Required Parameters: ${parameters.join(", ")}
          
          SIMULATION RULES:
          - Each entry must be unique and realistic.
          - If "Sentiment" is requested, values MUST be: "good", "bad", "sad", or "happy".
          - Generate 5 robust observations per post.
          
          Format as a clean JSON array of objects.
        `;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const text = response.text || "";
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      
      if (jsonMatch) {
        try {
          const data = JSON.parse(jsonMatch[0]);
          return res.json({ data, logs, authentic: mode === "deep-scan" });
        } catch (e) {
          console.error("JSON Parse Error:", e);
        }
      }

      res.json({ data: [], raw: text, logs });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Processing failure", details: String(error) });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
