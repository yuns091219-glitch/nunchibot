import React, { useState, useRef } from "react";
import { SAMPLE_ANNOUNCEMENTS } from "../data";
import { SampleAnnouncement } from "../types";
import { Upload, FileText, Image as ImageIcon, Sparkles, X, ChevronRight } from "lucide-react";

interface UploadSectionProps {
  inputText: string;
  setInputText: (text: string) => void;
  imageFile: string | null;
  setImageFile: (base64: string | null) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

export default function UploadSection({
  inputText,
  setInputText,
  imageFile,
  setImageFile,
  onAnalyze,
  isLoading,
}: UploadSectionProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("이미지 파일만 업로드할 수 있습니다.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageFile(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleClearImage = () => {
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSelectSample = (sample: SampleAnnouncement) => {
    setInputText(sample.originalText);
    setImageFile(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="upload-section-container">
      {/* Input Form Section (9 cols in large screens) */}
      <div className="lg:col-span-8 bg-white border border-amber-100 rounded-3xl p-6 shadow-xs flex flex-col justify-between text-slate-800 relative z-10" id="upload-form">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <span>📝</span> 알림장 입력 또는 파일 등록
          </h2>
 
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            {/* Image Upload Area */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => {
                if (!imageFile) {
                  fileInputRef.current?.click();
                }
              }}
              className={`border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center transition-all min-h-[240px] relative cursor-pointer ${
                isDragActive
                  ? "border-amber-500 bg-amber-50"
                  : imageFile
                  ? "border-amber-300 bg-amber-50/10 cursor-default"
                  : "border-amber-100 bg-[#fefdfb] hover:bg-amber-50/30"
              }`}
              id="drag-drop-zone"
            >
              {imageFile ? (
                <div className="w-full h-full flex flex-col items-center justify-between" id="uploaded-preview">
                  <div className="relative max-h-[150px] overflow-hidden rounded-lg border border-amber-200 bg-amber-50/20">
                    <img
                      src={imageFile}
                      alt="Uploaded Notice"
                      className="object-contain max-h-[140px]"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearImage();
                      }}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 shadow transition-colors cursor-pointer"
                      title="이미지 삭제"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-amber-700 font-bold mt-3 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" /> 이미지 파일 업로드됨
                  </p>
                </div>
              ) : (
                <div className="text-center flex flex-col items-center justify-center w-full">
                  <div className="p-3 bg-amber-50 text-amber-500 rounded-full shadow-inner mb-3 border border-amber-100">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    가정통신문 사진 올리기
                  </p>
                  <p className="text-xs text-slate-400 mt-1.5 max-w-[200px] mx-auto">
                    여기를 터치해서 사진을 선택하거나 이미지 파일을 끌어다 놓으세요.
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="mt-4 w-full sm:w-auto px-5 py-3 bg-white hover:bg-amber-50 active:bg-amber-100 border border-amber-200 text-xs font-extrabold text-slate-700 rounded-xl shadow-xs transition-all cursor-pointer min-h-[44px] flex items-center justify-center"
                  >
                    사진 선택하기
                  </button>
                </div>
              )}
 
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="hidden-file-input"
              />
            </div>
 
            {/* Text Input Area */}
            <div className="flex flex-col">
              <label htmlFor="announcement-text" className="text-xs font-bold text-slate-600 mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-500" /> 텍스트 직접 입력 (글자 복사해 넣기)
              </label>
              <textarea
                id="announcement-text"
                rows={8}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="가정통신문이나 알림장 텍스트를 복사해서 이곳에 직접 붙여넣으셔도 됩니다."
                className="w-full flex-grow p-3 bg-amber-50/10 border border-amber-200/80 rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:bg-white resize-none transition-colors"
              />
              <div className="text-right text-[10px] text-slate-400 mt-1.5">
                {inputText.length}자 입력됨
              </div>
            </div>
          </div>
        </div>
 
        {/* Action Button */}
        <div className="pt-3 border-t border-amber-100 flex justify-end">
          <button
            type="button"
            id="btn-analyze"
            onClick={onAnalyze}
            disabled={isLoading || (!inputText.trim() && !imageFile)}
            className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-extrabold flex items-center justify-center gap-2 shadow-sm transition-all duration-200 cursor-pointer ${
              isLoading
                ? "bg-amber-600/30 text-amber-800 cursor-not-allowed"
                : !inputText.trim() && !imageFile
                ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
                : "bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-500/10 hover:scale-[1.01]"
            }`}
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-transparent rounded-full animate-spin"></span>
                <span>알림장 분석하는 중... (약 5~10초)</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>눈치 분석하기 (AI 분석)</span>
              </>
            )}
          </button>
        </div>
      </div>
 
      {/* Samples Selection Section (4 cols in large screens) */}
      <div className="lg:col-span-4 bg-white border border-amber-100 rounded-3xl p-6 shadow-xs flex flex-col justify-between text-slate-800 relative z-10" id="samples-section">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">💡</span>
            <h3 className="text-base font-bold text-slate-800">체험용 샘플 알림장</h3>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            입력할 글이나 사진이 없다면 아래 대표 샘플을 클릭해 보세요. 한국인 부모도 헷갈리는 진짜 눈치 비결을 확인해 드립니다!
          </p>
 
          <div className="space-y-3" id="samples-list">
            {SAMPLE_ANNOUNCEMENTS.map((sample) => (
              <button
                key={sample.id}
                id={`sample-btn-${sample.id}`}
                type="button"
                onClick={() => handleSelectSample(sample)}
                className="w-full p-3 bg-amber-50/10 hover:bg-amber-50 border border-amber-100/60 rounded-2xl text-left transition-all duration-200 group flex items-start gap-2.5 cursor-pointer"
              >
                <div className="p-1.5 bg-white rounded-lg border border-amber-200 text-lg group-hover:bg-amber-100 transition-colors">
                  {sample.id === "trip" ? "🎒" : sample.id === "consultation" ? "💬" : "✏️"}
                </div>
                <div className="flex-grow min-w-0">
                  <span className="inline-block text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-md mb-1">
                    {sample.category}
                  </span>
                  <h4 className="text-xs font-bold text-slate-800 truncate">
                    {sample.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                    {sample.originalText}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-500 self-center shrink-0 transition-colors" />
              </button>
            ))}
          </div>
        </div>
 
        <div className="mt-5 p-3.5 bg-amber-50 border border-amber-100 text-amber-950 rounded-2xl">
          <div className="flex items-start gap-2 text-[11px] leading-relaxed">
            <span className="text-sm text-amber-500 mt-0.5">🔔</span>
            <p>
              <strong className="text-amber-800">다문화 팁:</strong> 한국 학교에서는 부모가 신청서 회신 기일을 칼같이 맞추고, 아이 가방에 이름표를 붙여주는 것만으로도 아주 훌륭한 학교 생활의 시작이 된답니다!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
