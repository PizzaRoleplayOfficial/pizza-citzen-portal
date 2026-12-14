import React from 'react';
import { CheckCircle2, Clock, XCircle, RefreshCw } from 'lucide-react';
import {
  PortalGlassActionButton,
  PortalGlassBadge,
  PortalGlassButton,
  PortalGlassCheckbox,
  PortalGlassInput,
  PortalOpticalCard,
} from '../components/PortalGlass';

interface ApplicationFormViewProps {
  myApplication: any;
  isLoading: boolean;
  questions: any[];
  currentUser: any;
  applyAnswers: Record<string, string | string[]>;
  applySubmitting: boolean;
  setApplyAnswers: React.Dispatch<React.SetStateAction<Record<string, string | string[]>>>;
  handleSubmitApplication: (e: React.FormEvent) => void;
  handleManualRefresh: () => void;
  setView: (view: any) => void;
  isMobile: boolean;
}

export const ApplicationFormView = ({
  myApplication,
  isLoading,
  questions,
  currentUser,
  applyAnswers,
  applySubmitting,
  setApplyAnswers,
  handleSubmitApplication,
  handleManualRefresh,
  setView,
  isMobile,
}: ApplicationFormViewProps) => {
  const statusBadgeText =
    myApplication?.status === 'approved'
      ? 'APPROVED'
      : myApplication?.status === 'pending'
      ? 'PENDING'
      : myApplication?.status === 'rejected'
      ? 'REJECTED'
      : 'OPEN';

  const statusBadgeClass =
    myApplication?.status === 'approved'
      ? 'bg-emerald-600 text-white'
      : myApplication?.status === 'pending'
      ? 'bg-amber-500 text-white'
      : myApplication?.status === 'rejected'
      ? 'bg-red-600 text-white'
      : 'bg-[#007aff] text-white';

  return (
    <div className="appllama-view-enter" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="view-header" style={{ marginBottom: '4px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="portal-kicker">CITIZEN APPLICATION</span>
            <PortalGlassBadge className={statusBadgeClass}>{statusBadgeText}</PortalGlassBadge>
          </div>
          <h2 className="portal-h1" style={{ margin: '0 0 6px 0' }}>市民申請</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.92rem' }}>
            申請が承認されると車両登録・すべての市民機能が利用可能になります。
          </p>
        </div>
        <PortalGlassButton
          size="sm"
          variant="glass"
          disabled={isLoading}
          onClick={handleManualRefresh}
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : undefined} />
          <span>更新</span>
        </PortalGlassButton>
      </div>

      {myApplication?.status === 'approved' && (
        <PortalOpticalCard
          spotlightColor="rgba(16, 185, 129, 0.16)"
          style={{
            padding: '28px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            borderColor: 'rgba(16, 185, 129, 0.35)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1 1 260px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'rgba(16, 185, 129, 0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              flexShrink: 0,
            }}>
              <CheckCircle2 size={28} style={{ color: 'var(--success)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px 0' }}>
                申請が承認されました
              </h3>
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.92rem', lineHeight: 1.55 }}>
                マイガレージから車両・トレーラーの新規登録申請が行えます。
              </p>
            </div>
          </div>
          <PortalGlassButton variant="primary" size="lg" onClick={() => setView('garage')}>
            マイガレージへ →
          </PortalGlassButton>
        </PortalOpticalCard>
      )}

      {myApplication?.status === 'pending' && (
        <PortalOpticalCard
          spotlightColor="rgba(245, 158, 11, 0.15)"
          style={{
            padding: '28px',
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
            borderColor: 'rgba(245, 158, 11, 0.3)',
          }}
        >
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'rgba(245, 158, 11, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            flexShrink: 0,
          }}>
            <Clock size={28} style={{ color: '#f59e0b' }} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px 0' }}>
              審査中です
            </h3>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.92rem', lineHeight: 1.55 }}>
              運営メンバーが申請内容を確認中です。完了までしばらくお待ちください。
            </p>
          </div>
        </PortalOpticalCard>
      )}

      {myApplication?.status === 'rejected' && (
        <PortalOpticalCard
          spotlightColor="rgba(239, 68, 68, 0.15)"
          style={{
            padding: '24px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            borderColor: 'rgba(239, 68, 68, 0.38)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'rgba(239, 68, 68, 0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <XCircle size={24} style={{ color: 'var(--error)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--error)', margin: 0 }}>
                申請が却下されました
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '2px 0 0' }}>
                下記のフォームから内容を修正して再申請できます。
              </p>
            </div>
          </div>
          {myApplication.reject_reason && (
            <div style={{ color: 'var(--text-main)', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', padding: '12px 16px', borderRadius: '12px', fontSize: '0.9rem', lineHeight: 1.55 }}>
              <strong>却下理由:</strong> {myApplication.reject_reason}
            </div>
          )}
        </PortalOpticalCard>
      )}

      {(!myApplication || myApplication.status === 'rejected') && (
        questions.length === 0 ? (
          <PortalOpticalCard style={{ padding: '40px', color: 'var(--text-muted)' }}>
            問題が設定されていません。管理者にお問い合わせください。
          </PortalOpticalCard>
        ) : (
          <form onSubmit={handleSubmitApplication} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <PortalOpticalCard style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Roblox ユーザー名</label>
                  <PortalGlassInput value={currentUser.roblox_username || ''} readOnly clearable={false} className="w-full opacity-85" />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Discord ユーザー名</label>
                  <PortalGlassInput value={currentUser.username} readOnly clearable={false} className="w-full opacity-85" />
                </div>
              </div>
              {!currentUser.roblox_username && (
                <p style={{ color: 'var(--error)', fontSize: '0.9rem', marginTop: '10px', marginBottom: 0 }}>
                  ⚠️ <button type="button" onClick={() => setView('profile')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline', fontWeight: 700 }}>設定画面でRobloxユーザー名を先に設定してください。</button>
                </p>
              )}
            </PortalOpticalCard>

            {questions.map((q: any) => (
              <PortalOpticalCard key={q.id} style={{ padding: '24px' }}>
                <p style={{ fontWeight: 700, marginBottom: '14px', lineHeight: 1.6, fontSize: '0.98rem' }}>
                  <span className="portal-tabular" style={{ color: 'var(--primary)', marginRight: '6px' }}>問{q.sort_order}.</span>
                  {q.question}
                </p>
                {q.type === 'radio' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {(JSON.parse(q.choices || '[]') as string[]).map((c: string) => {
                      const active = applyAnswers[q.id] === c;
                      return (
                        <label
                          key={c}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            cursor: 'pointer',
                            padding: '11px 14px',
                            borderRadius: '14px',
                            background: active ? 'rgba(0, 122, 255, 0.14)' : 'rgba(128,128,128,0.06)',
                            border: `1px solid ${active ? 'var(--primary)' : 'var(--glass-border)'}`,
                            transition: 'all 0.18s ease',
                          }}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            value={c}
                            checked={active}
                            onChange={() => setApplyAnswers((p) => ({ ...p, [q.id]: c }))}
                            style={{ accentColor: 'var(--primary)' }}
                          />
                          <span style={{ fontSize: '0.95rem' }}>{c}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
                {q.type === 'checkbox' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {(JSON.parse(q.choices || '[]') as string[]).map((c: string) => {
                      const checked = Array.isArray(applyAnswers[q.id]) && applyAnswers[q.id].includes(c);
                      return (
                        <div
                          key={c}
                          style={{
                            padding: '10px 14px',
                            borderRadius: '14px',
                            background: checked ? 'rgba(0, 122, 255, 0.12)' : 'rgba(128,128,128,0.06)',
                            border: `1px solid ${checked ? 'var(--primary)' : 'var(--glass-border)'}`,
                          }}
                        >
                          <PortalGlassCheckbox
                            checked={checked}
                            label={c}
                            onChange={(nextChecked) => {
                              const raw = applyAnswers[q.id];
                              const prev: string[] = Array.isArray(raw) ? raw : [];
                              setApplyAnswers((p) => ({
                                ...p,
                                [q.id]: nextChecked ? [...prev, c] : prev.filter((x) => x !== c),
                              }));
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
                {q.type === 'text' && (
                  <textarea
                    value={(applyAnswers[q.id] as string) || ''}
                    onChange={(e) => setApplyAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                    rows={3}
                    placeholder="回答を入力してください"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: '14px',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-main)',
                      fontSize: '16px',
                      background: 'var(--input-bg)',
                      resize: 'vertical',
                    }}
                  />
                )}
              </PortalOpticalCard>
            ))}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
              <PortalGlassButton
                type="submit"
                variant="primary"
                size="lg"
                disabled={applySubmitting || !currentUser.roblox_username}
                className="w-full sm:w-auto sm:min-w-[240px]"
              >
                {applySubmitting ? '送信中...' : (myApplication?.status === 'rejected' ? '再申請する' : '申請を送信する')}
              </PortalGlassButton>
            </div>
          </form>
        )
      )}
    </div>
  );
};
