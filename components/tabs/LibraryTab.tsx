"use client";

import React, { RefObject } from "react";
import { UploadedMaterial } from "../../types";

interface LibraryTabProps {
  materialInputRef: RefObject<HTMLInputElement>;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>, type: "syllabus" | "material") => void;
  uploadedMaterials: UploadedMaterial[];
}

export const LibraryTab: React.FC<LibraryTabProps> = ({
  materialInputRef,
  handleFileUpload,
  uploadedMaterials,
}) => {
  return (
    <div className="mt-16 p-8 h-[calc(100vh-64px)] overflow-y-auto custom-scrollbar">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-1 text-gray-500 font-medium text-sm">
          <span>All Documents</span>
          <span className="material-symbols-outlined text-xs">chevron_right</span>
          <span className="text-[#006699]">Data Structures 101</span>
        </div>
        <div className="flex items-center gap-3">
          <input type="file" accept="application/pdf" className="hidden" ref={materialInputRef} onChange={(e) => handleFileUpload(e, "material")} />
          <button onClick={() => materialInputRef.current?.click()} className="bg-[#006699] text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-md">
            <span className="material-symbols-outlined text-lg">upload_file</span> Upload Material
          </button>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Library Documents</h2>
      </div>

      <div className="grid grid-cols-12 gap-6 pb-12">
        {uploadedMaterials.map(file => (
          <div key={file.id} className="col-span-12 sm:col-span-6 lg:col-span-4 xl:col-span-3 bg-white rounded-xl shadow-sm overflow-hidden group hover:ring-2 hover:ring-[#006699]/20 transition-all cursor-pointer border border-gray-100">
            <div className={`h-32 relative ${file.status === "Processing..." ? "flex items-center justify-center bg-gray-100" : "bg-gray-200"}`}>
              {file.status === "Processing..." ? (
                <div className="w-10 h-10 border-4 border-[#006699]/20 border-t-[#006699] rounded-full animate-spin"></div>
              ) : (
                file.imgSrc && <img className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500" src={file.imgSrc} alt="Cover"/>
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
};
