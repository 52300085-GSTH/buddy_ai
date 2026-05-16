export type AppTab = "dashboard" | "pathway" | "tutor" | "library" | "history" | "gap-detail";

export interface UploadedMaterial {
  id: number;
  name: string;
  size: string;
  status: "Reconciled" | "Processing..." | "Gaps Found";
  type: string;
  added: string;
  desc: string;
  imgSrc?: string;
  content?: string;
}

export interface Gap {
  id: number;
  title: string;
  module: string;
  desc: string;
  resources?: string[];
  relatedTopics?: string[];
}

export interface ResolvedLog {
  id: number;
  issue: string;
  method: string;
  date: string;
  confidence: string;
}
