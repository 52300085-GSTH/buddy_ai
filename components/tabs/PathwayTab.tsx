"use client";

import React from "react";
import { AppTab } from "../../types";

interface PathwayTabProps {
  setActiveTab: (tab: AppTab) => void;
}

export const PathwayTab: React.FC<PathwayTabProps> = ({ setActiveTab }) => {
  return (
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
                  <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCrstZnNvu2PBFupT_Q5g944pOwsOnHS_ZIvSfb0EdeywH9SRYn7ufhVi8aPyhDoFV72iVzxFTmp8Pt4xLJ1Iz-42uHKsQ_da3HLKPyZhgdPYjXax2CnJamW9iB5dtshs8UatZD5xATClqJY6JZQe-9bNi72BGGlMlwLrqGcfZdQ7sly1mYao-_mGggmJhzEBv7SsaV9nRhL8ERQ61B7p1u3NiIFprMwRcumqlDhbka1DYelk4MwORgvwRi5PSvo0I9MyaZKOKDDSI" alt="Resource 1"/>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#006699] group-hover:underline line-clamp-1">Introduction to Algorithms</p>
                  <p className="text-xs text-gray-500 mt-1">Chương 4: Phân tích đệ quy</p>
                </div>
              </div>
              <div className="flex gap-4 group cursor-pointer">
                <div className="w-12 h-16 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
                  <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD_JsVBmX2Ofklhv2Cg_Gw2OEn7zwQVfNi2jb6BTOik1lgJ1_eqSYBxmng7GIP1Sxd-JvYHrfgPlSrabXpv0KtxLjbd6ARhigIRi3IHvyGM5svsSHOxVEFPepD_d8yPA4UeiAAUu7lmk_zr9pROJIAVBqQT885DwDgw3wmnMKrrK4TOGuFdOXn031zn-QWQ5COpnjXnZUGRNCBUgK24nMuYehdgOD2begPciX8s9kMW8PoWJeYQUeWOwxhsjCaPuneDV92a4he4YHU" alt="Resource 2"/>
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
};
