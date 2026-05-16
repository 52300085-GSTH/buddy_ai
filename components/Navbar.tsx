import React from "react";
import { AppTab } from "../types";
import { Search, Trash2, Settings } from "lucide-react";

interface NavbarProps {
  activeTab: AppTab;
  handleClearData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, handleClearData }) => {
  return (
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
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input className="bg-gray-100 border-none rounded-full w-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-[#006699] transition-all outline-none" placeholder="Search insights..." type="text"/>
        </div>
        <button onClick={handleClearData} title="Xóa toàn bộ dữ liệu lưu trữ" className="p-2 text-red-400 hover:text-red-600 transition-colors">
          <Trash2 size={20} />
        </button>
        <button className="p-2 text-gray-400 hover:text-[#006699] transition-colors">
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
};
