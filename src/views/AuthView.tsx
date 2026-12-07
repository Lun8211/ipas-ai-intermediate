import { useEffect, useState } from 'react';
import {
  applyActionCode,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
  type User
} from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  LogIn,
  LogOut,
  MailCheck,
  RefreshCw,
  Sparkles,
  UserPlus,
  XCircle
} from 'lucide-react';
import { auth, SUPER_ADMIN_EMAIL } from '../lib/firebase';
import type { UserAccountDoc } from '../types/ipas';
import { clearPendingSignupInfo, ensureUserAccountDoc, setPendingSignupInfo } from '../utils/cloudSync';

interface AuthViewProps {
  currentUser: User | null;
  account: UserAccountDoc | null;
  gateMode: 'auth-form' | 'admin-verify' | 'pending' | 'rejected' | 'disabled' | 'loading';
  initialTab?: 'login' | 'apply';
  onRefreshGate: () => Promise<string | null>;
  onLogout: () => Promise<void>;
  onAppliedAccountReady: (acc: UserAccountDoc) => void;
  onEnterGuest: () => void;
}

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return '帳號或密碼不正確，請重新確認。';
    case 'auth/invalid-email':
      return 'Email 格式不正確，請輸入有效的電子郵件信箱。';
    case 'auth/email-already-in-use':
      return '此 Email 已經申請過帳號，請直接返回登入（若忘記密碼可點「忘記密碼」重設）。';
    case 'auth/weak-password':
      return '密碼強度不足，請設定至少 6 個字元的密碼。';
    case 'auth/too-many-requests':
      return '嘗試次數過多或驗證信寄送過於頻繁，請稍候幾分鐘再試。';
    case 'auth/operation-not-allowed':
      return '尚未在 Firebase Console 啟用「電子郵件/密碼」登入方式，請聯絡系統管理員。';
    case 'auth/network-request-failed':
      return '網路連線異常，請檢查網路狀態後再試。';
    case 'auth/expired-action-code':
      return '此驗證連結已過期，請點擊「重新寄送 Gmail 驗證信」取得最新連結。';
    case 'auth/invalid-action-code':
      return '此驗證碼無效或已使用過。若您已完成驗證，請直接點「重新檢查」；否則請重新寄送驗證信。';
    default:
      return (err as Error)?.message || '驗證過程發生錯誤，請稍後再試。';
  }
}

