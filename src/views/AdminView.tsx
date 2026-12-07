import { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Crown,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  XCircle
} from 'lucide-react';
import { ModalDialog } from '../components/ModalDialog';
import { isAppCheckConfigured } from '../lib/firebase';
import type { AccountRole, AccountStatus, UserAccountDoc } from '../types/ipas';
import { deleteUserAccountAndProgress, reviewUserAccount } from '../utils/cloudSync';

interface AdminViewProps {
  currentAdmin: UserAccountDoc;
  accounts: UserAccountDoc[];
}

type AdminTab = 'pending' | 'approved' | 'all';

const STATUS_BADGE: Record<AccountStatus, { label: string; cls: string }> = {
  pending: { label: '⏳ 待審核', cls: 'badge--warning' },
  approved: { label: '✅ 已開通', cls: 'badge--success' },
  rejected: { label: '❌ 已駁回', cls: 'badge--danger' },
  disabled: { label: '⛔ 已停用', cls: 'badge--neutral' }
};

export function AdminView({ currentAdmin, accounts }: AdminViewProps) {
  const [tab, setTab] = useState<AdminTab>('pending');
  const [search, setSearch] = useState('');
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<UserAccountDoc | null>(null);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let blocked = 0;
    for (const a of accounts) {
      if (a.status === 'pending') pending++;
      else if (a.status === 'approved') approved++;
      else blocked++;
    }
    return { pending, approved, blocked, total: accounts.length };
  }, [accounts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((a) => {
      if (tab === 'pending' && a.status !== 'pending') return false;
      if (tab === 'approved' && a.status !== 'approved') return false;
      if (q) {
        const hay = `${a.displayName} ${a.email} ${a.applicationNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [accounts, tab, search]);

  const handleUpdate = async (
    target: UserAccountDoc,
    nextStatus: AccountStatus,
    nextRole?: AccountRole
  ) => {
    setBusyUid(target.uid);
    setFeedback('');
    try {
      await reviewUserAccount(target.uid, nextStatus, currentAdmin.email, nextRole);
      setFeedback(`✅ 已更新「${target.displayName} (${target.email})」狀態。`);
    } catch (err) {
      setFeedback(`❌ 操作失敗：${(err as Error)?.message ?? '權限不足或網路錯誤'}`);
    } finally {
      setBusyUid(null);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDeleteTarget) return;
    const target = confirmDeleteTarget;
    setConfirmDeleteTarget(null);
    setBusyUid(target.uid);
    setFeedback('');
    try {
      await deleteUserAccountAndProgress(target.uid);
      setFeedback(`🗑️ 已刪除「${target.displayName} (${target.email})」的資料庫紀錄與進度。`);
    } catch (err) {
      setFeedback(`❌ 刪除失敗：${(err as Error)?.message ?? '操作錯誤'}`);
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <main className="page-container">
      {/* Admin Summary Card */}
      <section className="card" style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div>
            <span className="badge badge--brand" style={{ marginBottom: '6px' }}>
              <ShieldCheck size={13} aria-hidden="true" /> 管理員審批中心
            </span>
            <h2 style={{ margin: '0 0 4px' }}>帳號申請審核與學員進度總覽</h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              所有新申請帳號皆須在此核准後才能進入刷題系統；學員的每次刷題與模擬考成績皆會即時雲端同步於此。
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge badge--success">
              <Crown size={13} aria-hidden="true" /> 目前登入管理員：{currentAdmin.email}
            </span>
            <span className={`badge ${isAppCheckConfigured ? 'badge--success' : 'badge--warning'}`}>
              <ShieldCheck size={13} aria-hidden="true" />
              {isAppCheckConfigured ? 'App Check 已啟用' : 'App Check 待設定 Site Key'}
            </span>
          </div>
        </div>

        <div className="kpi-grid-4">
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--warning)' }}>{counts.pending}</div>
            <div className="kpi-label">待審核申請</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--success)' }}>{counts.approved}</div>
            <div className="kpi-label">已開通帳號</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--danger)' }}>{counts.blocked}</div>
            <div className="kpi-label">駁回 / 停用</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--brand-accent)' }}>{counts.total}</div>
            <div className="kpi-label">總帳號數</div>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="card" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div className="segmented-control" role="tablist" aria-label="篩選帳號列表">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'pending'}
              className={`segmented-btn ${tab === 'pending' ? 'segmented-btn--active' : ''}`}
              onClick={() => setTab('pending')}
            >
              待審核請求 ({counts.pending})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'approved'}
              className={`segmented-btn ${tab === 'approved' ? 'segmented-btn--active' : ''}`}
              onClick={() => setTab('approved')}
            >
              已開通帳號 ({counts.approved})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'all'}
              className={`segmented-btn ${tab === 'all' ? 'segmented-btn--active' : ''}`}
              onClick={() => setTab('all')}
            >
              全部帳號 ({counts.total})
            </button>
          </div>

          <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: '340px' }}>
            <Search size={15} aria-hidden="true" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="search"
              placeholder="搜尋姓名、Email 或申請備註..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="text-input"
              style={{ paddingLeft: '32px' }}
            />
          </div>
        </div>

        {feedback ? (
          <div className="feedback-box feedback-box--info" style={{ marginTop: '12px' }}>
            {feedback}
          </div>
        ) : null}
      </section>

      {/* Account List */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '34px 20px', color: 'var(--text-muted)' }}>
          {tab === 'pending'
            ? '🎉 目前沒有待審核的帳號申請！'
            : '此分類下沒有符合條件的帳號。'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map((acc) => {
            const isSuper =
              acc.role === 'admin' &&
              acc.status === 'approved' &&
              acc.applicationNote === '系統管理員帳號' &&
              (!acc.reviewedBy || acc.reviewedBy.toLowerCase() === acc.email.toLowerCase());
            const isSelf = acc.uid === currentAdmin.uid;
            const st = STATUS_BADGE[acc.status];
            const isBusy = busyUid === acc.uid;

            return (
              <article key={acc.uid} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ flex: '1 1 320px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <strong style={{ fontSize: '1.05rem' }}>{acc.displayName}</strong>
                      <span className={`badge ${st.cls}`}>{st.label}</span>
                      <span className={`badge ${acc.role === 'admin' ? 'badge--brand' : 'badge--neutral'}`}>
                        {acc.role === 'admin' ? '👑 管理員' : '🎓 學員'}
                      </span>
                      {isSuper ? <span className="badge badge--info">最高管理員</span> : null}
                    </div>

                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      📧 {acc.email} · 申請時間：{new Date(acc.createdAt).toLocaleString('zh-TW')}
                    </div>

                    {acc.applicationNote ? (
                      <div style={{ fontSize: '0.88rem', marginBottom: '6px' }}>
                        📝 申請備註：{acc.applicationNote}
                      </div>
                    ) : null}

                    {acc.status === 'approved' ? (
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                        <span className="badge badge--neutral">已作答 {acc.totalAnswered ?? 0} 題</span>
                        <span className="badge badge--neutral">備考成熟度 {acc.overallReadiness ?? 0}%</span>
                        <span className="badge badge--neutral">模擬考 {acc.examCount ?? 0} 次</span>
                        {acc.lastActiveAt ? (
                          <span className="badge badge--neutral">
                            最後活動：{new Date(acc.lastActiveAt).toLocaleString('zh-TW')}
                          </span>
                        ) : null}
                      </div>
                    ) : acc.reviewedBy ? (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-faint)' }}>
                        審核紀錄：由 {acc.reviewedBy} 於{' '}
                        {acc.reviewedAt ? new Date(acc.reviewedAt).toLocaleString('zh-TW') : ''} 處理
                      </div>
                    ) : null}
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {acc.status === 'pending' ? (
                      <>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          disabled={isBusy}
                          onClick={() => handleUpdate(acc, 'approved')}
                        >
                          <CheckCircle2 size={15} aria-hidden="true" />
                          核准開通
                        </button>
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          disabled={isBusy}
                          onClick={() => handleUpdate(acc, 'rejected')}
                        >
                          <XCircle size={15} aria-hidden="true" />
                          駁回申請
                        </button>
                      </>
                    ) : !isSuper && !isSelf ? (
                      <>
                        {acc.status === 'approved' ? (
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            disabled={isBusy}
                            onClick={() => handleUpdate(acc, 'disabled')}
                          >
                            <Ban size={14} aria-hidden="true" />
                            停用帳號
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            disabled={isBusy}
                            onClick={() => handleUpdate(acc, 'approved')}
                          >
                            <UserCheck size={14} aria-hidden="true" />
                            重新開通
                          </button>
                        )}

                        {acc.status === 'approved' ? (
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            disabled={isBusy}
                            onClick={() =>
                              handleUpdate(acc, 'approved', acc.role === 'admin' ? 'student' : 'admin')
                            }
                          >
                            <Crown size={14} aria-hidden="true" />
                            {acc.role === 'admin' ? '降為學員' : '設為管理員'}
                          </button>
                        ) : null}

                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          disabled={isBusy}
                          aria-label={`刪除 ${acc.displayName}`}
                          onClick={() => setConfirmDeleteTarget(acc)}
                        >
                          <Trash2 size={15} color="var(--danger)" aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <span className="badge badge--neutral">
                        <UserX size={13} aria-hidden="true" />{' '}
                        {isSuper ? '受保護主管理員' : '目前登入帳號'}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ModalDialog
        open={confirmDeleteTarget !== null}
        onClose={() => setConfirmDeleteTarget(null)}
        title="確定刪除此帳號資料？"
        maxWidth="420px"
        footer={
          <>
            <button
              type="button"
              className="btn btn--outline"
              autoFocus
              onClick={() => setConfirmDeleteTarget(null)}
            >
              取消保留
            </button>
            <button type="button" className="btn btn--danger" onClick={handleDeleteConfirmed}>
              確定刪除
            </button>
          </>
        }
      >
        {confirmDeleteTarget ? (
          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            確定要清除「<strong>{confirmDeleteTarget.displayName}</strong>（{confirmDeleteTarget.email}）」在 Firestore 的申請資料與雲端刷題進度嗎？此動作無法復原。若要永久禁止此帳號使用，建議改按「駁回」或「停用」；刪除資料庫紀錄後，對方若重新登入會回到「待審核」狀態。
          </p>
        ) : null}
      </ModalDialog>
    </main>
  );
}
