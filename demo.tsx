"use client";

import React, { useState, useRef, ChangeEvent, useEffect } from "react";
import * as pdfjsLib from "pdfjs-dist";

// Cấu hình Worker cho pdfjs-dist chạy trên Client-side
if (typeof window !== "undefined") {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
}

// --- INTERFACES ---
interface UploadedMaterial {
    id: number;
    name: string;
    size: string;
    status: "Reconciled" | "Processing..." | "Gaps Found";
    type: string;
    added: string;
    desc: string;
    imgSrc?: string;
}

interface Gap {
    id: number;
    title: string;
    module: string;
    desc: string;
}

interface ResolvedLog {
    id: number;
    issue: string;
    method: string;
    date: string;
    confidence: string;
}

// Dữ liệu mặc định (Mock Data)
const DEFAULT_MATERIALS: UploadedMaterial[] = [
    { id: 1, name: "Balanced Trees & Complexity.pdf", size: "2.4 MB", status: "Reconciled", type: "PDF", added: "2h ago", desc: '"Found 4 mentions of Red-Black Trees..."', imgSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuD7sjEQxAyd7IZYGqPcDnYQOe6m4fE0G4odoCk1fDkV6KX3vH2xpMQX1EfW-KlibFUqujESWnDLwVqJQvmioZ3-9LKMCe8wvuVRBIwLqN_sOtswPFNy2Zu_IjcNkQPlRU2QKpBy618jMRE8EwZQBgQs95SzfNzCkV9V5MrDWzlk0LCEHmgfJ75wYr7OYSC2PLGQ6YbaqrN2aG9fV3Q4TVXyvVREPl_DBUWIHRrpiDUC4SqmJ5SGTz4ohKzL09XPWUVgZldSCUbm20Q" },
    { id: 2, name: "Week 5 - Hash Tables.docx", size: "845 KB", status: "Processing...", type: "DOCX", added: "Analysis in progress", desc: "" }
];

const DEFAULT_LOGS: ResolvedLog[] = [
    { id: 1, issue: "Big O complexity in Recursive calls", method: "AI Synthesis", date: "Oct 12, 2023", confidence: "98%" },
    { id: 2, issue: "Asymmetric Encryption Handshake", method: "Source Mapping", date: "Oct 11, 2023", confidence: "92%" },
];

export default function StudyBuddyDashboard() {
    // --- STATE MANAGEMENT ---
    const [activeTab, setActiveTab] = useState<"dashboard" | "pathway" | "tutor" | "library" | "history" | "gap-detail">("dashboard");
    const [isProcessing, setIsProcessing] = useState(false);
    const [isHydrated, setIsHydrated] = useState(false);

    const [syllabusText, setSyllabusText] = useState("");
    const [materialsText, setMaterialsText] = useState("");

    const [uploadedMaterials, setUploadedMaterials] = useState<UploadedMaterial[]>(DEFAULT_MATERIALS);
    const [gaps, setGaps] = useState<Gap[]>([]);
    const [resolvedLogs, setResolvedLogs] = useState<ResolvedLog[]>(DEFAULT_LOGS);

    const syllabusInputRef = useRef<HTMLInputElement>(null);
    const materialInputRef = useRef<HTMLInputElement>(null);

    // --- LOCAL STORAGE LOGIC ---
    useEffect(() => {
        try {
            const storedMaterials = localStorage.getItem("sb_materials");
            const storedGaps = localStorage.getItem("sb_gaps");
            const storedLogs = localStorage.getItem("sb_logs");
            const storedSyllabus = localStorage.getItem("sb_syllabus");
            const storedMaterialsText = localStorage.getItem("sb_materialsText");

            if (storedMaterials) setUploadedMaterials(JSON.parse(storedMaterials));
            if (storedGaps) setGaps(JSON.parse(storedGaps));
            if (storedLogs) setResolvedLogs(JSON.parse(storedLogs));
            if (storedSyllabus) setSyllabusText(storedSyllabus);
            if (storedMaterialsText) setMaterialsText(storedMaterialsText);
        } catch (e) {
            console.error("Lỗi khi tải LocalStorage", e);
        }
        setIsHydrated(true);
    }, []);

    useEffect(() => {
        if (isHydrated) {
            try {
                localStorage.setItem("sb_materials", JSON.stringify(uploadedMaterials));
                localStorage.setItem("sb_gaps", JSON.stringify(gaps));
                localStorage.setItem("sb_logs", JSON.stringify(resolvedLogs));
                localStorage.setItem("sb_syllabus", syllabusText);
                localStorage.setItem("sb_materialsText", materialsText);
            } catch (e) {
                console.warn("Bộ nhớ LocalStorage đã đầy hoặc lỗi:", e);
            }
        }
    }, [uploadedMaterials, gaps, resolvedLogs, syllabusText, materialsText, isHydrated]);

    const handleClearData = () => {
        if (confirm("Bạn có chắc chắn muốn xóa toàn bộ dữ liệu lịch sử và tài liệu không?")) {
            localStorage.clear();
            setUploadedMaterials(DEFAULT_MATERIALS);
            setGaps([]);
            setResolvedLogs(DEFAULT_LOGS);
            setSyllabusText("");
            setMaterialsText("");
            setActiveTab("dashboard");
        }
    };

    // --- LOGIC: XỬ LÝ PDF & ĐỐI SOÁT ---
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
            console.error("Lỗi khi đọc PDF:", error);
            return "";
        }
    };

    const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>, type: "syllabus" | "material") => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsProcessing(true);
        const text = await extractTextFromPDF(file);

        const newMaterial: UploadedMaterial = {
            id: Date.now(),
            name: file.name,
            size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
            status: "Reconciled",
            type: file.name.endsWith(".pdf") ? "PDF" : "DOC",
            added: "Just now",
            desc: type === "syllabus" ? "Syllabus loaded successfully." : "Material indexed."
        };
        setUploadedMaterials(prev => [newMaterial, ...prev]);

        if (type === "syllabus") setSyllabusText(text);
        else setMaterialsText(text);

        setIsProcessing(false);
    };

    const handleAnalyze = () => {
        setIsProcessing(true);
        const textSyllabus = syllabusText || "1. Basic programming concepts.\n2. Must understand the core Algorithm.\n3. Need to implement a complex Data Structure.\n4. Complete the performance Analysis.";
        const textMaterials = materialsText || "Basic programming concepts are covered. We also focus on coding syntax.";

        const targetKeywords = ["algorithm", "data structure", "analysis"];
        const detectedGaps: Gap[] = [];
        const syllabusLines = textSyllabus.split(/\n|\. /);
        const lowerMaterials = textMaterials.toLowerCase();

        syllabusLines.forEach((line, index) => {
            const cleanLine = line.trim();
            if (cleanLine.length < 5) return;

            const lowerLine = cleanLine.toLowerCase();
            const matchedKeyword = targetKeywords.find((kw) => lowerLine.includes(kw));

            if (matchedKeyword) {
                const corePhrase = lowerLine.substring(0, 20);
                if (!lowerMaterials.includes(corePhrase)) {
                    detectedGaps.push({
                        id: Date.now() + index,
                        title: `MISSING: ${matchedKeyword.toUpperCase()}`,
                        module: "Gap Detective",
                        desc: `Syllabus requires: "${cleanLine}" but it was NOT found in your Materials.`
                    });
                }
            }
        });

        if (detectedGaps.length > 0) {
            setGaps(detectedGaps);
            setResolvedLogs(prev => [
                {
                    id: Date.now(),
                    issue: `Detected ${detectedGaps.length} critical gaps`,
                    method: "Deep Analysis",
                    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    confidence: "95%"
                },
                ...prev
            ]);
        } else {
            setGaps([]);
            alert("Mọi mục tiêu (Algorithm, Data Structure, Analysis) đều đã có mặt trong Materials!");
        }

        setIsProcessing(false);
    };

    if (!isHydrated) return null;

    // ============================================================================
    // RENDER: DASHBOARD
    // ============================================================================
    const renderDashboard = () => (
        <div className="mt-16 p-8 grid grid-cols-12 gap-6 h-[calc(100vh-64px)] overflow-hidden">
            <div className="col-span-3 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Syllabus</h2>
                        <span className="material-symbols-outlined text-[#006699] text-[20px]">description</span>
                    </div>
                    <input type="file" accept="application/pdf" className="hidden" ref={syllabusInputRef} onChange={(e) => handleFileUpload(e, "syllabus")} />
                    <div onClick={() => syllabusInputRef.current?.click()} className="border-2 border-dashed border-blue-200 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-2 bg-blue-50/50 hover:bg-blue-50 transition-colors cursor-pointer group">
                        <span className="material-symbols-outlined text-blue-300 text-[40px] group-hover:text-[#006699] transition-colors">
                            {isProcessing && !syllabusText ? "hourglass_empty" : "cloud_upload"}
                        </span>
                        <p className="text-sm text-gray-600">
                            {syllabusText ? "Syllabus Uploaded ✓" : "Drag or click to upload"}
                            <br /><span className="opacity-60 text-[11px]">PDF up to 10MB</span>
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Lecture Materials</h2>
                        <input type="file" accept="application/pdf" className="hidden" ref={materialInputRef} onChange={(e) => handleFileUpload(e, "material")} />
                        <button onClick={() => materialInputRef.current?.click()} className="text-[#006699] hover:bg-blue-50 p-1 rounded-full">
                            <span className="material-symbols-outlined text-[20px]">add</span>
                        </button>
                    </div>
                    <div className="space-y-3 overflow-y-auto flex-1 custom-scrollbar pr-1">
                        {uploadedMaterials.slice(0, 4).map((file) => (
                            <div key={file.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                <div className="flex items-center gap-3">
                                    <span className={`material-symbols-outlined opacity-70 ${file.status === "Gaps Found" ? 'text-red-500' : 'text-blue-500'}`}>
                                        {file.type === "PDF" ? "picture_as_pdf" : "description"}
                                    </span>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-gray-800 truncate w-28">{file.name}</span>
                                        <span className="text-[10px] text-gray-500">{file.size} • {file.status}</span>
                                    </div>
                                </div>
                                {file.status === "Reconciled" && <span className="material-symbols-outlined text-[#006699] text-[20px]">check_circle</span>}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="col-span-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
                <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 flex flex-col items-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#0F2035] to-[#006699]"></div>
                    <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">Knowledge Coverage</h2>
                    <div className="relative w-48 h-48 mb-8">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle className="text-gray-100" cx="50" cy="50" fill="transparent" r="40" stroke="currentColor" strokeWidth="12"></circle>
                            <circle cx="50" cy="50" fill="transparent" r="40" stroke="url(#gradient)" strokeDasharray="251.2" strokeDashoffset="75.36" strokeLinecap="round" strokeWidth="12"></circle>
                            <defs>
                                <linearGradient id="gradient" x1="0%" x2="100%" y1="0%" y2="100%">
                                    <stop offset="0%" stopColor="#0F2035"></stop>
                                    <stop offset="100%" stopColor="#006699"></stop>
                                </linearGradient>
                            </defs>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-bold text-[#006699]">{gaps.length > 0 ? "55%" : "85%"}</span>
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">Covered</span>
                        </div>
                    </div>
                    <button onClick={handleAnalyze} disabled={isProcessing} className="bg-[#006699] text-white py-3 px-8 rounded-xl font-semibold text-sm flex items-center gap-3 hover:bg-[#004d75] shadow-[0_0_15px_rgba(0,102,153,0.4)] active:scale-95 transition-all">
                        <span className="material-symbols-outlined">{isProcessing ? "sync" : "analytics"}</span>
                        {isProcessing ? "Analyzing..." : "Analyze Gaps"}
                    </button>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex-1">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-800">Visual Roadmap</h2>
                    </div>
                    <div className="relative space-y-6 pl-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-200">
                        <div className="relative">
                            <div className="absolute -left-[27px] top-1 w-6 h-6 rounded-full bg-[#006699] border-4 border-white z-10"></div>
                            <div className="flex flex-col gap-1">
                                <span className="text-xs font-bold text-[#006699] uppercase">Week 04 — Algorithms</span>
                                <p className="text-xs text-gray-600">Sorting basics, Big O notation fully reconciled.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-span-3 flex flex-col gap-6 overflow-hidden h-full">
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <span className="material-symbols-outlined text-red-600">troubleshoot</span> Gap Detective
                    </h2>
                    <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">{gaps.length} Critical</span>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
                    {gaps.length === 0 ? (
                        <p className="text-sm text-gray-500 italic px-2">No gaps detected yet. Click "Analyze Gaps" to start.</p>
                    ) : (
                        gaps.map((gap) => (
                            <div key={gap.id} onClick={() => setActiveTab("gap-detail")} className="group bg-white border-l-4 border-l-red-600 rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md hover:ring-2 hover:ring-red-100 transition-all cursor-pointer">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-bold text-red-600 uppercase truncate pr-2">{gap.title}</span>
                                    <span className="text-[10px] text-gray-400">{gap.module}</span>
                                </div>
                                <p className="text-xs text-gray-700 mb-4 line-clamp-3">{gap.desc}</p>
                                <button className="w-full bg-gray-50 text-[#006699] hover:bg-[#006699] hover:text-white py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all">
                                    <span className="material-symbols-outlined text-[16px]">visibility</span> View Detail
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );

    // ============================================================================
    // RENDER: LEARNING PATHWAY
    // ============================================================================
    const renderPathway = () => (
        <div className="mt-16 p-8 max-w-7xl mx-auto w-full h-[calc(100vh-64px)] overflow-y-auto custom-scrollbar">
            <div className="grid grid-cols-12 gap-8 items-start">
                {/* Left: Pathway Timeline */}
                <div className="col-span-8">
                    <header className="mb-8">
                        <h2 className="text-3xl font-bold text-gray-800 mb-2">Lộ trình Cá nhân hóa</h2>
                        <p className="text-gray-500 text-sm">Kiến trúc học tập chuyên sâu dựa trên mục tiêu Khoa học Máy tính của bạn.</p>
                    </header>

                    <div className="space-y-8 relative">
                        {/* Timeline Line Global */}
                        <div className="absolute left-[23px] top-4 bottom-0 w-[2px] bg-gradient-to-b from-[#006699] via-[#006699]/50 to-gray-200"></div>

                        {/* Module 1: Completed */}
                        <div className="relative pl-16">
                            <div className="absolute left-0 top-0 w-12 h-12 rounded-full bg-teal-600 text-white flex items-center justify-center z-10 shadow-sm border-4 border-gray-50">
                                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <span className="bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-[10px] font-bold mb-2 inline-block">CƠ BẢN</span>
                                        <h3 className="text-xl font-bold text-gray-800">Cấu trúc dữ liệu tuyến tính</h3>
                                    </div>
                                    <span className="text-sm font-bold text-teal-600">Hoàn thành</span>
                                </div>
                                <p className="text-sm text-gray-500">Arrays, Linked Lists, Stacks, và Queues. Nắm vững độ phức tạp thời gian cơ bản.</p>
                            </div>
                        </div>

                        {/* Module 2: Active */}
                        <div className="relative pl-16">
                            <div className="absolute left-0 top-0 w-12 h-12 rounded-full bg-[#006699] text-white flex items-center justify-center z-10 shadow-md ring-4 ring-blue-100 border-2 border-white">
                                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-md border-2 border-[#006699]/30">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <span className="bg-blue-50 text-[#006699] px-3 py-1 rounded-full text-[10px] font-bold mb-2 inline-block">ĐANG HỌC</span>
                                        <h3 className="text-xl font-bold text-gray-800">Cấu trúc dữ liệu nâng cao</h3>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-2xl font-bold text-[#006699]">65%</span>
                                        <p className="text-xs text-gray-500 font-medium">Tiến độ</p>
                                    </div>
                                </div>

                                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden mb-6">
                                    <div className="bg-[#006699] h-full rounded-full" style={{ width: '65%' }}></div>
                                </div>

                                {/* AI Priority Alert */}
                                <div className="bg-red-50 p-4 rounded-xl flex items-start gap-4 border border-red-100">
                                    <span className="material-symbols-outlined text-red-500 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
                                    <div className="flex-grow">
                                        <p className="font-bold text-red-800 text-sm mb-1">AI Priority: Lỗ hổng kiến thức</p>
                                        <p className="text-xs text-gray-600">Hệ thống phát hiện sự thiếu hụt trong <span className="font-bold">Phân tích Thuật toán</span>. Điều này ảnh hưởng đến kết quả mô-đun này.</p>
                                    </div>
                                    <button onClick={() => setActiveTab("gap-detail")} className="bg-red-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-700 transition-colors shadow-sm whitespace-nowrap">
                                        Bổ sung ngay
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Module 3: Locked */}
                        <div className="relative pl-16">
                            <div className="absolute left-0 top-0 w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center z-10 border-4 border-gray-50">
                                <span className="material-symbols-outlined">lock</span>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 opacity-60">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <span className="bg-gray-100 text-gray-500 px-3 py-1 rounded-full text-[10px] font-bold mb-2 inline-block">TIẾP THEO</span>
                                        <h3 className="text-xl font-bold text-gray-800">Lý thuyết Đồ thị & Duyệt</h3>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-500">BFS, DFS và các thuật toán đường đi ngắn nhất. Yêu cầu hoàn thành Cấu trúc dữ liệu nâng cao.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Stats & Insights */}
                <div className="col-span-4 sticky top-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">Tổng quan tiến độ</h4>
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
                                <p className="text-3xl font-bold text-[#006699] mb-1">12<span className="text-lg text-gray-400">/20</span></p>
                                <p className="text-[10px] font-medium text-gray-500 uppercase">Mô-đun</p>
                            </div>
                            <div className="bg-red-50 p-4 rounded-xl text-center border border-red-100 cursor-pointer hover:bg-red-100 transition-colors" onClick={() => setActiveTab("gap-detail")}>
                                <p className="text-3xl font-bold text-red-600 mb-1">01</p>
                                <p className="text-[10px] font-medium text-red-500 uppercase">Lỗ hổng (Gap)</p>
                            </div>
                        </div>
                        <div className="space-y-5">
                            <div>
                                <div className="flex justify-between mb-1">
                                    <span className="text-xs font-bold text-gray-600">Độ thông thạo tổng thể</span>
                                    <span className="text-xs font-bold text-gray-800">74%</span>
                                </div>
                                <div className="w-full bg-gray-100 h-1.5 rounded-full">
                                    <div className="bg-teal-500 h-full rounded-full" style={{ width: '74%' }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between mb-1">
                                    <span className="text-xs font-bold text-gray-600">Thời gian học tập</span>
                                    <span className="text-xs font-bold text-gray-800">148h</span>
                                </div>
                                <div className="w-full bg-gray-100 h-1.5 rounded-full">
                                    <div className="bg-[#006699] h-full rounded-full" style={{ width: '85%' }}></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                            <h4 className="text-sm font-bold text-gray-800">Đề xuất Tài liệu</h4>
                        </div>
                        <div className="p-4 space-y-4">
                            <div className="flex gap-4 group cursor-pointer">
                                <div className="w-12 h-16 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
                                    <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCrstZnNvu2PBFupT_Q5g944pOwsOnHS_ZIvSfb0EdeywH9SRYn7ufhVi8aPyhDoFV72iVzxFTmp8Pt4xLJ1Iz-42uHKsQ_da3HLKPyZhgdPYjXax2CnJamW9iB5dtshs8UatZD5xATClqJY6JZQe-9bNi72BGGlMlwLrqGcfZdQ7sly1mYao-_mGggmJhzEBv7SsaV9nRhL8ERQ61B7p1u3NiIFprMwRcumqlDhbka1DYelk4MwORgvwRi5PSvo0I9MyaZKOKDDSI" alt="Resource 1" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[#006699] group-hover:underline line-clamp-1">Introduction to Algorithms</p>
                                    <p className="text-xs text-gray-500 mt-1">Chương 4: Phân tích đệ quy</p>
                                </div>
                            </div>
                            <div className="flex gap-4 group cursor-pointer">
                                <div className="w-12 h-16 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
                                    <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD_JsVBmX2Ofklhv2Cg_Gw2OEn7zwQVfNi2jb6BTOik1lgJ1_eqSYBxmng7GIP1Sxd-JvYHrfgPlSrabXpv0KtxLjbd6ARhigIRi3IHvyGM5svsSHOxVEFPepD_d8yPA4UeiAAUu7lmk_zr9pROJIAVBqQT885DwDgw3wmnMKrrK4TOGuFdOXn031zn-QWQ5COpnjXnZUGRNCBUgK24nMuYehdgOD2begPciX8s9kMW8PoWJeYQUeWOwxhsjCaPuneDV92a4he4YHU" alt="Resource 2" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[#006699] group-hover:underline line-clamp-1">Interactive Visualization</p>
                                    <p className="text-xs text-gray-500 mt-1">Cấu trúc cây AVL & Đỏ-Đen</p>
                                </div>
                            </div>
                        </div>
                        <button className="w-full py-3 text-xs font-bold text-[#006699] bg-gray-50 hover:bg-gray-100 transition-colors border-t border-gray-100">
                            Xem tất cả tài nguyên
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    // ============================================================================
    // RENDER: GAP DETAIL (Knowledge Gap Resolution)
    // ============================================================================
    const renderGapDetail = () => (
        <div className="mt-16 p-8 max-w-7xl mx-auto w-full h-[calc(100vh-64px)] overflow-y-auto custom-scrollbar">

            {/* Cụm Nút Back giả lập */}
            <div className="mb-6">
                <button onClick={() => setActiveTab("dashboard")} className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#006699] transition-colors">
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span> Trở lại
                </button>
            </div>

            <div className="mb-8 flex justify-between items-end">
                <div>
                    <div className="flex items-center gap-3 mb-3">
                        <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">Conflict Detected</span>
                        <span className="text-gray-400 text-xs font-bold">ID: KG-204-ASYMPT</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800">Asymptotic Analysis</h2>
                    <p className="text-gray-500 text-sm mt-2">Reconciling notation discrepancies between Week 3 Lectures and Algorithm Textbook (Vol 1).</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-6 py-2 bg-white border border-[#006699] text-[#006699] font-bold text-sm rounded-xl hover:bg-blue-50 transition-all active:scale-95 flex items-center gap-2 shadow-sm">
                        <span className="material-symbols-outlined text-[18px]">bookmark_add</span> Thêm vào ôn tập
                    </button>
                    <button onClick={() => setActiveTab("tutor")} className="px-6 py-2 bg-[#006699] text-white font-bold text-sm rounded-xl shadow-sm hover:opacity-90 transition-all active:scale-95 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px]">chat_bubble</span> Hỏi AI Tutor
                    </button>
                </div>
            </div>

            {/* Progress Tracker */}
            <div className="bg-white rounded-xl p-6 mb-8 grid grid-cols-4 gap-8 shadow-sm border border-gray-100">
                <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Mastery Level</span>
                    <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold text-[#006699]">64%</span>
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="w-[64%] h-full bg-[#006699]"></div>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col gap-2 border-l border-gray-100 pl-8">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Sources</span>
                    <span className="text-2xl font-bold text-gray-800">02</span>
                </div>
                <div className="flex flex-col gap-2 border-l border-gray-100 pl-8">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Confidence Score</span>
                    <span className="text-2xl font-bold text-teal-600">High</span>
                </div>
                <div className="flex flex-col gap-2 border-l border-gray-100 pl-8">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Estimated Study</span>
                    <span className="text-2xl font-bold text-gray-800">12m</span>
                </div>
            </div>

            {/* Grid Layout */}
            <div className="grid grid-cols-12 gap-8">

                {/* Lõi (Split View + AI Summary) */}
                <div className="col-span-8 flex flex-col gap-6">
                    <div className="grid grid-cols-2 gap-6">
                        {/* Source A */}
                        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-400 border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-blue-500">description</span>
                                    <span className="text-sm font-bold text-gray-800">Lecture Notes: Week 3</span>
                                </div>
                                <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[10px] font-bold">PDF-01</span>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg font-mono text-[13px] text-gray-600 leading-relaxed border border-gray-200">
                                <p>"In Big-O notation, we focus strictly on the <mark className="bg-yellow-200/50 px-1 rounded">upper bound</mark>. For most sorting algorithms, we assume an average case equal to worst case unless specified..."</p>
                            </div>
                        </div>

                        {/* Source B */}
                        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-teal-500 border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-teal-600">menu_book</span>
                                    <span className="text-sm font-bold text-gray-800">CLRS Algorithms Textbook</span>
                                </div>
                                <span className="bg-teal-50 text-teal-700 px-2 py-0.5 rounded text-[10px] font-bold">PG-44</span>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg font-mono text-[13px] text-gray-600 leading-relaxed border border-gray-200">
                                <p>"Big-O (O) describes the upper bound, while <mark className="bg-teal-100 px-1 rounded">Big-Theta (Θ)</mark> represents a tight bound. These are distinct and should not be conflated in formal analysis."</p>
                            </div>
                        </div>
                    </div>

                    {/* AI-Generated Resolution */}
                    <div className="bg-blue-50/50 rounded-xl border border-blue-100 p-8 relative overflow-hidden mt-2">
                        <div className="absolute top-4 right-4 opacity-5 text-[#006699]">
                            <span className="material-symbols-outlined text-[100px]">auto_awesome</span>
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="material-symbols-outlined text-[#006699]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                                <h3 className="text-xl font-bold text-[#006699]">AI Reconciliation</h3>
                            </div>
                            <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                                <p>The conflict arises from the lecture's <strong>colloquial usage</strong> vs. the textbook's <strong>formal definitions</strong>. The lecture slides simplify notation for introductory sorting, while the textbook requires rigorous distinction for advanced complexity proofs.</p>
                                <ul className="list-disc pl-5 space-y-2 text-gray-600">
                                    <li><strong>Resolution:</strong> Use Big-O for general bounds, but switch to Big-Theta when describing the "average-tight" performance of Mergesort.</li>
                                    <li><strong>Actionable:</strong> Update your flashcard deck "Sorting Fundamentals" to include Theta notation definitions.</li>
                                </ul>
                            </div>
                            <div className="mt-8 flex gap-6">
                                <button className="text-[#006699] font-bold text-sm flex items-center gap-1 hover:underline">
                                    Verify with Source citations <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                                </button>
                                <button className="text-gray-500 font-bold text-sm flex items-center gap-1 hover:text-gray-700 hover:underline">
                                    Export Summary <span className="material-symbols-outlined text-[16px]">file_download</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Cột Phụ (Related / Path) */}
                <div className="col-span-4 flex flex-col gap-6">
                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                        <h4 className="text-sm font-bold text-gray-800 mb-4">Related Concepts</h4>
                        <div className="flex flex-wrap gap-2">
                            <span className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-gray-200 cursor-pointer transition-colors">Complexity Theory</span>
                            <span className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-gray-200 cursor-pointer transition-colors">Big-Omega</span>
                            <span className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-gray-200 cursor-pointer transition-colors">Recursion Trees</span>
                            <span className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-gray-200 cursor-pointer transition-colors">Master Theorem</span>
                        </div>
                    </div>

                    <div className="bg-[#0F2035] text-white rounded-xl shadow-md p-6 overflow-hidden relative">
                        <div className="absolute -bottom-4 -right-4 opacity-10">
                            <span className="material-symbols-outlined text-[120px]">psychology</span>
                        </div>
                        <h4 className="text-sm font-bold mb-6 text-white/70">Up Next in Pathway</h4>
                        <div className="space-y-4 relative z-10">
                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center shrink-0">
                                    <span className="material-symbols-outlined text-[16px] text-white">check</span>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-white">Time Complexity</p>
                                    <p className="text-[10px] text-white/50">Completed 2h ago</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full border-2 border-[#006699] flex items-center justify-center shrink-0">
                                    <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-blue-200">Space Complexity</p>
                                    <p className="text-[10px] text-blue-200/70">In Progress</p>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => setActiveTab("pathway")} className="w-full mt-8 py-3 bg-[#006699] rounded-xl text-sm font-bold hover:bg-blue-600 transition-all relative z-10">View Pathway</button>
                    </div>
                </div>
            </div>
        </div>
    );

    // ============================================================================
    // RENDER: AI TUTOR
    // ============================================================================
    const renderTutor = () => (
        <div className="flex flex-col relative h-[calc(100vh-64px)] w-full">
            <section className="flex-grow flex flex-col px-8 pt-8 pb-32 max-w-5xl mx-auto w-full overflow-y-auto custom-scrollbar">
                <div className="flex justify-end mb-8">
                    <div className="bg-[#006699] text-white p-4 rounded-xl rounded-tr-none max-w-xl shadow-sm">
                        <p className="text-sm font-medium">Hãy giải thích về Asymptotic Analysis và so sánh O(n) với O(n^2).</p>
                    </div>
                </div>
                <div className="flex gap-6 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-teal-600 flex-shrink-0 flex items-center justify-center shadow-md">
                        <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
                    </div>
                    <div className="space-y-6 flex-grow">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-[#006699]">Asymptotic Analysis (Phân tích Tiệm cận)</h2>
                                <span className="bg-blue-50 text-[#006699] px-3 py-1 rounded-full text-xs font-bold">COMPUTER SCIENCE</span>
                            </div>
                            <div className="space-y-4 text-gray-800">
                                <p className="text-sm leading-relaxed">
                                    <strong>Asymptotic Analysis</strong> is a technique to describe the limiting behavior of a function as its input tends toward a large value.
                                    <br /><span className="text-gray-500 italic">Trong khoa học máy tính, đây là phương pháp đánh giá hiệu suất của thuật toán khi kích thước đầu vào (n) tăng dần lên vô hạn.</span>
                                </p>
                                <div className="grid grid-cols-2 gap-4 py-4">
                                    <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-teal-500">
                                        <h3 className="text-sm font-bold text-teal-600 mb-1">O(n) - Linear Time</h3>
                                        <p className="text-xs text-gray-600">Thời gian chạy tăng tỷ lệ thuận với dữ liệu.</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-red-500">
                                        <h3 className="text-sm font-bold text-red-600 mb-1">O(n²) - Quadratic Time</h3>
                                        <p className="text-xs text-gray-600">Thời gian chạy tăng theo bình phương dữ liệu.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3 items-center">
                            <span className="text-xs font-bold text-gray-400">Sources:</span>
                            <div className="flex items-center gap-1 bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-200 cursor-pointer transition-colors">
                                <span className="material-symbols-outlined text-sm text-gray-600">menu_book</span>
                                <span className="text-[11px] font-semibold text-gray-600">Cormen, T. H. et al - Introduction to Algorithms</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-gray-50 via-gray-50/95 to-transparent z-40">
                <div className="max-w-4xl mx-auto bg-white shadow-lg border border-gray-200 rounded-2xl p-2 flex items-end gap-3">
                    <button className="p-3 text-gray-400 hover:text-[#006699] transition-colors rounded-full hover:bg-blue-50">
                        <span className="material-symbols-outlined">attach_file</span>
                    </button>
                    <div className="flex-grow">
                        <textarea className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm py-3 resize-none max-h-32 min-h-[48px] text-gray-800" placeholder="Hỏi StudyBuddy về bất kỳ chủ đề học thuật nào..."></textarea>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="bg-[#006699] text-white p-3 w-12 h-12 rounded-xl flex items-center justify-center hover:bg-[#004d75] active:scale-95 transition-all shadow-md shadow-[#006699]/30">
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    // ============================================================================
    // RENDER: SMART LIBRARY
    // ============================================================================
    const renderLibrary = () => (
        <div className="mt-16 p-8 h-[calc(100vh-64px)] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Library Documents</h2>
            </div>
            <div className="grid grid-cols-12 gap-6 pb-12">
                {uploadedMaterials.map(file => (
                    <div key={file.id} className="col-span-12 sm:col-span-6 lg:col-span-4 xl:col-span-3 bg-white rounded-xl shadow-sm overflow-hidden group hover:ring-2 hover:ring-[#006699]/20 transition-all cursor-pointer border border-gray-100">
                        <div className={`h-32 relative ${file.status === "Processing..." ? "flex items-center justify-center bg-gray-100" : "bg-gray-200"}`}>
                            {file.status === "Processing..." ? (
                                <div className="w-10 h-10 border-4 border-[#006699]/20 border-t-[#006699] rounded-full animate-spin"></div>
                            ) : (
                                file.imgSrc && <img className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500" src={file.imgSrc} alt="Cover" />
                            )}
                            <div className="absolute top-2 right-2 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-md text-[10px] font-bold text-[#006699]">{file.type}</div>
                        </div>
                        <div className="p-4">
                            <h4 className="text-sm font-bold text-gray-800 line-clamp-1 mb-2">{file.name}</h4>
                            <div className="flex items-center gap-2 mb-3">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${file.status === 'Reconciled' ? 'bg-cyan-50 text-cyan-800' : 'bg-blue-50 text-[#006699]'}`}>{file.status}</span>
                                <span className="text-[10px] text-gray-500">{file.size}</span>
                            </div>
                            <p className="text-xs text-gray-500 italic line-clamp-2 mb-4">{file.desc}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    // ============================================================================
    // RENDER: HISTORY (RECONCILIATION)
    // ============================================================================
    const renderHistory = () => (
        <div className="mt-16 p-8 max-w-7xl mx-auto h-[calc(100vh-64px)] overflow-y-auto custom-scrollbar">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-gray-800">Reconciliation History</h2>
                    <p className="text-sm text-gray-500 mt-2">Visualizing your academic growth and knowledge reconciliation journey.</p>
                </div>
            </div>
            <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-12">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-gray-800">Resolved Gaps Log</h3>
                        <span className="bg-blue-50 text-[#006699] px-3 py-1 rounded-full text-xs font-bold">{resolvedLogs.length} Events Recorded</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-xs text-gray-500 font-semibold uppercase">
                                <tr>
                                    <th className="p-4 rounded-l-lg">Issue Identified</th>
                                    <th className="p-4">Resolution Method</th>
                                    <th className="p-4">Date</th>
                                    <th className="p-4 rounded-r-lg text-right">Confidence</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm text-gray-700">
                                {resolvedLogs.map(log => (
                                    <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="p-4 font-medium">{log.issue}</td>
                                        <td className="p-4"><span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md text-[11px] font-semibold">{log.method}</span></td>
                                        <td className="p-4 text-gray-500">{log.date}</td>
                                        <td className="p-4 text-right font-bold text-[#006699]">{log.confidence}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="bg-gray-50 text-gray-900 font-sans overflow-hidden min-h-screen flex">
            <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

            {/* SIDEBAR */}
            <aside className="bg-[#0F2035] h-screen w-64 fixed left-0 top-0 shadow-xl flex flex-col py-8 z-50">
                <div className="px-6 mb-10 flex flex-col gap-1">
                    <span className="text-2xl font-bold text-white">StudyBuddy AI</span>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Academic Intelligence</span>
                </div>

                <nav className="flex-1 px-3 space-y-2">
                    <button onClick={() => setActiveTab("dashboard")} className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'dashboard' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}>
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'dashboard' ? "'FILL' 1" : "'FILL' 0" }}>dashboard</span>
                        <span className="text-sm font-semibold">Dashboard</span>
                    </button>

                    <button onClick={() => setActiveTab("pathway")} className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'pathway' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}>
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'pathway' ? "'FILL' 1" : "'FILL' 0" }}>route</span>
                        <span className="text-sm font-semibold">Learning Pathway</span>
                    </button>

                    <button onClick={() => setActiveTab("tutor")} className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'tutor' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}>
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'tutor' ? "'FILL' 1" : "'FILL' 0" }}>psychology</span>
                        <span className="text-sm font-semibold">AI Tutor</span>
                    </button>

                    <button onClick={() => setActiveTab("library")} className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'library' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}>
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'library' ? "'FILL' 1" : "'FILL' 0" }}>menu_book</span>
                        <span className="text-sm font-semibold">Smart Library</span>
                    </button>

                    <button onClick={() => setActiveTab("history")} className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'history' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}>
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'history' ? "'FILL' 1" : "'FILL' 0" }}>history</span>
                        <span className="text-sm font-semibold">History</span>
                    </button>
                </nav>

                <div className="mt-auto px-6 py-4 flex items-center gap-3 border-t border-white/10">
                    <div className="w-10 h-10 rounded-full bg-[#006699] flex items-center justify-center text-white font-bold shadow-md">JD</div>
                    <div className="flex flex-col">
                        <span className="text-xs font-bold text-white">Julian Dyer</span>
                        <span className="text-[11px] text-[#006699] bg-blue-100/10 px-2 py-0.5 rounded uppercase font-semibold mt-0.5">Pro Member</span>
                    </div>
                </div>
            </aside>

            {/* MAIN WORKSPACE */}
            <main className="ml-64 w-full min-h-screen flex flex-col relative bg-gray-50">

                {/* TOP NAVBAR */}
                <header className="fixed top-0 right-0 left-64 h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 flex justify-between items-center px-8 z-40">
                    <div className="flex items-center gap-8">
                        <h1 className="text-xl font-bold text-[#0F2035]">
                            {activeTab === 'dashboard' && 'Project Overview'}
                            {activeTab === 'pathway' && 'Learning Pathway'}
                            {activeTab === 'gap-detail' && 'Knowledge Gap Detail'}
                            {activeTab === 'tutor' && 'AI Tutor Session'}
                            {activeTab === 'library' && 'Smart Library'}
                            {activeTab === 'history' && 'Reconciliation History'}
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative group w-80">
                            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[20px]">search</span>
                            <input className="bg-gray-100 border-none rounded-full w-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-[#006699] transition-all outline-none" placeholder="Search insights..." type="text" />
                        </div>
                        <button onClick={handleClearData} title="Xóa toàn bộ dữ liệu lưu trữ" className="p-2 text-red-400 hover:text-red-600 transition-colors"><span className="material-symbols-outlined">delete_sweep</span></button>
                        <button className="p-2 text-gray-400 hover:text-[#006699] transition-colors"><span className="material-symbols-outlined">settings</span></button>
                    </div>
                </header>

                {/* TAB RENDERING */}
                {activeTab === "dashboard" && renderDashboard()}
                {activeTab === "pathway" && renderPathway()}
                {activeTab === "gap-detail" && renderGapDetail()}
                {activeTab === "tutor" && renderTutor()}
                {activeTab === "library" && renderLibrary()}
                {activeTab === "history" && renderHistory()}

            </main>

            {/* GLOBAL STYLES */}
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