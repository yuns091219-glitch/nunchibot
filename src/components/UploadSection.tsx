import React, { useState, useRef } from "react";
import { SAMPLE_ANNOUNCEMENTS } from "../data";
import { SampleAnnouncement } from "../types";
import { Upload, FileText, Image as ImageIcon, Sparkles, X, ChevronRight, Camera, RefreshCw, Check } from "lucide-react";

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

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  React.useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setCapturedImage(null);
    setIsCameraActive(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      setCameraStream(stream);
      streamRef.current = stream;
      setFacingMode("environment");
      
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err: any) {
      console.error("Back camera failed, trying default camera:", err);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        setCameraStream(stream);
        streamRef.current = stream;
        setFacingMode("user");
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        }, 100);
      } catch (fallbackErr) {
        console.error("Camera access error:", fallbackErr);
        setCameraError(
          "카메라에 연결할 수 없습니다. 카메라 권한을 허용했는지 확인해 주세요."
        );
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
    setCapturedImage(null);
  };

  const toggleFacingMode = async () => {
    const newMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(newMode);
    setCameraError(null);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: newMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      setCameraStream(stream);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Failed to switch camera:", err);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        setCameraStream(stream);
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (fallbackErr) {
        setCameraError("카메라 전환에 실패했습니다.");
      }
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        if (facingMode === "user") {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        setCapturedImage(dataUrl);
      }
    }
  };

  const handleUsePhoto = () => {
    if (capturedImage) {
      setImageFile(capturedImage);
      stopCamera();
    }
  };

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
                    아래 버튼을 눌러 사진을 선택하거나 직접 카메라로 촬영해 보세요. 이미지 파일을 끌어다 놓으셔도 됩니다.
                  </p>
                  <div className="mt-4 flex flex-col sm:flex-row gap-2 w-full justify-center px-4 max-w-sm">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="flex-1 px-4 py-3 bg-white hover:bg-amber-50 active:bg-amber-100 border border-amber-200 text-xs font-extrabold text-slate-700 rounded-xl shadow-xs transition-all cursor-pointer min-h-[44px] flex items-center justify-center gap-1.5"
                    >
                      <ImageIcon className="w-4 h-4 text-amber-500" />
                      앨범에서 선택
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startCamera();
                      }}
                      className="flex-1 px-4 py-3 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-xs font-extrabold text-white rounded-xl shadow-xs transition-all cursor-pointer min-h-[44px] flex items-center justify-center gap-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      카메라로 촬영
                    </button>
                  </div>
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

      {/* Camera Capture Modal Overlay */}
      {isCameraActive && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center z-50 p-4" id="camera-modal">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="text-lg">📸</span> 앱 내 카메라 촬영
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  가정통신문을 네모 박스 안에 맞춰서 흔들리지 않게 찍어주세요.
                </p>
              </div>
              <button
                type="button"
                onClick={stopCamera}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition-colors cursor-pointer"
                title="카메라 닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Video / Snapshot Frame */}
            <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] overflow-hidden">
              {cameraError ? (
                <div className="text-center p-6 max-w-xs text-rose-400">
                  <p className="text-sm font-bold mb-3">{cameraError}</p>
                  <p className="text-xs text-slate-400">
                    브라우저 주소창 왼쪽에 있는 자물쇠 아이콘을 눌러 카메라 권한을 허용해 주시거나, '앨범에서 선택' 기능을 이용해 주세요.
                  </p>
                </div>
              ) : capturedImage ? (
                // Captured Image Review
                <img
                  src={capturedImage}
                  alt="Captured document preview"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                // Live Camera Stream
                <div className="relative w-full h-full flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover max-h-[60vh] ${
                      facingMode === "user" ? "scale-x-[-1]" : ""
                    }`}
                  />
                  {/* Guideline Overlay Frame */}
                  <div className="absolute inset-8 border-2 border-dashed border-white/40 pointer-events-none rounded-xl flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                    <span className="text-[10px] font-bold text-white/70 bg-black/60 px-2.5 py-1 rounded-full backdrop-blur-xs">
                      여기에 문서 맞추기
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Controls Footer */}
            <div className="p-5 bg-slate-950 border-t border-slate-900 flex flex-col gap-4">
              {!cameraError && (
                <div className="flex items-center justify-center gap-6">
                  {capturedImage ? (
                    // Captured image controls
                    <>
                      <button
                        type="button"
                        onClick={() => setCapturedImage(null)}
                        className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold rounded-xl transition-all cursor-pointer min-h-[44px] flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-4 h-4" />
                        다시 찍기
                      </button>
                      <button
                        type="button"
                        onClick={handleUsePhoto}
                        className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold rounded-xl shadow-md shadow-amber-500/10 transition-all cursor-pointer min-h-[44px] flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        이 사진 사용하기
                      </button>
                    </>
                  ) : (
                    // Live capturing controls
                    <>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-colors cursor-pointer min-h-[40px]"
                      >
                        취소
                      </button>

                      {/* Shutter Button */}
                      <button
                        type="button"
                        onClick={capturePhoto}
                        disabled={!cameraStream}
                        className="w-16 h-16 bg-white active:scale-95 border-4 border-slate-700 rounded-full flex items-center justify-center shadow-lg transition-all cursor-pointer disabled:bg-slate-600 disabled:cursor-not-allowed"
                        title="사진 찍기"
                      >
                        <div className="w-12 h-12 bg-white rounded-full border border-slate-200" />
                      </button>

                      {/* Switch Camera Button */}
                      <button
                        type="button"
                        onClick={toggleFacingMode}
                        className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                        title="전면/후면 카메라 전환"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              )}

              {cameraError && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl cursor-pointer min-h-[40px]"
                  >
                    확인
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
