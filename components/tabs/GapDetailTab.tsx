"use client";

import React from "react";
import { AppTab, Gap } from "../../types";
import { ArrowLeft, BookmarkPlus, MessageSquare, ExternalLink, Book, Search, Library } from "lucide-react";

interface GapDetailTabProps {
  setActiveTab: (tab: AppTab) => void;
  gap: Gap | null;
}

export const GapDetailTab: React.FC<GapDetailTabProps> = ({ setActiveTab, gap }) => {
  if (!gap) {
    return (
      <div className="mt-16 p-8 flex flex-col items-center justify-center h-[calc(100vh-64px)] text-gray-500">
        <Search size={64} className="mb-4 opacity-20" />
        <p className="font-medium text-lg">Vui lòng chọn một lỗ hổng kiến thức</p>
        <p className="text-sm">Chọn một mục từ Gap Detective trên Dashboard để xem chi tiết.</p>
        <button onClick={() => setActiveTab("dashboard")} className="mt-6 bg-[#006699] text-white px-6 py-2 rounded-xl font-bold hover:bg-[#004d75] transition-all">Quay lại Dashboard</button>
      </div>
    );
  }

  return (
    <div className="mt-16 p-8 max-w-7xl mx-auto w-full h-[calc(100vh-64px)] overflow-y-auto custom-scrollbar">
      
      {/* Back Button */}
      <div className="mb-6">
        <button onClick={() => setActiveTab("dashboard")} className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#006699] transition-colors group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Trở lại Dashboard
        </button>
      </div>

      <div className="mb-8 flex justify-between items-end">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">Conflict Detected</span>
            <span className="text-gray-400 text-xs font-bold">ID: KG-{gap.id}</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 tracking-tight">{gap.title}</h2>
          <p className="text-gray-500 text-sm mt-2 max-w-2xl leading-relaxed">{gap.desc}</p>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold text-sm rounded-xl hover:bg-gray-50 transition-all active:scale-95 flex items-center gap-2 shadow-sm">
            <BookmarkPlus size={18} /> Lưu vào ôn tập
          </button>
          <button onClick={() => setActiveTab("tutor")} className="px-6 py-2.5 bg-[#006699] text-white font-bold text-sm rounded-xl shadow-lg shadow-[#006699]/30 hover:opacity-90 transition-all active:scale-95 flex items-center gap-2">
            <MessageSquare size={18} /> Hỏi AI Tutor
          </button>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-12 gap-8">
        
        {/* Main Content */}
        <div className="col-span-8 flex flex-col gap-6">
          <div className="bg-blue-50/50 rounded-2xl border border-blue-100 p-8 relative overflow-hidden">
            <div className="absolute top-4 right-4 opacity-10 text-[#006699]">
              <Library size={100} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-lg text-[#006699]">
                  <Search size={20} />
                </div>
                <h3 className="text-xl font-bold text-[#006699]">AI Reconciliation & Advice</h3>
              </div>
              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>Dựa trên phân tích của Gemini, chủ đề <strong>{gap.title}</strong> hiện đang thiếu sự liên kết giữa lý thuyết trong Syllabus và các ví dụ thực hành trong tài liệu của bạn.</p>
                <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-blue-100">
                  <p className="font-bold text-[#006699] mb-2 text-xs uppercase tracking-wider">Hành động được đề xuất:</p>
                  <ul className="list-disc pl-5 space-y-2 text-gray-600 font-medium">
                    <li>Nghiên cứu sâu về các trường hợp biên (edge cases) liên quan đến {gap.title}.</li>
                    <li>Sử dụng các tài liệu bổ trợ bên phải để củng cố kiến thức ngay lập tức.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Source Comparison */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <Book size={18} className="text-blue-500" />
                <span className="text-sm font-bold text-gray-800">Yêu cầu từ Syllabus</span>
              </div>
              <p className="text-xs text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 italic">
                "{gap.desc.split('requires: "')[1]?.split('"')[0] || "Chưa xác định rõ yêu cầu cụ thể từ Syllabus."}"
              </p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <Library size={18} className="text-teal-500" />
                <span className="text-sm font-bold text-gray-800">Trạng thái trong Materials</span>
              </div>
              <p className="text-xs text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100">
                Nội dung hiện tại chỉ nhắc đến khái niệm mà chưa có các ví dụ minh họa hoặc bài tập áp dụng thực tế.
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar Resources */}
        <div className="col-span-4 flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-6">
              <ExternalLink size={18} className="text-[#006699]" />
              <h4 className="text-sm font-bold text-gray-800 uppercase tracking-widest">Tài liệu học tập gợi ý</h4>
            </div>
            <div className="space-y-3">
              {gap.resources && gap.resources.length > 0 ? (
                gap.resources.map((resource, i) => (
                  <a 
                    key={i} 
                    href={`https://www.google.com/search?q=${encodeURIComponent(resource)}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl bg-gray-50 text-xs font-bold text-gray-700 hover:bg-blue-50 hover:text-[#006699] transition-all group"
                  >
                    <span className="truncate pr-4">{resource}</span>
                    <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </a>
                ))
              ) : (
                <p className="text-xs text-gray-400 italic">AI đang phân tích các nguồn tài liệu tốt nhất cho bạn...</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Chủ đề liên quan</h4>
            <div className="flex flex-wrap gap-2">
              {gap.relatedTopics && gap.relatedTopics.length > 0 ? (
                gap.relatedTopics.map((topic, i) => (
                  <span key={i} className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-[10px] font-bold hover:bg-gray-200 cursor-pointer transition-colors">
                    {topic}
                  </span>
                ))
              ) : (
                <>
                  <span className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-[10px] font-bold">Algorithms</span>
                  <span className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-[10px] font-bold">Computer Science</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
