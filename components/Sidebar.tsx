import React from "react";
import { AppTab } from "../types";
import { LayoutDashboard, Route, BrainCircuit, BookOpen, History } from "lucide-react";

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="bg-[#0F2035] h-screen w-64 fixed left-0 top-0 shadow-xl flex flex-col py-8 z-50">
      <div className="px-6 mb-10 flex flex-col gap-1">
        <span className="text-2xl font-bold text-white tracking-tight">StudyBuddy AI</span>
        <span className="text-[10px] font-bold text-[#006699] uppercase tracking-[0.2em] opacity-80">Academic Intelligence</span>
      </div>
      
      <nav className="flex-1 px-3 space-y-2">
        <button 
          onClick={() => setActiveTab("dashboard")} 
          className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'dashboard' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}
        >
          <LayoutDashboard size={20} strokeWidth={activeTab === 'dashboard' ? 2.5 : 2} />
          <span className="text-sm font-semibold">Dashboard</span>
        </button>

        <button 
          onClick={() => setActiveTab("pathway")} 
          className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'pathway' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}
        >
          <Route size={20} strokeWidth={activeTab === 'pathway' ? 2.5 : 2} />
          <span className="text-sm font-semibold">Learning Pathway</span>
        </button>

        <button 
          onClick={() => setActiveTab("tutor")} 
          className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'tutor' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}
        >
          <BrainCircuit size={20} strokeWidth={activeTab === 'tutor' ? 2.5 : 2} />
          <span className="text-sm font-semibold">AI Tutor</span>
        </button>
        
        <button 
          onClick={() => setActiveTab("library")} 
          className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'library' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}
        >
          <BookOpen size={20} strokeWidth={activeTab === 'library' ? 2.5 : 2} />
          <span className="text-sm font-semibold">Smart Library</span>
        </button>

        <button 
          onClick={() => setActiveTab("history")} 
          className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-xl ${activeTab === 'history' ? 'bg-[#006699] text-white shadow-lg shadow-[#006699]/30' : 'text-gray-400 hover:text-white hover:bg-[#006699]/20'}`}
        >
          <History size={20} strokeWidth={activeTab === 'history' ? 2.5 : 2} />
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
  );
};
