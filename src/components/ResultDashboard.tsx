import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AnalysisResult, Language } from "../types";
import { SUPPORTED_LANGUAGES } from "../data";
import { 
  FileText, 
  Lightbulb, 
  CheckSquare, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  RotateCcw, 
  Printer, 
  Sparkles,
  PartyPopper,
  Calendar
} from "lucide-react";

interface ResultDashboardProps {
  result: AnalysisResult;
  selectedLanguageCode: string;
  onReset: () => void;
  originalText: string;
  originalImage: string | null;
}

export default function ResultDashboard({
  result,
  selectedLanguageCode,
  onReset,
  originalText,
  originalImage,
}: ResultDashboardProps) {
  const [activeTab, setActiveTab] = useState<"translation" | "advice" | "todo">("translation");
  const [todos, setTodos] = useState<{ id: number; text: string; completed: boolean }[]>([]);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechUtterance, setSpeechUtterance] = useState<SpeechSynthesisUtterance | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);

  const getGoogleCalendarUrl = (todoText: string) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");
    const dateStr = `${year}${month}${day}`;
    const datesParam = `${dateStr}/${dateStr}`;

    const baseUrl = "https://calendar.google.com/calendar/render";
    const title = `[눈치봇] ${todoText}`;
    const details = "눈치봇이 분석한 다문화 가정 알림장 실천 사항입니다.";

    return `${baseUrl}?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(details)}&dates=${datesParam}`;
  };

  const handleCalendarClick = (todoText: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent toggling the checkbox!
    setToastMessage(`📅 "${todoText.length > 20 ? todoText.slice(0, 20) + '...' : todoText}" 일정을 구글 캘린더 등록 창에 준비했습니다! 새 탭에서 [저장]을 눌러 완료하세요. ✨`);
    setShowToast(true);
  };

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  const selectedLanguage = SUPPORTED_LANGUAGES.find((l) => l.code === selectedLanguageCode) || SUPPORTED_LANGUAGES[1];

  // Initialize interactive checklist state from result.todo_list
  useEffect(() => {
    if (result.todo_list) {
      setTodos(
        result.todo_list.map((item, index) => ({
          id: index,
          text: item,
          completed: false,
        }))
      );
    }
  }, [result]);

  // Clean up speech synthesis on unmount or result change
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [result]);

  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const handleCopyText = async (textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("복사 실패:", err);
    }
  };

  // HTML5 Web Speech API for TTS reading of translated text
  const handleToggleSpeech = (textToSpeak: string) => {
    if (!window.speechSynthesis) {
      alert("이 브라우저는 음성 읽기(TTS) 기능을 지원하지 않습니다.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    
    // Map lang codes for synthesis
    const voiceLangMap: { [key: string]: string } = {
      vi: "vi-VN",
      en: "en-US",
      zh: "zh-CN",
      ja: "ja-JP",
      tl: "fil-PH",
      ru: "ru-RU",
      km: "km-KH",
      mn: "mn-MN",
      th: "th-TH",
    };

    utterance.lang = voiceLangMap[selectedLanguageCode] || "en-US";
    utterance.rate = 0.9; // Slightly slower for better clarity

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    setSpeechUtterance(utterance);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handlePrint = () => {
    window.print();
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const totalCount = todos.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6" id="result-dashboard-wrapper">
      {/* Top Banner & Language Confirmation */}
      <div className="bg-white border border-amber-100 rounded-3xl p-6 text-slate-800 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10" id="result-banner">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="p-1.5 bg-amber-500 rounded-xl text-lg shadow-sm text-white">✨</span>
            <h2 className="text-xl font-bold tracking-tight text-slate-800">눈치봇의 분석 결과가 도착했습니다!</h2>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
            가정통신문 안에 꼭꼭 숨어있던 한국 학교의 '진짜 룰'과 맥락을 알기 쉽게 짚어 드릴게요. 모국어 번역과 할 일 목록을 확인해 보세요.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 bg-amber-50 px-4 py-2.5 rounded-xl border border-amber-100">
          <span className="text-2xl" role="img" aria-label={selectedLanguage.name}>
            {selectedLanguage.flag}
          </span>
          <div className="flex flex-col text-left">
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Language Selected</span>
            <span className="text-sm font-bold text-slate-800">{selectedLanguage.nativeName} ({selectedLanguage.name})</span>
          </div>
        </div>
      </div>

      {/* 2-Column Split Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="result-split-container">
        
        {/* Left Column (5 columns): Original Notice & Uploaded Image (The Contrast Feature) */}
        <div className="md:col-span-5 bg-white border border-amber-100 rounded-3xl p-5 shadow-xs relative z-10 flex flex-col space-y-4" id="original-notice-card">
          <div className="flex items-center justify-between pb-3 border-b border-amber-100">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span className="text-lg">📌</span>
              <span>제출된 원본 알림장</span>
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded-md">원문 대조용</span>
          </div>

          {/* Uploaded Image Preview if exists */}
          {originalImage && (
            <div className="w-full flex flex-col items-center p-3 bg-amber-50/10 border border-amber-100 rounded-2xl relative group">
              <span className="absolute top-2 left-2 text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full shadow-xs">업로드한 이미지</span>
              <img
                src={originalImage}
                alt="Submitted Announcement"
                className="max-h-[220px] object-contain rounded-xl border border-amber-100 bg-white"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          {/* Original Text content in notebook look */}
          <div className="flex-grow flex flex-col">
            <label className="text-[11px] font-bold text-slate-400 mb-1.5 block">텍스트 원문</label>
            {originalText ? (
              <div className="flex-grow p-4 bg-[#fefdf9] border border-amber-100 rounded-2xl text-slate-700 leading-relaxed text-sm whitespace-pre-wrap font-sans max-h-[400px] overflow-y-auto shadow-inner relative">
                {/* Visual notebook grids */}
                <div className="absolute top-0 bottom-0 left-4 w-[1px] bg-red-100/60 pointer-events-none" />
                <div className="pl-3">{originalText}</div>
              </div>
            ) : (
              <div className="flex-grow p-8 bg-amber-50/10 border border-dashed border-amber-200 rounded-2xl flex flex-col items-center justify-center text-center text-slate-400 italic">
                <span className="text-3xl mb-2">📸</span>
                <span className="text-xs">이미지 전용 분석 모드입니다.<br/>글자 분석은 이미지 내용에서 실시간 추출되었습니다.</span>
              </div>
            )}
          </div>

          <div className="text-[10px] text-slate-400 bg-slate-50 border border-slate-100 p-3 rounded-xl leading-relaxed">
            ✏️ <strong>오른쪽 탭</strong>의 번역본과 조언을 대조하며 읽어보세요. 한국 생활의 암묵적 규칙(눈치)을 학습하는 데 유용한 공부가 됩니다!
          </div>
        </div>

        {/* Right Column (7 columns): Gemini Analysis Result Tabs */}
        <div className="md:col-span-7 bg-white border border-amber-100 rounded-3xl overflow-hidden flex flex-col shadow-xs relative z-10" id="result-main-card">
          {/* Tab Selection Headers */}
          <div className="flex border-b border-amber-100 bg-amber-50/30 p-2 gap-2" id="tab-headers-row">
            <button
              id="tab-btn-translation"
              type="button"
              onClick={() => setActiveTab("translation")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "translation"
                  ? "bg-amber-100 border border-amber-300 text-amber-900 shadow-inner"
                  : "text-slate-500 hover:text-slate-800 hover:bg-amber-50/40"
              }`}
            >
              <FileText className="w-4 h-4 text-amber-600" />
              <span>[번역] 다정한 직역</span>
            </button>

            <button
              id="tab-btn-advice"
              type="button"
              onClick={() => setActiveTab("advice")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "advice"
                  ? "bg-emerald-100 border border-emerald-300 text-emerald-900 shadow-inner"
                  : "text-slate-500 hover:text-slate-800 hover:bg-emerald-50/40"
              }`}
            >
              <Lightbulb className="w-4 h-4 text-emerald-600" />
              <span>[조언] 문화 맥락</span>
            </button>

            <button
              id="tab-btn-todo"
              type="button"
              onClick={() => setActiveTab("todo")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer relative ${
                activeTab === "todo"
                  ? "bg-orange-100 border border-orange-300 text-orange-950 shadow-inner"
                  : "text-slate-500 hover:text-slate-800 hover:bg-orange-50/40"
              }`}
            >
              <CheckSquare className="w-4 h-4 text-orange-600" />
              <span>[행동] 오늘 할 일</span>
              {progressPercent < 100 && totalCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full animate-ping"></span>
              )}
            </button>
          </div>

          {/* Tab Content Panels */}
          <div className="p-6 flex-grow text-slate-800" id="tab-contents-panel">
            {/* 1. TRANSLATION TAB */}
            {activeTab === "translation" && (
              <div className="space-y-4 animate-fadeIn" id="content-translation">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-amber-100 gap-3">
                  <h3 className="text-sm sm:text-base font-bold text-slate-800 flex items-center gap-2">
                    <span>📃</span> 원문 모국어 번역본
                  </h3>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      id="btn-tts"
                      onClick={() => handleToggleSpeech(result.translation)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                        isSpeaking
                          ? "bg-rose-50 border border-rose-200 text-rose-700"
                          : "bg-white hover:bg-amber-50 border border-amber-200 text-slate-700"
                      }`}
                      title={isSpeaking ? "음성 읽기 정지" : "음성으로 듣기"}
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 animate-bounce text-rose-600" />
                          <span>정지</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                          <span>음성 듣기 (TTS)</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      id="btn-copy-translation"
                      onClick={() => handleCopyText(result.translation)}
                      className="px-3 py-1.5 bg-white hover:bg-amber-50 border border-amber-200 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                      title="텍스트 복사"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-amber-600" />
                          <span className="text-amber-700">복사 완료!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-500" />
                          <span>복사</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-5 bg-amber-50/10 border border-amber-100 rounded-2xl text-slate-800 leading-relaxed text-sm whitespace-pre-wrap font-sans shadow-inner">
                  {result.translation}
                </div>
                
                <p className="text-[11px] text-slate-400 italic">
                  * 눈치봇 번역은 원문의 고유한 한국 존칭 문화와 따뜻한 뉘앙스를 반영하여 정중하고 친근하게 수정되었습니다.
                </p>
              </div>
            )}

            {/* 2. NOONCHI ADVICE TAB */}
            {activeTab === "advice" && (
              <div className="space-y-4 animate-fadeIn" id="content-advice">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-amber-100 gap-3">
                  <h3 className="text-sm sm:text-base font-bold text-slate-800 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-emerald-600" />
                    <span>한국 학교 문화 분석 & 자상한 눈치 조언</span>
                  </h3>
                  <button
                    type="button"
                    id="btn-copy-advice"
                    onClick={() => handleCopyText(result.noonchi_advice)}
                    className="px-3 py-1.5 bg-white hover:bg-amber-50 border border-amber-200 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">복사 완료!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                        <span>복사</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-start gap-4 p-5 bg-emerald-50/30 border border-emerald-100 rounded-2xl text-slate-800 leading-relaxed text-sm shadow-inner">
                  <div className="text-2xl shrink-0 p-2 bg-white rounded-xl border border-emerald-200 shadow-xs text-emerald-600">
                    💡
                  </div>
                  <div className="whitespace-pre-wrap font-sans text-slate-800" id="noonchi-advice-text">
                    {result.noonchi_advice}
                  </div>
                </div>

                <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl">
                  <h4 className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <span>⚠️</span> 혹시 조언대로 안 하면 아이에게 어떤 일이 생길까요?
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    한국의 초등학교나 유치원은 단체 생활의 규칙과 연대감을 중요시합니다. 준비물이나 제출 기한을 지키지 않으면 담임교사가 바쁜 일과 중에 계속 확인해야 하고, 다른 친구들이 모두 규칙을 지킬 때 내 아이만 챙기지 못하면 아이가 친구들 사이에서 위축되거나 부끄러움을 느낄 수 있어요. '눈치봇'의 조언을 참고하시면 그런 걱정을 미리 막을 수 있답니다!
                  </p>
                </div>
              </div>
            )}

            {/* 3. TODO LIST CHECKLIST TAB */}
            {activeTab === "todo" && (
              <div className="space-y-4 animate-fadeIn" id="content-todo">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-amber-100 gap-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-800 flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-orange-500" />
                      <span>오늘 당장 준비해야 할 할 일 리스트</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      오늘 밤이나 내일 아침 등교 전까지 완료해야 하는 핵심 체크리스트입니다. 완료한 항목을 눌러 지우세요!
                    </p>
                  </div>
                  <div className="text-xs font-bold text-orange-800 bg-orange-100 px-3 py-1.5 rounded-lg border border-orange-200 shrink-0 self-start sm:self-auto">
                    진행도: <span className="text-orange-950 font-extrabold">{completedCount}</span> / {totalCount}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-[#f3eee3] h-2.5 rounded-full overflow-hidden border border-amber-100" id="todo-progressbar">
                  <div
                    className="bg-orange-400 h-full transition-all duration-500 ease-out shadow-xs"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>

                {/* Todos List */}
                <div className="space-y-2.5 pt-2" id="todo-items-list">
                  {todos.map((todo) => (
                    <div
                      key={todo.id}
                      id={`todo-item-${todo.id}`}
                      className={`w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border text-left transition-all duration-200 ${
                        todo.completed
                          ? "bg-slate-50/70 border-slate-100 opacity-60 text-slate-400"
                          : "bg-white border-amber-100 hover:border-orange-300 hover:bg-orange-50/10 text-slate-700 shadow-xs"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleTodo(todo.id)}
                        className="flex items-start gap-3 flex-grow text-left cursor-pointer group select-none w-full sm:w-auto"
                      >
                        <div className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                          todo.completed
                            ? "bg-orange-400 border-orange-400 text-white"
                            : "border-slate-300 bg-transparent group-hover:border-orange-400"
                        }`}>
                          {todo.completed && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                        </div>
                        <span className={`text-sm leading-relaxed ${todo.completed ? "line-through font-normal text-slate-400" : "font-semibold text-slate-700"}`}>
                          {todo.text}
                        </span>
                      </button>

                      {/* Google Calendar Action Button */}
                      <a
                        href={getGoogleCalendarUrl(todo.text)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => handleCalendarClick(todo.text, e)}
                        className="w-full sm:w-auto self-stretch sm:self-center shrink-0 px-3 py-2.5 sm:py-1.5 bg-amber-50 hover:bg-amber-100 active:bg-amber-200 border border-amber-200 text-amber-950 rounded-xl sm:rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-3xs active:scale-95 text-center min-h-[44px] sm:min-h-[32px]"
                        title="구글 캘린더에 일정 등록"
                      >
                        <Calendar className="w-3.5 h-3.5 text-amber-600" />
                        <span>구글 캘린더 등록</span>
                      </a>
                    </div>
                  ))}
                </div>

                {/* Celebration Message when 100% completed */}
                {progressPercent === 100 && totalCount > 0 && (
                  <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl text-center flex flex-col items-center justify-center animate-bounce mt-4" id="todo-complete-celebration">
                    <div className="flex items-center gap-1.5 text-orange-900 font-bold text-sm">
                      <PartyPopper className="w-5 h-5 text-orange-500" />
                      <span>대단해요! 오늘의 모든 준비를 마쳤습니다!</span>
                    </div>
                    <p className="text-xs text-orange-800 mt-1">
                      이것으로 우리 아이의 학교생활 준비가 완벽히 끝났습니다. 안심하고 푹 쉬세요!
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Under 2-Column: Action buttons and family notice tips */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="result-sidebar">
        
        {/* Buttons (5 cols) */}
        <div className="md:col-span-5 bg-white border border-amber-100 rounded-3xl p-5 shadow-xs flex flex-col justify-center space-y-3 relative z-10">
          <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-1">🛠️ 유용한 편의 도구</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              id="btn-print"
              onClick={handlePrint}
              className="py-3 bg-white hover:bg-amber-50 active:bg-amber-100 border border-amber-200 text-slate-700 rounded-2xl text-xs font-extrabold shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px]"
            >
              <Printer className="w-4 h-4 text-slate-400" />
              <span>번역본 인쇄</span>
            </button>

            <button
              type="button"
              id="btn-reanalyze"
              onClick={onReset}
              className="py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-xs font-extrabold shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>새 알림장 올리기</span>
            </button>
          </div>
        </div>

        {/* Support encouragement letter (7 cols) */}
        <div className="md:col-span-7 bg-amber-50 border border-amber-100 rounded-3xl p-6 text-slate-700 shadow-xs relative z-10 flex items-start gap-4" id="result-sidebar-tips">
          <span className="text-3xl p-2 bg-white rounded-2xl border border-amber-200/60 shadow-xs shrink-0 select-none">💝</span>
          <div className="space-y-1.5">
            <h4 className="text-sm font-bold text-slate-800">학부모님을 위한 눈치봇의 따뜻한 응원</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              서툰 한국어로 아이 학교 생활 챙기기가 쉽지 않으시죠? 전혀 걱정하실 필요 없어요! 
              한국인 부모들도 처음에는 알림장의 숨겨진 맥락에 한참을 고민하곤 한답니다. 
              조금이라도 헷갈릴 때는 주저하지 마시고 <strong>담임 선생님께 자상하고 정중하게 문자로 물어보세요.</strong> 
              한국의 선생님들은 부모님의 이런 사소하지만 깊은 관심과 소통 노력을 무척 환영하고 고마워하신답니다!
            </p>
          </div>
        </div>
      </div>

      {/* Toast Notification for Google Calendar registration */}
      <AnimatePresence>
        {showToast && toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-6 left-1/2 z-50 px-6 py-4 bg-slate-900 border border-slate-800 text-white rounded-2xl shadow-2xl flex items-center gap-3 max-w-md w-[90vw]"
            style={{ x: "-50%" }}
          >
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-lg shrink-0">
              ✓
            </div>
            <div className="flex-grow">
              <p className="text-xs font-semibold text-slate-100 leading-normal">
                {toastMessage}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