function extractOobCode(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const code = new URL(trimmed).searchParams.get('oobCode')?.trim();
      if (code) return code;
    } catch {
      // Fall through to regex extraction
    }
  }

  const match = trimmed.match(/[?&]oobCode=([^&#\s]+)/i);
  if (match?.[1]) {
    try {
      return decodeURIComponent(match[1]).trim();
    } catch {
      return match[1].trim();
    }
  }

  if (trimmed.includes('://') || /oobCode=/i.test(trimmed)) {
    return '';
  }

  return trimmed;
}

export function AuthView({
  currentUser,
  account,
  gateMode,
  initialTab = 'login',
  onRefreshGate,
  onLogout,
  onAppliedAccountReady,
  onEnterGuest
}: AuthViewProps) {
  const [tab, setTab] = useState<'login' | 'apply' | 'reset'>(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [applicationNote, setApplicationNote] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [manualVerifyInput, setManualVerifyInput] = useState('');
  const [manualResetLink, setManualResetLink] = useState('');
  const [manualResetPwd, setManualResetPwd] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const oobCode = params.get('oobCode')?.trim();
    if (mode === 'verifyEmail' && oobCode) {
      window.history.replaceState({}, '', window.location.pathname);
      setBusy(true);
      applyActionCode(auth, oobCode)
        .then(async () => {
          setInfoMsg('✅ 信箱驗證已完成！請登入或點擊「重新檢查」進入系統。');
          if (auth.currentUser) {
            await onRefreshGate();
          }
        })
        .catch((err) => {
          setErrorMsg(mapFirebaseAuthError(err));
        })
        .finally(() => {
          setBusy(false);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setErrorMsg('請輸入 Email 與密碼。');
      return;
    }
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, normalizedEmail, password);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const normalizedEmail = email.trim().toLowerCase();
    const cleanName = displayName.trim();
    if (!cleanName) {
      setErrorMsg('請輸入您的姓名或顯示名稱。');
      return;
    }
    if (!normalizedEmail) {
      setErrorMsg('請輸入 Email 信箱。');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('密碼長度至少須為 6 個字元。');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('兩次輸入的密碼不一致，請重新確認。');
      return;
    }

    setBusy(true);
    try {
      setPendingSignupInfo(normalizedEmail, {
        displayName: cleanName,
        applicationNote: applicationNote.trim()
      });
      const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      await updateProfile(cred.user, { displayName: cleanName.slice(0, 40) });

      if (normalizedEmail === SUPER_ADMIN_EMAIL) {
        await sendEmailVerification(cred.user);
        setInfoMsg('已寄送管理員信箱驗證信至您的 Gmail，請點擊信中連結後返回按下「重新檢查」。');
      } else {
        const created = await ensureUserAccountDoc(cred.user, {
          displayName: cleanName,
          applicationNote: applicationNote.trim()
        });
        onAppliedAccountReady(created);
      }
    } catch (err) {
      clearPendingSignupInfo(normalizedEmail);
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setErrorMsg('請輸入您註冊時使用的 Email。');
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      setInfoMsg(`已寄出密碼重設信至 ${normalizedEmail}，請至信箱（或垃圾郵件匣）點擊連結重設密碼。`);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendAdminVerify = async () => {
    if (!currentUser) return;
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      await sendEmailVerification(currentUser);
      setInfoMsg('已重新寄出驗證信！請至您的 Gmail（含垃圾郵件匣）查看並點擊連結。');
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckAgain = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      const statusMsg = await onRefreshGate();
      if (statusMsg) {
        setInfoMsg(statusMsg);
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleManualApplyVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const code = extractOobCode(manualVerifyInput);
    if (!code) {
      setErrorMsg('找不到有效的驗證碼（網址中的 oobCode= 為空或格式不完整），請確認從最新 Gmail 驗證信長按複製完整連結，或先按下方「重新寄送 Gmail 驗證信」。');
      return;
    }
    setBusy(true);
    try {
      await applyActionCode(auth, code);
      setManualVerifyInput('');
      setInfoMsg('✅ 信箱驗證已完成！正在為您開通管理員權限...');
      const statusMsg = await onRefreshGate();
      if (statusMsg) {
        setInfoMsg(statusMsg);
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleManualConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const code = extractOobCode(manualResetLink);
    if (!code) {
      setErrorMsg('找不到有效的重設碼（網址中的 oobCode= 為空或格式不完整），請確認貼上信中的完整連結。');
      return;
    }
    if (manualResetPwd.length < 6) {
      setErrorMsg('新密碼長度至少須為 6 個字元。');
      return;
    }
    setBusy(true);
    try {
      await confirmPasswordReset(auth, code, manualResetPwd);
      setManualResetLink('');
      setManualResetPwd('');
      setTab('login');
      setInfoMsg('✅ 密碼已重設成功！請使用新密碼登入。');
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-banner">
        <div className="auth-banner-inner">
          <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: '8px' }}>
            經濟部 iPAS 中級線上備考系統
          </span>
          <h1>iPAS AI應用規劃師中級練習平台</h1>
          <p>帳號安全雲端驗證 · L21 / L22 / L23 題庫 · 跨裝置練習進度自動同步</p>
        </div>
      </div>

      <main className="auth-card-wrap">
        {gateMode === 'loading' ? (
          <div className="card" style={{ textAlign: 'center', padding: '42px 24px' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
            <h2 style={{ margin: '0 0 6px' }}>正在載入雲端帳號與練習進度...</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              連線至台灣機房（asia-east1）安全驗證服務中
            </p>
          </div>
        ) : gateMode === 'admin-verify' ? (
          <div className="card">
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <MailCheck size={42} color="var(--brand-accent)" aria-hidden="true" />
              <h2 style={{ margin: '10px 0 6px' }}>管理員信箱一次性啟用驗證</h2>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                為了保護管理員帳號安全不外洩於公開程式碼，首次啟用 <strong>{currentUser?.email}</strong> 需先點擊信箱內的 Firebase 驗證連結。
              </p>
            </div>

            {errorMsg ? <div className="feedback-box feedback-box--wrong" style={{ marginBottom: '12px' }}>{errorMsg}</div> : null}
            {infoMsg ? <div className="feedback-box feedback-box--info" style={{ marginBottom: '12px' }}>{infoMsg}</div> : null}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
              <button type="button" className="btn btn--primary" disabled={busy} onClick={handleCheckAgain}>
                <CheckCircle2 size={16} aria-hidden="true" />
                我已點擊信中連結，重新檢查並進入管理員帳號
              </button>
              <button type="button" className="btn btn--outline" disabled={busy} onClick={handleResendAdminVerify}>
                <RefreshCw size={15} aria-hidden="true" />
                重新寄送 Gmail 驗證信
              </button>
              <button type="button" className="btn btn--ghost" disabled={busy} onClick={onLogout}>
                <LogOut size={15} aria-hidden="true" />
                登出切換帳號
              </button>
            </div>

            <div className="card card--subtle" style={{ padding: '14px' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: '0.94rem' }}>
                點開信中連結顯示錯誤？貼上驗證網址直接完成驗證
              </h3>
              <p style={{ margin: '0 0 10px', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                若 Firebase 驗證信中 apiKey 空白或受網域限制導致出現 The selected page mode is invalid，直接把 Gmail 驗證信裡的完整網址貼在下方即可完成安全驗證：
              </p>
              <form onSubmit={handleManualApplyVerify} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input
                  type="text"
                  required
                  placeholder="貼上 Gmail 信中的 https://...verifyEmail&oobCode=... 完整網址"
                  value={manualVerifyInput}
                  onChange={(e) => setManualVerifyInput(e.target.value)}
                  className="text-input"
                />
                <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  套用驗證連結並立即開通管理員
                </button>
              </form>
            </div>
          </div>
        ) : gateMode === 'pending' ? (
          <div className="card">
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <Clock size={42} color="var(--warning)" aria-hidden="true" />
              <h2 style={{ margin: '10px 0 6px' }}>帳號申請審核中</h2>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                您的註冊申請已成功送達雲端系統，請等待管理員於後台核准開通！
              </p>
            </div>

            <div className="card card--subtle" style={{ marginBottom: '16px', fontSize: '0.9rem' }}>
              <div><strong>申請姓名：</strong>{account?.displayName ?? currentUser?.displayName}</div>
              <div><strong>申請信箱：</strong>{account?.email ?? currentUser?.email}</div>
              {account?.applicationNote ? (
                <div><strong>備註說明：</strong>{account.applicationNote}</div>
              ) : null}
              <div style={{ marginTop: '6px' }}>
                <span className="badge badge--warning">⏳ 等待管理員審批開通</span>
              </div>
            </div>

            {errorMsg ? <div className="feedback-box feedback-box--wrong" style={{ marginBottom: '12px' }}>{errorMsg}</div> : null}
            {infoMsg ? <div className="feedback-box feedback-box--info" style={{ marginBottom: '12px' }}>{infoMsg}</div> : null}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button type="button" className="btn btn--primary" disabled={busy} onClick={handleCheckAgain}>
                <RefreshCw size={15} aria-hidden="true" />
                重新檢查審核狀態
              </button>
              <button type="button" className="btn btn--ghost" disabled={busy} onClick={onLogout}>
                <LogOut size={15} aria-hidden="true" />
                登出返回登入畫面
              </button>
            </div>
          </div>
        ) : gateMode === 'rejected' || gateMode === 'disabled' ? (
          <div className="card">
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <XCircle size={42} color="var(--danger)" aria-hidden="true" />
              <h2 style={{ margin: '10px 0 6px' }}>
                {gateMode === 'rejected' ? '帳號申請未通過' : '帳號已被停用'}
              </h2>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {gateMode === 'rejected'
                  ? '很抱歉，您的註冊申請未獲管理員核准。如有疑問請聯繫網站管理員。'
                  : '此帳號目前處於停用狀態，請聯繫網站管理員重新開通。'}
              </p>
            </div>
            <button type="button" className="btn btn--outline" style={{ width: '100%' }} onClick={onLogout}>
              <LogOut size={15} aria-hidden="true" />
              登出切換帳號
            </button>
          </div>
        ) : (
          <div className="card">
            {/* Auth Mode Tabs */}
            <div className="segmented-control" style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: '18px' }} role="tablist" aria-label="登入或申請帳號">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'login'}
                className={`segmented-btn ${tab === 'login' ? 'segmented-btn--active' : ''}`}
                onClick={() => {
                  setTab('login');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
              >
                <LogIn size={14} aria-hidden="true" style={{ marginRight: 5, verticalAlign: '-2px' }} />
                帳號登入
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'apply'}
                className={`segmented-btn ${tab === 'apply' ? 'segmented-btn--active' : ''}`}
                onClick={() => {
                  setTab('apply');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
              >
                <UserPlus size={14} aria-hidden="true" style={{ marginRight: 5, verticalAlign: '-2px' }} />
                申請帳號
              </button>
            </div>

            {errorMsg ? (
              <div className="feedback-box feedback-box--wrong" role="alert" style={{ marginTop: 0, marginBottom: '14px' }}>
                {errorMsg}
              </div>
            ) : null}
            {infoMsg ? (
              <div className="feedback-box feedback-box--correct" role="status" style={{ marginTop: 0, marginBottom: '14px' }}>
                {infoMsg}
              </div>
            ) : null}

            {tab === 'login' ? (
              <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 700 }}>登入帳號（Email）</span>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="text-input"
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 700 }}>密碼</span>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      placeholder="請輸入密碼"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="text-input"
                      style={{ paddingRight: '42px' }}
                    />
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      aria-label={showPwd ? '隱藏密碼' : '顯示密碼'}
                      onClick={() => setShowPwd((v) => !v)}
                      style={{ position: 'absolute', right: '4px', top: '50%', transform: 'translateY(-50%)', padding: '5px 8px' }}
                    >
                      {showPwd ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                    </button>
                  </div>
                </label>

                <button type="submit" className="btn btn--primary" disabled={busy} style={{ marginTop: '4px' }}>
                  <LogIn size={16} aria-hidden="true" />
                  {busy ? '驗證登入中...' : '登入開始備考'}
                </button>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '6px' }}>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => {
                      setTab('reset');
                      setErrorMsg('');
                      setInfoMsg('');
                    }}
                  >
                    <KeyRound size={14} aria-hidden="true" />
                    忘記密碼？
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => {
                      setTab('apply');
                      setErrorMsg('');
                      setInfoMsg('');
                    }}
                  >
                    <UserPlus size={14} aria-hidden="true" />
                    沒有帳號？立即申請
                  </button>
                </div>

                <div className="auth-divider" aria-hidden="true">
                  <span>或免帳號直接體驗</span>
                </div>

                <button
                  type="button"
                  className="btn btn--outline"
                  disabled={busy}
                  onClick={onEnterGuest}
                  style={{ width: '100%' }}
                >
                  <Sparkles size={16} aria-hidden="true" />
                  遊客免帳密登入練習
                </button>
                <p style={{ margin: '-6px 0 0', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  可立即體驗全部題庫、模擬考與互動功能（練習進度不會保存）
                </p>
              </form>
            ) : tab === 'apply' ? (
              <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="feedback-box feedback-box--info" style={{ marginTop: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.87rem', lineHeight: 1.55 }}>
                    <Info size={17} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong>遊客帳號體驗提示：</strong>
                      用遊客帳號免帳密登入即可<strong>體驗平台所有功能</strong>，但<strong>無法保存練習進度</strong>（重新整理或關閉頁面即清空）；若希望長期保留刷題紀錄並跨裝置同步，請於下方申請正式帳號。
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    disabled={busy}
                    onClick={onEnterGuest}
                    style={{ alignSelf: 'flex-start' }}
                  >
                    <Sparkles size={14} aria-hidden="true" />
                    先用遊客帳號免帳密體驗
                  </button>
                </div>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 700 }}>姓名 / 顯示名稱 *</span>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    placeholder="例如：王小明"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="text-input"
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 700 }}>Email 信箱 *</span>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="text-input"
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 700 }}>設定密碼（至少 6 碼）*</span>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    placeholder="請輸入至少 6 碼密碼"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="text-input"
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 700 }}>再次確認密碼 *</span>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    placeholder="請再次輸入相同密碼"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="text-input"
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 700 }}>申請備註（選填，給管理員審核參考）</span>
                  <input
                    type="text"
                    maxLength={300}
                    placeholder="例如：準備報考 115 年中級機器學習組"
                    value={applicationNote}
                    onChange={(e) => setApplicationNote(e.target.value)}
                    className="text-input"
                  />
                </label>

                <button type="submit" className="btn btn--primary" disabled={busy} style={{ marginTop: '4px' }}>
                  <UserPlus size={16} aria-hidden="true" />
                  {busy ? '送出申請中...' : '送出帳號申請'}
                </button>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    請輸入您的註冊 Email，系統將透過 Firebase 安全寄送密碼重設連結至您的信箱。
                  </p>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.9rem' }}>
                    <span style={{ fontWeight: 700 }}>註冊 Email</span>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="text-input"
                    />
                  </label>
                  <button type="submit" className="btn btn--primary" disabled={busy}>
                    <KeyRound size={16} aria-hidden="true" />
                    {busy ? '寄送中...' : '寄送重設密碼信'}
                  </button>
                </form>

                <details className="card card--subtle" style={{ padding: '12px 14px' }}>
                  <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.86rem' }}>
                    已收到重設密碼信但點開顯示錯誤？點此貼上連結直接重設
                  </summary>
                  <form onSubmit={handleManualConfirmReset} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                    <input
                      type="text"
                      required
                      placeholder="貼上重設信中的 https://...resetPassword&oobCode=... 完整網址"
                      value={manualResetLink}
                      onChange={(e) => setManualResetLink(e.target.value)}
                      className="text-input"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="輸入新密碼（至少 6 碼）"
                      value={manualResetPwd}
                      onChange={(e) => setManualResetPwd(e.target.value)}
                      className="text-input"
                    />
                    <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
                      <KeyRound size={14} aria-hidden="true" />
                      確認重設密碼
                    </button>
                  </form>
                </details>

                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setTab('login');
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                >
                  ← 返回登入
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <section className="auth-overview" aria-labelledby="platform-overview-heading">
        <div className="card">
          <div className="auth-overview-head">
            <h2 id="platform-overview-heading">經濟部 iPAS AI應用規劃師（中級）備考內容總覽</h2>
            <p>
              本平台專為報考經濟部 iPAS AI應用規劃師中級能力鑑定的考生設計，整合官方歷屆考題、學習指引題庫、每日觀念卡與 CBT 電腦模擬考，協助系統化掌握三大考科重點。
            </p>
          </div>

          <div className="auth-subject-grid">
            <article className="auth-subject-card">
              <span className="badge badge--primary">L21</span>
              <h3>人工智慧技術應用與規劃</h3>
              <p>涵蓋 AI 導入評估、資料治理與法遵、生成式 AI 與 RAG 系統規劃、模型風險管理與企業落地策略。</p>
            </article>
            <article className="auth-subject-card">
              <span className="badge badge--primary">L22</span>
              <h3>大數據處理分析與應用</h3>
              <p>涵蓋資料管線與 ETL 架構、分散式運算與儲存、探索性資料分析、特徵工程、統計推論與視覺化判讀。</p>
            </article>
            <article className="auth-subject-card">
              <span className="badge badge--primary">L23</span>
              <h3>機器學習技術與應用</h3>
              <p>涵蓋監督／非監督學習演算法、深度學習與 Transformer、模型評估指標、過擬合調校與 MLOps 部署。</p>
            </article>
          </div>

          <ul className="auth-feature-list">
            <li><strong>官方公開題庫即時同步：</strong>收錄 114／115 年中級試題與學習指引題目，完整支援圖表題縮放檢視。</li>
            <li><strong>CBT 電腦模擬測驗：</strong>依真實考試節奏計時作答，考後自動計分、顯示詳細解析與各單元弱點診斷。</li>
            <li><strong>章節講義與每日觀念卡：</strong>結合 11 個核心單元講義、翻卡記憶與互動式實驗室，加速建立解題直覺。</li>
            <li><strong>跨裝置雲端紀錄同步：</strong>登入後自動同步刷題進度、錯題本與收藏清單，手機與電腦無縫接續複習。</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
