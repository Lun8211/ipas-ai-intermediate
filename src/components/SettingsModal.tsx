import { useEffect, useState } from 'react';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword, type User } from 'firebase/auth';
import { Download, KeyRound, Monitor, Moon, RotateCcw, Sun, Upload } from 'lucide-react';
import { TRACKS } from '../data/curriculum';
import type { ColorSchemePreference, TrackId, UserProgress } from '../types/ipas';
import {
  exportProgressJson,
  hasLegacyGuestProgress,
  loadLegacyGuestProgress,
  parseImportedProgress
} from '../utils/storage';
import { ModalDialog } from './ModalDialog';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  isGuest?: boolean;
  firebaseUser: User | null;
  colorScheme: ColorSchemePreference;
  onChangeColorScheme: (pref: ColorSchemePreference) => void;
  progress: UserProgress;
  onUpdateProfile: (patch: Partial<Pick<UserProgress, 'profileName' | 'selectedTrack' | 'targetExamDate'>>) => void;
  onImportProgress: (imported: UserProgress) => void;
  onResetProgress: () => void;
  onApplyAccount?: () => void;
}

export function SettingsModal({
  open,
  onClose,
  isGuest = false,
  firebaseUser,
  colorScheme,
  onChangeColorScheme,
  progress,
  onUpdateProfile,
  onImportProgress,
  onResetProgress,
  onApplyAccount
}: SettingsModalProps) {
  const [osDark, setOsDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string>('');

  // Change password state
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmNewPwd, setConfirmNewPwd] = useState('');
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const legacyAvailable = open && !isGuest && hasLegacyGuestProgress();

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => setOsDark(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const handleDownloadBackup = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ipas-l2-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedProgress(text);
      if (!parsed) {
        setImportFeedback('❌ 備份檔格式無效，請確認為本平台匯出的 JSON 檔。');
        return;
      }
      onImportProgress(parsed);
      setImportFeedback('✅ 已成功匯入並同步至雲端帳號！');
    } catch {
      setImportFeedback('❌ 讀取檔案失敗，請稍後再試。');
    } finally {
      e.target.value = '';
    }
  };

  const handleImportLegacyLocal = () => {
    const legacy = loadLegacyGuestProgress();
    if (!legacy) return;
    onImportProgress({
      ...legacy,
      profileName: progress.profileName
    });
    setImportFeedback('✅ 已將您先前本機瀏覽器的舊版刷題進度匯入並同步到目前雲端帳號！');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    if (!firebaseUser || !firebaseUser.email) return;
    if (newPwd.length < 6) {
      setPwdMsg({ ok: false, text: '新密碼至少須為 6 個字元。' });
      return;
    }
    if (newPwd !== confirmNewPwd) {
      setPwdMsg({ ok: false, text: '兩次輸入的新密碼不一致。' });
      return;
    }
    setPwdBusy(true);
    try {
      const cred = EmailAuthProvider.credential(firebaseUser.email, oldPwd);
      await reauthenticateWithCredential(firebaseUser, cred);
      await updatePassword(firebaseUser, newPwd);
      setOldPwd('');
      setNewPwd('');
      setConfirmNewPwd('');
      setPwdMsg({ ok: true, text: '✅ 密碼已成功更新！下次登入請使用新密碼。' });
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setPwdMsg({ ok: false, text: '目前密碼不正確，請重新輸入。' });
      } else {
        setPwdMsg({ ok: false, text: (err as Error)?.message || '密碼修改失敗，請稍後再試。' });
      }
    } finally {
      setPwdBusy(false);
    }
  };

  return (
    <>
      <ModalDialog open={open} onClose={onClose} title={isGuest ? '遊客體驗設定' : '帳號設定與雲端紀錄備份'}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 3-State Color Scheme Toggle */}
          <section>
            <h2 style={{ fontSize: '0.96rem', marginBottom: '8px' }}>外觀主題（Color Scheme）</h2>
            <div className="segmented-control" role="radiogroup" aria-label="外觀主題選擇">
              <button
                type="button"
                role="radio"
                aria-checked={colorScheme === 'system'}
                className={`segmented-btn ${colorScheme === 'system' ? 'segmented-btn--active' : ''}`}
                onClick={() => onChangeColorScheme('system')}
              >
                <Monitor size={14} aria-hidden="true" style={{ marginRight: 5, verticalAlign: '-2px' }} />
                跟隨系統（目前{osDark ? '深色' : '亮色'}）
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={colorScheme === 'light'}
                className={`segmented-btn ${colorScheme === 'light' ? 'segmented-btn--active' : ''}`}
                onClick={() => onChangeColorScheme('light')}
              >
                <Sun size={14} aria-hidden="true" style={{ marginRight: 5, verticalAlign: '-2px' }} />
                亮色模式
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={colorScheme === 'dark'}
                className={`segmented-btn ${colorScheme === 'dark' ? 'segmented-btn--active' : ''}`}
                onClick={() => onChangeColorScheme('dark')}
              >
                <Moon size={14} aria-hidden="true" style={{ marginRight: 5, verticalAlign: '-2px' }} />
                深色模式
              </button>
            </div>
          </section>

          {/* Learner Info & Target Track */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '0.96rem', marginBottom: '2px' }}>報考組別與個人資料</h2>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                {isGuest ? '體驗顯示名稱（僅本次瀏覽生效，不會保存）' : '學員顯示名稱（同步雲端）'}
              </span>
              <input
                type="text"
                value={progress.profileName}
                maxLength={24}
                onChange={(e) => onUpdateProfile({ profileName: e.target.value || (isGuest ? '遊客體驗' : '中級備考學員') })}
                className="text-input"
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>主攻考科組別</span>
              <select
                value={progress.selectedTrack}
                onChange={(e) => onUpdateProfile({ selectedTrack: e.target.value as TrackId })}
                className="text-input"
              >
                {TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>目標考試日期（選填，用於倒數計時）</span>
              <input
                type="date"
                value={progress.targetExamDate}
                onChange={(e) => onUpdateProfile({ targetExamDate: e.target.value })}
                className="text-input"
              />
            </label>
          </section>

          {/* Change Password */}
          {firebaseUser ? (
            <section
              style={{
                padding: '14px',
                borderRadius: '10px',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)'
              }}
            >
              <h2 style={{ fontSize: '0.95rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <KeyRound size={15} aria-hidden="true" /> 修改登入密碼
              </h2>
              <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <input
                  type="password"
                  required
                  placeholder="目前密碼"
                  value={oldPwd}
                  onChange={(e) => setOldPwd(e.target.value)}
                  className="text-input"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="新密碼（至少 6 碼）"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="text-input"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="確認新密碼"
                  value={confirmNewPwd}
                  onChange={(e) => setConfirmNewPwd(e.target.value)}
                  className="text-input"
                />
                <button type="submit" className="btn btn--outline btn--sm" disabled={pwdBusy} style={{ alignSelf: 'flex-start' }}>
                  {pwdBusy ? '更新中...' : '更新密碼'}
                </button>
                {pwdMsg ? (
                  <div className={`badge ${pwdMsg.ok ? 'badge--success' : 'badge--danger'}`} style={{ whiteSpace: 'normal' }}>
                    {pwdMsg.text}
                  </div>
                ) : null}
              </form>
            </section>
          ) : null}

          {/* Export / Import or Guest Persistence Notice */}
          {isGuest ? (
            <section
              style={{
                padding: '14px',
                borderRadius: '10px',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <h2 style={{ fontSize: '0.96rem', margin: 0 }}>遊客模式進度說明</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
                目前為遊客體驗模式，可完整體驗所有功能，但練習進度、收藏題目與模擬考成績不會保存（重新整理或離開即清空），也不提供雲端同步與匯出備份。
              </p>
              {onApplyAccount ? (
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  style={{ alignSelf: 'flex-start' }}
                  onClick={onApplyAccount}
                >
                  前往申請正式帳號
                </button>
              ) : null}
            </section>
          ) : (
            <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 style={{ fontSize: '0.96rem', marginBottom: '2px' }}>學習紀錄匯出與還原</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: 0 }}>
                您的刷題進度會自動同步到 Firebase 雲端帳號，換手機或換電腦重新登入即可接續；也可另行匯出 JSON 備份。
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn--outline btn--sm" onClick={handleDownloadBackup}>
                  <Download size={15} aria-hidden="true" />
                  匯出進度 JSON
                </button>
                <label className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                  <Upload size={15} aria-hidden="true" />
                  匯入備份檔
                  <input
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    onChange={handleUploadBackup}
                  />
                </label>
                {legacyAvailable ? (
                  <button type="button" className="btn btn--primary btn--sm" onClick={handleImportLegacyLocal}>
                    📥 匯入先前本機舊版進度
                  </button>
                ) : null}
              </div>
              {importFeedback ? (
                <div className="badge badge--info" style={{ alignSelf: 'flex-start', whiteSpace: 'normal' }}>
                  {importFeedback}
                </div>
              ) : null}
            </section>
          )}

          {/* Danger Zone */}
          <section
            style={{
              padding: '14px',
              borderRadius: '10px',
              border: '1px solid var(--danger-border)',
              background: 'var(--danger-soft)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
              <div>
                <strong style={{ color: 'var(--danger)', fontSize: '0.92rem' }}>
                  {isGuest ? '清除本次遊客體驗紀錄' : '清除本帳號全部練習紀錄'}
                </strong>
                <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {isGuest
                    ? '將重置本次瀏覽期間暫存於記憶體的答題正確率、闖關 XP 與模擬考紀錄。'
                    : '將重置本帳號雲端與本機的答題正確率、闖關 XP 與模擬考歷史紀錄。'}
                </p>
              </div>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => setConfirmResetOpen(true)}
              >
                <RotateCcw size={14} aria-hidden="true" />
                重置進度
              </button>
            </div>
          </section>
        </div>
      </ModalDialog>

      {/* Safe Destructive Confirmation Dialog with autofocus on Cancel */}
      <ModalDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="確定要清除所有學習進度嗎？"
        maxWidth="420px"
        footer={
          <>
            <button
              type="button"
              className="btn btn--outline"
              autoFocus
              onClick={() => setConfirmResetOpen(false)}
            >
              取消保留
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => {
                onResetProgress();
                setConfirmResetOpen(false);
                onClose();
              }}
            >
              確定清除重置
            </button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--text-muted)' }}>
          {isGuest
            ? '此動作會清空本次遊客體驗期間的刷題紀錄、收藏清單、闖關 XP 與模擬考分數。'
            : '此動作會清除本帳號雲端儲存的刷題紀錄、收藏清單、闖關 XP 與模擬考分數且無法復原。若要保留紀錄，請先取消並匯出 JSON 備份。'}
        </p>
      </ModalDialog>
    </>
  );
}
