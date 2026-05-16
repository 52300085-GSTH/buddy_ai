import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "");

export async function POST(request: Request) {
  try {
    const { images } = await request.json();

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json({ error: "Images are required" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Cấu hình các phần của tin nhắn: Text + Images
    const prompt = "Hãy đọc và trích xuất toàn bộ văn bản có trong các hình ảnh này. Trả về nội dung văn bản thuần túy, giữ nguyên cấu trúc nếu có thể.";
    
    const imageParts = images.map(b64 => ({
      inlineData: {
        data: b64,
        mimeType: "image/jpeg"
      }
    }));

    const result = await model.generateContent([prompt, ...imageParts]);
    const response = await result.response;
    
    return NextResponse.json({ text: response.text() });

  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return NextResponse.json({ error: "Failed to perform AI Vision analysis" }, { status: 500 });
  }
}
