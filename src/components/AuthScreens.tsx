import { useState, type FormEvent, type ReactNode } from 'react';
import { ID_RULE, normId, strength, useAuth } from '../auth';
import { Desk, Home, Logo } from './icons';

const sv = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

function Side({ children }: { children: ReactNode }) {
  return (
    <section className="auth-side">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: 14, background: '#0F766E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Logo /></div>
        <span style={{ color: '#fff', fontSize: 22, fontWeight: 700, letterSpacing: -0.3 }}>담다</span>
      </div>
      {children}
    </section>
  );
}
const Headline = ({ a, b, p }: { a: string; b: string; p: string }) => (
  <>
    <h1 style={{ margin: '72px 0 0', color: '#fff', fontSize: 42, lineHeight: 1.28, fontWeight: 700, letterSpacing: -1 }}>{a}<br />{b}</h1>
    <p style={{ margin: '18px 0 0', color: '#A9CBC6', fontSize: 16, lineHeight: 1.6 }}>{p}</p>
  </>
);

export function Login({ onSignup }: { onSignup: () => void }) {
  const { login } = useAuth();
  const [id, setId] = useState(''); const [pw, setPw] = useState('');
  const [show, setShow] = useState(false); const [keep, setKeep] = useState(true);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !pw) return setErr('아이디와 비밀번호를 입력해 주세요');
    setBusy(true); setErr('');
    try { await login(normId(id), pw, keep); } catch (x) { setErr((x as Error).message); setBusy(false); }
  };
  return (
    <div className="auth">
      <Side>
        <Headline a="집에서 담고," b="학교에서 꺼내 봐요" p="같은 계정으로 로그인하면 집에서 저장한 링크와 메모가 학교 디벗에도 그대로 나타나요." />
        <div style={{ marginTop: 'auto', background: '#0F4A46', borderRadius: 20, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: '#E3F1EE', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Home s={24} /></div>
            <div style={{ flex: 1, height: 0, borderTop: '2px dashed #5FA8A0' }} />
            <div style={{ width: 48, height: 48, borderRadius: 14, background: '#14B8A6', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Desk c="#06302D" /></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, color: '#fff', fontSize: 14, fontWeight: 500 }}><span>집에서 저장</span><span>학교에서 열기</span></div>
        </div>
      </Side>
      <section className="auth-main">
        <form className="auth-form" onSubmit={submit}>
          <h2 style={{ margin: 0, fontSize: 30, fontWeight: 700, letterSpacing: -0.6 }}>다시 오셨네요</h2>
          <p style={{ margin: '10px 0 36px', color: '#55605E', fontSize: 15 }}>담다 계정으로 로그인하세요.</p>
          <label htmlFor="id" className="lbl">아이디</label>
          <input id="id" className="field" value={id} onChange={e => setId(e.target.value)} placeholder="아이디를 입력하세요" autoComplete="username" autoCapitalize="none" style={{ marginBottom: 20 }} />
          <label htmlFor="pw" className="lbl">비밀번호</label>
          <div style={{ position: 'relative', marginBottom: 16 }}>
            <input id="pw" className="field" type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)} placeholder="비밀번호를 입력하세요" autoComplete="current-password" style={{ paddingRight: 52 }} />
            <button type="button" aria-label={show ? '비밀번호 숨기기' : '비밀번호 보기'} onClick={() => setShow(!show)} style={{ position: 'absolute', right: 4, top: 4, width: 44, height: 44, border: 0, background: 'transparent', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" stroke="#55605E" strokeWidth="1.8" {...sv}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{show && <path d="M4 4l16 16" />}</svg>
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: '#3C4745', minHeight: 44, cursor: 'pointer' }}>
              <input type="checkbox" checked={keep} onChange={e => setKeep(e.target.checked)} style={{ width: 20, height: 20, accentColor: '#0F766E', margin: 0 }} />로그인 상태 유지
            </label>
            <button type="button" onClick={() => alert('비밀번호 찾기는 아직 준비 중이에요.\n계정 문제는 관리자(만든 사람)에게 알려 주세요.')} style={{ border: 0, background: 'none', fontSize: 14, color: '#0B5A54', fontWeight: 500, minHeight: 44 }}>비밀번호 찾기</button>
          </div>
          {err && <p role="alert" className="err">{err}</p>}
          <button className="btn-main" disabled={busy}>로그인</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '28px 0' }}>
            <span style={{ flex: 1, height: 1, background: '#DEDBD0' }} /><span style={{ fontSize: 13, color: '#55605E' }}>처음이신가요?</span><span style={{ flex: 1, height: 1, background: '#DEDBD0' }} />
          </div>
          <button type="button" className="btn-sub" onClick={onSignup}>회원가입</button>
        </form>
      </section>
    </div>
  );
}

const feats = [
  ['링크 붙여넣기만 하면 저장', '제목과 썸네일은 자동으로 채워져요', <path key="a" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />],
  ['폴더와 메모로 정리', '공부, 게임, 음악, 나중에 보기', <path key="b" d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />],
  ['학교 디벗에서도 같은 목록', '같은 계정으로 로그인만 하면 돼요', <g key="c"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></g>],
] as const;

