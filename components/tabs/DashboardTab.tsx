"use client";

import React, { RefObject } from "react";
import { UploadedMaterial, Gap, AppTab } from "../../types";

interface DashboardTabProps {
  syllabusInputRef: RefObject<HTMLInputElement>;
  materialInputRef: RefObject<HTMLInputElement>;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>, type: "syllabus" | "material") => void;
  isProcessing: boolean;
  syllabusText: string;
  uploadedMaterials: UploadedMaterial[];
  gaps: Gap[];
  handleAnalyze: () => void;
  setActiveTab: (tab: AppTab) => void;
  setSelectedGap: (gap: Gap) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  syllabusInputRef,
  materialInputRef,
  handleFileUpload,
  isProcessing,
  syllabusText,
  uploadedMaterials,
  gaps,
  handleAnalyze,
  setActiveTab,
  setSelectedGap,
}) => {
  return (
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
              <div 
                key={gap.id} 
                onClick={() => {
                  setSelectedGap(gap);
                  setActiveTab("gap-detail");
                }} 
                className="group bg-white border-l-4 border-l-red-600 rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md hover:ring-2 hover:ring-red-100 transition-all cursor-pointer"
              >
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
};
