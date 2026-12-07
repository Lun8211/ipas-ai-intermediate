import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Cloud,
  FileText,
  FlaskConical,
  Gamepad2,
  Layers,
  LogOut,
  Settings,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { TRACKS } from '../data/curriculum';
import type { AppView, TrackId } from '../types/ipas';

interface HeaderProps {
  view: AppView;
  subTitle?: string;
  subDetail?: string;
  profileName: string;
  userEmail: string;
  isGuest?: boolean;
  isAdmin: boolean;
  pendingCount: number;
  syncStatus: 'idle' | 'saving' | 'saved' | 'error' | 'guest';
  selectedTrack: TrackId;
  onNavigate: (view: AppView) => void;
  onOpenSettings: () => void;
  onLogout: () => void;
  rightAction?: React.ReactNode;
}

export function Header({
  view,
  subTitle,
  subDetail,
  profileName,
  userEmail,
  isGuest = false,
  isAdmin,
  pendingCount,
  syncStatus,
  selectedTrack,
  onNavigate,
  onOpenSettings,
  onLogout,
  rightAction
}: HeaderProps) {
  const trackInfo = TRACKS.find((t) => t.id === selectedTrack) ?? TRACKS[1];

  const syncLabel =
    isGuest || syncStatus === 'guest'
      ? '⏳ 遊客模式（不保存進度）'
      : syncStatus === 'saving'
        ? '☁️ 同步中...'
        : syncStatus === 'error'
          ? '⚠️ 離線暫存'
          : '☁️ 雲端已同步';

  if (view === 'dashboard') {
    return (
      <header className="top-header top-header--home">
        <div className="header-inner">
          <div className="header-brand">
            <h1>iPAS AI應用規劃師（中級）</h1>
            <p>線上備考練習平台 · L21 / L22 / L23 題庫 · Python 程式閱讀 · 全真模擬考</p>
          </div>
          <div className="header-right">
            <div className="header-meta-row" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <span>👤 {profileName}（{userEmail}）</span>
              <span>·</span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                <Cloud size={13} aria-hidden="true" />
                {syncLabel}
              </span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                <Sparkles size={13} aria-hidden="true" />
                {trackInfo.name}
              </span>
            </div>
            <nav className="nav-pills" aria-label="主要功能導覽">
              <button type="button" className="nav-pill" onClick={() => onNavigate('question-bank')}>
                <FileText size={15} aria-hidden="true" />
                題庫總覽
              </button>
              <button type="button" className="nav-pill" onClick={() => onNavigate('study-guide')}>
                <BookOpen size={15} aria-hidden="true" />
                學習指南
              </button>
              <button type="button" className="nav-pill" onClick={() => onNavigate('flashcards')}>
                <Layers size={15} aria-hidden="true" />
                名詞閃卡
              </button>
              <button type="button" className="nav-pill" onClick={() => onNavigate('quests')}>
                <Gamepad2 size={15} aria-hidden="true" />
                闖關學習
              </button>
              <button type="button" className="nav-pill" onClick={() => onNavigate('labs')}>
                <FlaskConical size={15} aria-hidden="true" />
                互動實驗室
              </button>
              <button type="button" className="nav-pill" onClick={() => onNavigate('analytics')}>
                <BarChart3 size={15} aria-hidden="true" />
                我的紀錄
              </button>
              {isAdmin ? (
                <button
                  type="button"
                  className="nav-pill nav-pill--admin"
                  onClick={() => onNavigate('admin')}
                >
                  <ShieldCheck size={15} aria-hidden="true" />
                  管理後台
                  {pendingCount > 0 ? (
                    <span className="nav-pill-badge" aria-label={`${pendingCount} 筆待審核`}>
                      {pendingCount}
                    </span>
                  ) : null}
                </button>
              ) : null}
              <button type="button" className="nav-pill" onClick={onOpenSettings}>
                <Settings size={15} aria-hidden="true" />
                設定
              </button>
              <button type="button" className="nav-pill" onClick={onLogout}>
                <LogOut size={15} aria-hidden="true" />
                {isGuest ? '登入 / 申請' : '登出'}
              </button>
            </nav>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="top-header top-header--sub">
      <div className="sub-header-inner">
        <div className="sub-header-left">
          <button type="button" className="nav-pill" onClick={() => onNavigate('dashboard')}>
            <ArrowLeft size={15} aria-hidden="true" />
            返回首頁
          </button>
        </div>
        <div className="sub-header-center">
          <h1>{subTitle ?? 'iPAS AI應用規劃師（中級）'}</h1>
          {subDetail ? <p>{subDetail}</p> : null}
        </div>
        <div className="sub-header-right">
          {rightAction}
          {isAdmin && view !== 'admin' ? (
            <button
              type="button"
              className="nav-pill nav-pill--admin"
              onClick={() => onNavigate('admin')}
              aria-label="管理後台"
            >
              <ShieldCheck size={15} aria-hidden="true" />
              {pendingCount > 0 ? <span className="nav-pill-badge">{pendingCount}</span> : null}
            </button>
          ) : null}
          <button
            type="button"
            className="nav-pill"
            onClick={onOpenSettings}
            aria-label="開啟設定"
          >
            <Settings size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="nav-pill"
            onClick={onLogout}
            aria-label={isGuest ? '離開遊客模式前往登入' : '登出'}
          >
            <LogOut size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
