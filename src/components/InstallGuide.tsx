import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Smartphone, 
  Monitor, 
  Download, 
  Share, 
  PlusSquare, 
  MoreVertical, 
  Sparkles,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

// Extend window interface for beforeinstallprompt event
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export default function InstallGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isAlreadyInstalled, setIsAlreadyInstalled] = useState(false);
  const [activeTab, setActiveTab] = useState<"ios" | "android_chrome">("ios");

  useEffect(() => {
    // Check if app is running in standalone mode (already installed)
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches 
      || (window.navigator as any).standalone 
      || document.referrer.includes("android-app://");
    
    if (isStandalone) {
      setIsAlreadyInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent standard browser prompt so we can show custom UI
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Watch for successful installation
    window.addEventListener("appinstalled", () => {
      console.log("[PWA] NoonchiBot was successfully installed!");
      setIsAlreadyInstalled(true);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const triggerChromeInstall = async () => {
    if (!deferredPrompt) {
      // Fallback: open manual instruction modal
      setIsOpen(true);
      setActiveTab("android_chrome");
      return;
    }
    
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`[PWA] Install choice outcome: ${outcome}`);
      if (outcome === "accepted") {
        setIsAlreadyInstalled(true);
        setDeferredPrompt(null);
      }
    } catch (err) {
      console.error("[PWA] Error triggering install prompt:", err);
    }
  };

  if (isAlreadyInstalled) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl font-bold">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        <span>눈치봇 앱 설치 완료! PWA 실행 중</span>
      </div>
    );
  }

  return (
    <>
      {/* Install Promote Button in the Header or Area */}
      <div className="flex items-center gap-2">
        {deferredPrompt ? (
          <button
            type="button"
            onClick={triggerChromeInstall}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm animate-bounce"
            title="바탕화면에 눈치봇 앱 설치"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5px]" />
            <span>앱 설치하기</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            title="스마트폰/PC 설치 안내"
          >
            <Smartphone className="w-3.5 h-3.5 text-amber-600" />
            <span>홈 화면에 추가</span>
          </button>
        )}
      </div>

      {/* Manual Install Instruction Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="relative bg-[#fffdfa] border border-amber-100 rounded-3xl w-full max-w-lg shadow-2xl p-6 overflow-hidden z-10 max-h-[90vh] flex flex-col"
            >
              {/* Decorative top band */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500" />

              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-amber-100 mt-2">
                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                    <Sparkles className="w-4.5 h-4.5 text-amber-500 fill-amber-100" />
                    <span>눈치봇 바탕화면/홈 화면에 설치</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    매번 사이트를 검색하지 않고, 홈화면의 전용 앱으로 간편하게 실행하세요!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-amber-50/50 my-4 bg-amber-50/40 p-1.5 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setActiveTab("ios")}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === "ios"
                      ? "bg-white text-amber-950 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-slate-700" />
                  <span>아이폰 (iOS / Safari)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("android_chrome")}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === "android_chrome"
                      ? "bg-white text-amber-950 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Monitor className="w-4 h-4 text-amber-600" />
                  <span>안드로이드 / PC 크롬</span>
                </button>
              </div>

              {/* Tab Contents */}
              <div className="flex-grow overflow-y-auto pr-1 space-y-4 py-2 text-slate-700 text-xs leading-relaxed">
                {activeTab === "ios" ? (
                  <div className="space-y-3.5 animate-fadeIn">
                    <div className="p-3 bg-blue-50 border border-blue-100 text-blue-900 rounded-2xl flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      <p className="font-semibold text-[11px] leading-normal">
                        아이폰은 반드시 기본 <strong>Safari 브라우저</strong>로 접속해 주셔야 설치 단추가 보입니다. 카카오톡이나 다른 인앱 브라우저는 불가능해요!
                      </p>
                    </div>

                    <ol className="space-y-3">
                      <li className="flex items-start gap-3 p-3 bg-white border border-amber-50 rounded-2xl">
                        <span className="w-5 h-5 bg-amber-100 text-amber-900 font-bold rounded-full flex items-center justify-center shrink-0 text-[10px]">
                          1
                        </span>
                        <div>
                          <p className="font-bold text-slate-800">기기 하단 중앙의 공유 단추 누르기</p>
                          <p className="text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium">
                            사파리 브라우저 하단의 <strong className="text-slate-800 flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded-md"><Share className="w-3.5 h-3.5 text-blue-500" /> 공유하기</strong> 버튼을 터치합니다.
                          </p>
                        </div>
                      </li>

                      <li className="flex items-start gap-3 p-3 bg-white border border-amber-50 rounded-2xl">
                        <span className="w-5 h-5 bg-amber-100 text-amber-900 font-bold rounded-full flex items-center justify-center shrink-0 text-[10px]">
                          2
                        </span>
                        <div>
                          <p className="font-bold text-slate-800">'홈 화면에 추가' 선택하기</p>
                          <p className="text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium">
                            공유 메뉴를 아래로 조금 내린 후, <strong className="text-slate-800 flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded-md"><PlusSquare className="w-3.5 h-3.5 text-slate-600" /> 홈 화면에 추가</strong>를 누르세요.
                          </p>
                        </div>
                      </li>

                      <li className="flex items-start gap-3 p-3 bg-white border border-amber-50 rounded-2xl">
                        <span className="w-5 h-5 bg-amber-100 text-amber-900 font-bold rounded-full flex items-center justify-center shrink-0 text-[10px]">
                          3
                        </span>
                        <div>
                          <p className="font-bold text-slate-800">우측 상단 '추가' 완료하기</p>
                          <p className="text-slate-500 mt-0.5 font-medium">
                            우측 상단의 <strong>'추가'</strong> 버튼을 클릭하면 귀여운 눈치봇 아이콘의 앱 설치가 완료됩니다!
                          </p>
                        </div>
                      </li>
                    </ol>
                  </div>
                ) : (
                  <div className="space-y-3.5 animate-fadeIn">
                    <ol className="space-y-3">
                      <li className="flex items-start gap-3 p-3 bg-white border border-amber-50 rounded-2xl">
                        <span className="w-5 h-5 bg-amber-100 text-amber-900 font-bold rounded-full flex items-center justify-center shrink-0 text-[10px]">
                          1
                        </span>
                        <div>
                          <p className="font-bold text-slate-800">우측 상단 점 3개 메뉴 누르기</p>
                          <p className="text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium">
                            크롬(Chrome) 브라우저 우측 상단의 <strong className="text-slate-800 flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded-md"><MoreVertical className="w-3.5 h-3.5 text-slate-600" /> 메뉴</strong> 버튼을 탭합니다.
                          </p>
                        </div>
                      </li>

                      <li className="flex items-start gap-3 p-3 bg-white border border-amber-50 rounded-2xl">
                        <span className="w-5 h-5 bg-amber-100 text-amber-900 font-bold rounded-full flex items-center justify-center shrink-0 text-[10px]">
                          2
                        </span>
                        <div>
                          <p className="font-bold text-slate-800">'앱 설치' 또는 '홈 화면에 추가' 선택</p>
                          <p className="text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium">
                            메뉴 리스트에서 <strong className="text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-md">앱 설치 (Install app)</strong> 또는 <strong className="text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-md">홈 화면에 추가</strong>를 클릭합니다.
                          </p>
                        </div>
                      </li>

                      <li className="flex items-start gap-3 p-3 bg-white border border-amber-50 rounded-2xl">
                        <span className="w-5 h-5 bg-amber-100 text-amber-900 font-bold rounded-full flex items-center justify-center shrink-0 text-[10px]">
                          3
                        </span>
                        <div>
                          <p className="font-bold text-slate-800">설치 및 즉시 홈화면 사용</p>
                          <p className="text-slate-500 mt-0.5 font-medium">
                            팝업창에서 <strong>'설치'</strong> 버튼을 한 번 더 누르면 바탕화면 및 앱 목록에 눈치봇 앱이 영구 등록됩니다!
                          </p>
                        </div>
                      </li>
                    </ol>
                  </div>
                )}
              </div>

              {/* Action Footer */}
              <div className="pt-4 border-t border-amber-50 flex justify-end gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-2.5 bg-slate-900 text-white rounded-2xl text-xs font-bold cursor-pointer hover:bg-slate-800 active:scale-95 transition-all shadow-md w-full text-center"
                >
                  확인했습니다
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
