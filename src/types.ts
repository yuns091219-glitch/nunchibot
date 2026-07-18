export interface AnalysisResult {
  translation: string;
  noonchi_advice: string;
  todo_list: string[];
}

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export interface SampleAnnouncement {
  id: string;
  title: string;
  category: string;
  originalText: string;
  sampleImageName?: string;
  previewUrl?: string; // We can generate placeholder mock data too
}
