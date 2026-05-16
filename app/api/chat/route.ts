import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "");

export async function POST(request: Request) {
  try {
    const { messages, materialsText, gaps } = await request.json();

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const contextPrompt = `
      You are StudyBuddy AI, a personalized academic tutor. 
      The student has uploaded study materials and identified some knowledge gaps.
      
      CONTEXT FROM STUDENT MATERIALS:
      ${materialsText?.substring(0, 15000) || "No materials uploaded yet."}
      
      IDENTIFIED KNOWLEDGE GAPS:
      ${JSON.stringify(gaps)}

      INSTRUCTIONS:
      - Answer questions based on the provided materials if possible.
      - If the topic is in the "Knowledge Gaps", explain it clearly and suggest how to bridge it.
      - Be encouraging, professional, and use a structured format (bullet points, bold text).
      - Keep responses concise but thorough.
    `;

    // Convert message history to Gemini format
    const chat = model.startChat({
      history: messages.slice(0, -1).map((m: any) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      })),
      systemInstruction: contextPrompt,
    });

    const lastMessage = messages[messages.length - 1].content;
    const result = await chat.sendMessage(lastMessage);
    const response = await result.response;
    
    return NextResponse.json({ content: response.text() });

  } catch (error) {
    console.error("AI Tutor Error:", error);
    return NextResponse.json({ error: "Failed to connect to AI Tutor" }, { status: 500 });
  }
}
