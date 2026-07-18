import { Language, SampleAnnouncement } from "./types";

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: "vi", name: "베트남어", nativeName: "Tiếng Việt", flag: "🇻🇳" },
  { code: "en", name: "영어", nativeName: "English", flag: "🇺🇸" },
  { code: "zh", name: "중국어", nativeName: "中文 (简体)", flag: "🇨🇳" },
  { code: "ja", name: "일본어", nativeName: "日本語", flag: "🇯🇵" },
  { code: "tl", name: "필리핀어 (타갈로그어)", nativeName: "Tagalog", flag: "🇵🇭" },
  { code: "ru", name: "러시아어", nativeName: "Русский", flag: "🇷🇺" },
  { code: "km", name: "캄보디아어 (크메르어)", nativeName: "ភាសាខ្មែរ", flag: "🇰🇭" },
  { code: "mn", name: "몽골어", nativeName: "Монгол хэл", flag: "🇲🇳" },
  { code: "th", name: "태국어", nativeName: "ภาษาไทย", flag: "🇹🇭" }
];

export const SAMPLE_ANNOUNCEMENTS: SampleAnnouncement[] = [
  {
    id: "trip",
    title: "현장체험학습(봄소풍) 안내장",
    category: "🎒 현장체험학습",
    originalText: `안녕하세요. 2학년 현장체험학습(소풍) 일정을 안내해 드립니다.

일시: 5월 12일(화) 09:00 ~ 15:00
장소: 서울 에버랜드
준비물: 간편한 복장, 점심 도시락, 개인 물통, 멀미약(필요시)

* 참가 여부는 아래 신청서에 서명하여 내일까지 담임교사에게 제출해 주십시오. (불참 시 학교에서 별도 자율학습을 진행합니다.)`
  },
  {
    id: "consultation",
    title: "1학기 학부모 개별 상담 신청 안내",
    category: "💬 학부모 상담",
    originalText: `다음 주부터 1학기 학부모 개별 상담이 실시됩니다.

상담 일시를 아래 희망 시간표(1~3지망)에 체크하여 회신해 주시기 바랍니다.
상담 시간은 1인당 20분 내외로 진행되며, 대면 상담과 전화 상담 중 선택하실 수 있습니다.

* 교문 입장 시 단정한 복장을 착용해 주시고, 담임교사에게 개인적인 선물이나 다과류 제공은 정중히 사양합니다.`
  },
  {
    id: "supplies",
    title: "1학년 신입생 학용품 준비 안내",
    category: "✏️ 준비물",
    originalText: `우리 학교 신입생들의 입학을 진심으로 축하합니다.
원활한 학교 생활을 위해 다음 준비물을 3월 첫 주까지 마련해 보내주십시오.

준비물: 종합장(무제) 1권, 무늬 없는 흰색 지우개, 2B 연필 3자루(뾰족하게 깎아서), 색연필(12색), 크레파스(24색)

* 모든 학용품에는 반드시 아동의 이름을 선명하게 적어 주십시오.
* 너무 화려하거나 소리가 나는 기능성 학용품은 수업 분위기를 저해하므로 피해주시기 바랍니다.`
  }
];
