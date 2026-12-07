import type { AppView } from '../types/ipas';

export const GA_MEASUREMENT_ID = 'G-FHNC4RG13Q';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const VIEW_LABELS: Record<AppView, string> = {
  dashboard: '首頁儀表板',
  practice: '單元刷題練習',
  'exam-hub': '模擬考中心',
  'exam-runner': '模擬考測驗中',
  'exam-review': '模擬考成績檢討',
  'study-guide': '學習指南',
  flashcards: '名詞閃卡與觀念卡',
  quests: '知識闖關地圖',
  labs: '互動實驗室',
  'question-bank': '完整題庫總覽',
  analytics: '學習紀錄與分析',
  admin: '管理員後台'
};

function canTrack(): boolean {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return false;
  }
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1';
}

export function trackAppView(view: AppView, isGuest: boolean): void {
  if (!canTrack()) return;
  const label = VIEW_LABELS[view] ?? view;
  window.gtag?.('event', 'page_view', {
    page_title: `${label}｜iPAS AI應用規劃師中級練習平台`,
    page_path: `/ipas-ai-intermediate/${view}`,
    user_mode: isGuest ? 'guest' : 'member'
  });
}

export function trackAnalyticsEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (!canTrack()) return;
  window.gtag?.('event', eventName, params);
}