export function Signup({ onLogin }: { onLogin: () => void }) {
  const { signUp, isIdAvailable } = useAuth();
  const [nick, setNick] = useState(''); const [id, setId] = useState('');
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [agree, setAgree] = useState(false);
  const [idState, setIdState] = useState<'' | 'ok' | 'taken' | 'bad' | 'checking'>('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const st = strength(pw);
  const uid = normId(id);

  const check = async () => {
    if (!ID_RULE.test(uid)) return setIdState('bad');
    setIdState('checking');
    setIdState((await isIdAvailable(uid)) ? 'ok' : 'taken');
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr('');
    if (!nick.trim()) return setErr('닉네임을 입력해 주세요');
    if (!ID_RULE.test(uid)) return setIdState('bad');
    if (pw.length < 8) return setErr('비밀번호는 8자 이상이어야 해요');
    if (pw !== pw2) return setErr('비밀번호 확인이 달라요');
    if (!agree) return setErr('이용약관과 개인정보 처리에 동의해 주세요');
    setBusy(true);
    try { await signUp(uid, nick.trim(), pw); } catch (x) { setErr((x as Error).message); setIdState('taken'); setBusy(false); }
  };
  const idMsg = { ok: ['#067647', '사용할 수 있는 아이디예요'], taken: ['#B4412F', '이미 사용 중인 아이디예요'], bad: ['#B4412F', '영문 소문자·숫자 4자 이상으로 적어 주세요'], checking: ['#55605E', '확인하는 중…'], '': null }[idState];
  const field = { height: 50 } as const;

  return (
    <div className="auth">
      <Side>
        <Headline a="계정 하나로" b="집과 학교를 이어요" p="가입은 닉네임과 비밀번호면 충분해요. 가입하고 나면 링크를 붙여넣어 바로 담을 수 있어요." />
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {feats.map(([t, d, icon]) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#0F4A46', borderRadius: 16, padding: '16px 18px' }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: '#14635E', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" stroke="#BDE8E2" strokeWidth="1.8" {...sv}>{icon}</svg>
              </div>
              <div><div style={{ color: '#fff', fontSize: 15, fontWeight: 700 }}>{t}</div><div style={{ color: '#A9CBC6', fontSize: 13, marginTop: 2 }}>{d}</div></div>
            </div>
          ))}
        </div>
      </Side>
      <section className="auth-main">
        <form className="auth-form" onSubmit={submit}>
          <button type="button" onClick={onLogin} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, color: '#55605E', fontSize: 14, fontWeight: 500, marginLeft: -6, border: 0, background: 'none' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" stroke="#55605E" strokeWidth="2" {...sv}><path d="M15 6l-6 6 6 6" /></svg>로그인으로
          </button>
          <h2 style={{ margin: '4px 0 0', fontSize: 30, fontWeight: 700, letterSpacing: -0.6 }}>회원가입</h2>
          <p style={{ margin: '8px 0 22px', color: '#55605E', fontSize: 15 }}>집과 학교에서 같은 계정으로 쓰게 돼요.</p>

          <label htmlFor="nick" className="lbl" style={{ marginBottom: 6 }}>닉네임</label>
          <input id="nick" className="field" style={{ ...field, marginBottom: 16 }} value={nick} onChange={e => setNick(e.target.value)} placeholder="예: 제현" maxLength={20} />

          <label htmlFor="uid" className="lbl" style={{ marginBottom: 6 }}>아이디</label>
          <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
            <input id="uid" className="field" style={{ ...field, flex: 1, minWidth: 0 }} value={id} onChange={e => { setId(e.target.value); setIdState(''); }} placeholder="영문, 숫자 4자 이상" autoComplete="username" autoCapitalize="none" />
            <button type="button" onClick={check} style={{ flex: 'none', height: 50, padding: '0 16px', borderRadius: 14, border: '1.5px solid #0F766E', background: '#fff', color: '#0B5A54', fontSize: 14, fontWeight: 700 }}>중복 확인</button>
          </div>
          <div role="status" style={{ minHeight: 20, fontSize: 13, fontWeight: 500, marginBottom: 12, color: idMsg?.[0] }}>{idMsg?.[1]}</div>

          <label htmlFor="pw1" className="lbl" style={{ marginBottom: 6 }}>비밀번호</label>
          <input id="pw1" className="field" style={{ ...field, marginBottom: 8 }} type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="8자 이상" autoComplete="new-password" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
            {[1, 2, 3].map(n => <span key={n} style={{ flex: 1, height: 4, borderRadius: 2, background: st.level >= n ? (st.level === 1 ? '#D97706' : '#0F766E') : '#DEDBD0' }} />)}
            <span style={{ marginLeft: 6, fontSize: 12, fontWeight: 500, color: '#3C4745', minWidth: 24 }}>{st.label}</span>
          </div>

          <label htmlFor="pw2" className="lbl" style={{ marginBottom: 6 }}>비밀번호 확인</label>
          <input id="pw2" className="field" style={{ ...field, marginBottom: 8 }} type="password" value={pw2} onChange={e => setPw2(e.target.value)} placeholder="비밀번호를 한 번 더 입력" autoComplete="new-password" />

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: '#3C4745', minHeight: 44, cursor: 'pointer', marginBottom: 12 }}>
            <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} style={{ width: 20, height: 20, accentColor: '#0F766E', margin: 0 }} />이용약관과 개인정보 처리에 동의해요
          </label>
          {err && <p role="alert" className="err">{err}</p>}
          <button className="btn-main" disabled={busy}>가입하고 시작하기</button>
        </form>
      </section>
    </div>
  );
}
