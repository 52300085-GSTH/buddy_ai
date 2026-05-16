import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "");

export async function POST(request: Request) {
  try {
    const { syllabusText, materialsText } = await request.json();

    if (!syllabusText || !materialsText) {
      return NextResponse.json({ error: "Syllabus and Materials text are required" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      You are an expert academic auditor. Compare the following Course Syllabus and the Student's Study Materials.
      Identify specific "Knowledge Gaps" - topics that are required in the syllabus but are either missing, 
      incomplete, or poorly explained in the materials.

      SYLLABUS:
      ${syllabusText.substring(0, 5000)}

      STUDY MATERIALS:
      ${materialsText.substring(0, 10000)}

      Return the gaps as a JSON array of objects. Each object MUST have:
      - title: A short, catchy title (e.g., "MISSING: Asymptotic Analysis")
      - module: Always "Gap Detective"
      - desc: A brief explanation of what is missing.
      - resources: An array of strings representing recommended learning resources (e.g., "YouTube: Big O Notation guide", "Book: CLRS Chapter 4", "Search: Recursion tree method examples")
      - relatedTopics: An array of 2-3 related topics to explore.

      Return ONLY the JSON array. Do not include any other text.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean up potential markdown formatting in response
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    const gaps = JSON.parse(text);
    return NextResponse.json(gaps);

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return NextResponse.json({ error: "Failed to perform AI analysis" }, { status: 500 });
  }
}
