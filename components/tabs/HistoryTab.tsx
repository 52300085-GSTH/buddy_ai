"use client";

import React from "react";
import { ResolvedLog } from "../../types";

interface HistoryTabProps {
  resolvedLogs: ResolvedLog[];
}

export const HistoryTab: React.FC<HistoryTabProps> = ({ resolvedLogs }) => {
  return (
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
};
