import React, { useState } from "react";
import LanguageSelector from "./components/LanguageSelector";
import UploadSection from "./components/UploadSection";
import ResultDashboard from "./components/ResultDashboard";
import InstallGuide from "./components/InstallGuide";
import { AnalysisResult } from "./types";
import { Sparkles, Heart, RefreshCw, AlertTriangle } from "lucide-react";

export default function App() {
  const [selectedLanguageCode, setSelectedLanguageCode] = useState<string>("vi"); // Default to Vietnamese
  const [inputText, setInputText] = useState<string>("");
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim() && !imageFile) {
      alert("분석할 텍스트를 입력하거나 이미지를 업로드해 주세요.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    // Map language code to proper language name for the prompt
    const langNames: { [key: string]: string } = {
      vi: "Vietnamese",
      en: "English",
      zh: "Chinese",
      ja: "Japanese",
      tl: "Tagalog",
      ru: "Russian",
      km: "Cambodian",
      mn: "Mongolian",
      th: "Thai",
    };
    const languageName = langNames[selectedLanguageCode] || "English";

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: inputText,
          image: imageFile,
          language: languageName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "알림장을 분석하는 도중 서버 에러가 발생했습니다.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error("Analysis Request Error:", err);
      setError(err.message || "알림장 분석에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setInputText("");
    setImageFile(null);
  };

  return (
    <div className="min-h-screen bg-[#fbf9f4] text-slate-800 flex flex-col font-sans relative overflow-x-hidden" id="app-container">
      {/* Soft warm pastel blobs for friendly cozy background */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-amber-200/30 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute top-[35%] right-0 w-[600px] h-[600px] bg-orange-100/40 rounded-full blur-[140px] translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-100/30 rounded-full blur-[120px] -translate-x-1/3 translate-y-1/3 pointer-events-none" />

      {/* Upper Navigation / Header Bar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-amber-100 py-4 px-4 sticky top-0 z-30 shadow-xs" id="app-header">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md shadow-amber-500/10 flex items-center justify-center bg-amber-500" id="app-logo">
              <img src="/icon.svg" alt="눈치봇 로고" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 flex items-center gap-1.5 leading-none">
                <span>눈치봇</span>
                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded-full uppercase">NoonchiBot</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-medium mt-1">
                다문화 가정 학부모를 위한 학교 가정통신문 맥락 분석 및 번역 비서
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-600 bg-white/50 border border-amber-100 px-3 py-1.5 rounded-lg">
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />
              <span>친절하고 든든한 학교 도우미</span>
            </div>
            <InstallGuide />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-8 space-y-6 relative z-10" id="app-main">
        {/* Intro Greeting Card */}
        {!result && (
          <div className="bg-white border border-amber-100 rounded-3xl p-6 md:p-8 text-slate-800 relative overflow-hidden shadow-xs flex flex-col md:flex-row items-center justify-between gap-6" id="welcome-card">
            <div className="space-y-3 text-center md:text-left relative z-10">
              <span className="inline-block px-3 py-1 bg-amber-100/70 border border-amber-200 text-amber-900 rounded-full text-xs font-bold">
                🌱 한국 학교 생활의 첫걸음
              </span>
              <h2 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight leading-tight">
                어려운 알림장, 숨겨진 진짜 규칙을 '눈치'로 해결해 드려요!
              </h2>
              <p className="text-xs md:text-sm text-slate-600 max-w-xl leading-relaxed">
                가정통신문 글씨를 복사해 넣거나, 인쇄된 알림장 종이를 사진 찍어 올려주세요. 
                단순 직역을 넘어 한국인들만 아는 <strong className="text-slate-800">숨겨진 규칙(눈치), 준비물 챙기기 비법, 학부모 상담 참여 요령</strong> 등 세심한 조언을 제공해 드립니다.
              </p>
            </div>
            <div className="relative shrink-0 w-24 h-24 md:w-28 md:h-28 bg-amber-100/50 rounded-full border border-amber-200 flex items-center justify-center text-5xl shadow-inner z-10">
              🎒
              <span className="absolute bottom-1 right-1 text-xl animate-bounce">💡</span>
            </div>
          </div>
        )}

        {/* 1. Language Selection (Always visible, helpful context) */}
        {!result && (
          <LanguageSelector
            selectedLanguage={selectedLanguageCode}
            onChangeLanguage={(code) => setSelectedLanguageCode(code)}
          />
        )}

        {/* 2. Analysis Input Form (Only if no results yet) */}
        {!result && (
          <UploadSection
            inputText={inputText}
            setInputText={setInputText}
            imageFile={imageFile}
            setImageFile={setImageFile}
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
          />
        )}

        {/* 3. Loading Indicator Page (Detailed and reassuring) */}
        {isLoading && (
          <div className="bg-white border border-amber-100 rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[400px] space-y-6 animate-pulse relative z-10 shadow-sm" id="loading-container">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <img src="/icon.svg" alt="눈치봇 로고" className="w-8 h-8 rounded-lg" referrerPolicy="no-referrer" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-800 flex items-center justify-center gap-1.5">
                <span>눈치봇이 알림장을 꼼꼼히 분석하고 있습니다...</span>
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                구글 인공지능(Gemini)이 복잡한 단어 번역뿐만 아니라, <br />
                한국 학교 문화에 맞춘 준비물 요령, 신청서 눈치 조언을 작성하고 있습니다. 잠시만 기다려 주세요!
              </p>
            </div>
            <div className="text-[10px] text-amber-800 bg-amber-50/80 border border-amber-200 px-4 py-2 rounded-xl flex items-center gap-1.5">
              <span>💡</span>
              <span>체험학습 도시락 팁, 학부모 비공식 의무 사항 등을 발굴해 내고 있어요!</span>
            </div>
          </div>
        )}

        {/* 4. Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-xl mx-auto space-y-4 relative z-10" id="error-container">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto border border-red-200">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-red-800">분석 중 에러가 발생했습니다</h4>
              <p className="text-xs text-red-600 leading-relaxed">
                {error}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAnalyze}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold shadow-md flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>다시 시도하기</span>
            </button>
          </div>
        )}

        {/* 5. Results Dashboard */}
        {result && !isLoading && (
          <ResultDashboard
            result={result}
            selectedLanguageCode={selectedLanguageCode}
            onReset={handleReset}
            originalText={inputText}
            originalImage={imageFile}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-amber-100 py-8 px-4 mt-12 bg-amber-50/40 backdrop-blur-md relative z-10 text-center" id="app-footer-bar">
        <div className="max-w-6xl mx-auto space-y-3">
          <p className="text-xs text-slate-500 font-medium">
            © 2026 눈치봇 (NoonchiBot) · 다문화 가정 알림장 번역/분석 지원 서비스
          </p>
          <p className="text-[10px] text-slate-400 max-w-xl mx-auto leading-relaxed">
            본 서비스는 다문화 가족 여러분의 한국 학교 및 공공 단체 적응을 돕기 위해 제작되었습니다. 
            구글 제미나이(Gemini) 인공지능 분석은 기계적 번역 외에 문화적 통찰을 포함하고 있으므로, 
            제출 서류 등 가장 정확한 사항은 꼭 공식 알림장과 담임 교사에게 최종 확인하시기 바랍니다.
          </p>
        </div>
      </footer>
    </div>
  );
}
