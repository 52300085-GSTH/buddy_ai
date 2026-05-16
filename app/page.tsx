"use client";

import React, { useState, useRef, ChangeEvent, useEffect } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { DashboardTab } from "../components/tabs/DashboardTab";
import { PathwayTab } from "../components/tabs/PathwayTab";
import { GapDetailTab } from "../components/tabs/GapDetailTab";
import { TutorTab } from "../components/tabs/TutorTab";
import { LibraryTab } from "../components/tabs/LibraryTab";
import { HistoryTab } from "../components/tabs/HistoryTab";
import { UploadedMaterial, Gap, ResolvedLog, AppTab } from "../types";

// Configuration for pdfjs-dist on client-side
if (typeof window !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
}

export default function StudyBuddyDashboard() {
  // --- STATE MANAGEMENT ---
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [selectedGap, setSelectedGap] = useState<Gap | null>(null);
  const [tutorMessages, setTutorMessages] = useState<{ role: "user" | "assistant", content: string }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [pendingVisionFile, setPendingVisionFile] = useState<{ file: File, type: "syllabus" | "material" } | null>(null);

  const [syllabusText, setSyllabusText] = useState("");
  const [materialsText, setMaterialsText] = useState("");

  const [uploadedMaterials, setUploadedMaterials] = useState<UploadedMaterial[]>([]);
  const [gaps, setGaps] = useState<Gap[]>([]);
  const [resolvedLogs, setResolvedLogs] = useState<ResolvedLog[]>([]);

  const syllabusInputRef = useRef<HTMLInputElement>(null);
  const materialInputRef = useRef<HTMLInputElement>(null);

  // --- API FETCHING LOGIC ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mRes, gRes, lRes] = await Promise.all([
          fetch("/api/materials"),
          fetch("/api/gaps"),
          fetch("/api/logs")
        ]);

        const mData = await mRes.json();
        const gData = await gRes.json();
        const lData = await lRes.json();

        if (Array.isArray(mData)) setUploadedMaterials(mData);
        if (Array.isArray(gData)) setGaps(gData);
        if (Array.isArray(lData)) setResolvedLogs(lData);

        const syllabus = mData.find((m: any) => m.desc.includes("Syllabus"));
        if (syllabus) setSyllabusText(syllabus.content || "");

        const otherMaterials = mData.filter((m: any) => !m.desc.includes("Syllabus"));
        setMaterialsText(otherMaterials.map((m: any) => m.content).join(" "));

      } catch (e) {
        console.error("Error fetching data from API", e);
      } finally {
        setIsHydrated(true);
      }
    };
    fetchData();
  }, []);

  const handleClearData = async () => {
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ dữ liệu lịch sử và tài liệu không?")) {
      try {
        await Promise.all([
          fetch("/api/materials", { method: "DELETE" }),
          fetch("/api/gaps", { method: "DELETE" }),
          fetch("/api/logs", { method: "DELETE" })
        ]);
        setUploadedMaterials([]);
        setGaps([]);
        setResolvedLogs([]);
        setSyllabusText("");
        setMaterialsText("");
        setActiveTab("dashboard");
      } catch (e) {
        console.error("Error clearing data", e);
      }
    }
  };

  // --- LOGIC: PDF EXTRACTION ---
  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map((item: any) => item.str).join(" ") + " ";
      }
      return fullText;
    } catch (error) {
      console.error("Error reading PDF:", error);
      return "";
    }
  };

  const extractImagesFromPDF = async (file: File): Promise<string[]> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const images: string[] = [];
      
      // Chúng ta chỉ lấy tối đa 5 trang đầu để tiết kiệm tài nguyên/token
      const pagesToProcess = Math.min(pdf.numPages, 5);
      
      for (let i = 1; i <= pagesToProcess; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          await page.render({ canvasContext: context, viewport }).promise;
          const base64 = canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
          images.push(base64);
        }
      }
      return images;
    } catch (error) {
      console.error("Error rendering PDF to images:", error);
      return [];
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>, type: "syllabus" | "material") => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    const text = await extractTextFromPDF(file);
    
    if (!text || text.trim().length < 50) {
      setPendingVisionFile({ file, type });
      const useVision = confirm("Tài liệu này có vẻ là bản scan (không có text). Bạn có muốn sử dụng AI Vision để quét nội dung không? (Quá trình này có thể mất vài giây)");
      
      if (useVision) {
        setIsProcessing(true);
        try {
          const images = await extractImagesFromPDF(file);
          const visionRes = await fetch("/api/analyze-vision", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ images })
          });
          const visionData = await visionRes.json();
          if (visionData.text) {
            // Proceed with the vision-extracted text
            await saveMaterial(file, visionData.text, type);
          }
        } catch (e) {
          console.error("Vision OCR Error:", e);
          alert("Lỗi khi quét ảnh bằng AI.");
        } finally {
          setIsProcessing(false);
          setPendingVisionFile(null);
        }
      } else {
        setIsProcessing(false);
        setPendingVisionFile(null);
      }
      return;
    }

    await saveMaterial(file, text, type);
  };

  const saveMaterial = async (file: File, text: string, type: "syllabus" | "material") => {
    const newMaterialData = {
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
      status: "Reconciled",
      type: file.name.endsWith(".pdf") ? "PDF" : "DOC",
      added: "Just now",
      desc: type === "syllabus" ? "Syllabus loaded (AI Scan)." : "Material indexed (AI Scan).",
      content: text,
      imgSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuD7sjEQxAyd7IZYGqPcDnYQOe6m4fE0G4odoCk1fDkV6KX3vH2xpMQX1EfW-KlibFUqujESWnDLwVqJQvmioZ3-9LKMCe8wvuVRBIwLqN_sOtswPFNy2Zu_IjcNkQPlRU2QKpBy618jMRE8EwZQBgQs95SzfNzCkV9V5MrDWzlk0LCEHmgfJ75wYr7OYSC2PLGQ6YbaqrN2aG9fV3Q4TVXyvVREPl_DBUWIHRrpiDUC4SqmJ5SGTz4ohKzL09XPWUVgZldSCUbm20Q"
    };

    try {
      const res = await fetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMaterialData)
      });
      const savedMaterial = await res.json();
      setUploadedMaterials(prev => [savedMaterial, ...prev]);

      if (type === "syllabus") setSyllabusText(text);
      else setMaterialsText(prev => prev + " " + text);
    } catch (e) {
      console.error("Error saving material", e);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- LOGIC: ANALYSIS ENGINE (SMART AI VERSION) ---
  const handleAnalyze = async () => {
    if (!syllabusText && !materialsText) {
      alert("Bạn chưa upload bất kỳ tài liệu nào. Vui lòng upload Syllabus và ít nhất một tài liệu học tập!");
      return;
    }
    if (!syllabusText) {
      alert("Bạn chưa upload Syllabus (Đề cương). AI cần Syllabus để biết mục tiêu học tập là gì.");
      return;
    }
    if (!materialsText) {
      alert("Bạn chưa upload Materials (Tài liệu). AI cần tài liệu của bạn để đối soát với Syllabus.");
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Call Gemini API to identify gaps
      const aiRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ syllabusText, materialsText })
      });

      const detectedGaps = await aiRes.json();

      if (aiRes.ok && Array.isArray(detectedGaps) && detectedGaps.length > 0) {
        // 2. Save gaps to DB
        const gRes = await fetch("/api/gaps", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(detectedGaps)
        });
        const savedGaps = await gRes.json();
        setGaps(savedGaps);

        // 3. Save log to DB
        const logData = {
          issue: `AI detected ${detectedGaps.length} conceptual gaps`,
          method: "Gemini 1.5 Flash",
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          confidence: "98%"
        };
        const lRes = await fetch("/api/logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(logData)
        });
        const savedLog = await lRes.json();
        setResolvedLogs(prev => [savedLog, ...prev]);

        setActiveTab("dashboard");
      } else {
        setGaps([]);
        alert("Chúc mừng! Gemini không tìm thấy lỗ hổng kiến thức nào đáng kể.");
      }
    } catch (e) {
      console.error("Error during AI analysis", e);
      alert("Đã xảy ra lỗi khi phân tích bằng AI. Vui lòng thử lại sau.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isHydrated) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-[#006699]/20 border-t-[#006699] rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="bg-gray-50 text-gray-900 font-sans overflow-hidden min-h-screen flex">
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="ml-64 w-full min-h-screen flex flex-col relative bg-gray-50">
        <Navbar activeTab={activeTab} handleClearData={handleClearData} />

        {activeTab === "dashboard" && (
          <DashboardTab
            syllabusInputRef={syllabusInputRef}
            materialInputRef={materialInputRef}
            handleFileUpload={handleFileUpload}
            isProcessing={isProcessing}
            syllabusText={syllabusText}
            uploadedMaterials={uploadedMaterials}
            gaps={gaps}
            handleAnalyze={handleAnalyze}
            setActiveTab={(tab) => {
              setActiveTab(tab);
            }}
            setSelectedGap={setSelectedGap}
          />
        )}

        {activeTab === "pathway" && (
          <PathwayTab setActiveTab={setActiveTab} />
        )}

        {activeTab === "gap-detail" && (
          <GapDetailTab setActiveTab={setActiveTab} gap={selectedGap} />
        )}

        {activeTab === "tutor" && (
          <TutorTab 
            messages={tutorMessages} 
            setMessages={setTutorMessages} 
            materialsText={materialsText}
            gaps={gaps}
          />
        )}

        {activeTab === "library" && (
          <LibraryTab
            materialInputRef={materialInputRef}
            handleFileUpload={handleFileUpload}
            uploadedMaterials={uploadedMaterials}
          />
        )}

        {activeTab === "history" && (
          <HistoryTab resolvedLogs={resolvedLogs} />
        )}
      </main>

      <style dangerouslySetInnerHTML={{
        __html: `
        .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}} />
    </div>
  );
}