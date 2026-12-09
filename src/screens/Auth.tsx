import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function Auth() {
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [invite, setInvite] = useState(() => new URLSearchParams(location.search).get('code') ?? '')
  const [age, setAge] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Bitte eine gültige E-Mail-Adresse eingeben.')
    if (pw.length < 8) return setError('Das Passwort braucht mindestens 8 Zeichen.')
    if (mode === 'register') {
      if (username.trim().length < 2) return setError('Bitte einen Nutzernamen mit mindestens 2 Zeichen wählen.')
      if (!invite.trim()) return setError('Bitte den Einladungscode eingeben.')
      if (!age) return setError('Bitte bestätige, dass du mindestens 18 bist.')
    }
    setBusy(true)
    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email, password: pw,
          options: {
            data: { username: username.trim(), invite: invite.trim().toUpperCase() },
            emailRedirectTo: location.origin + location.pathname,
          },
        })
        if (error) {
          setError(/database error|INVITE/i.test(error.message)
            ? 'Der Einladungscode ist ungültig oder aufgebraucht.'
            : /already|registered/i.test(error.message) ? 'Diese E-Mail ist schon registriert. Bitte anmelden.' : error.message)
        } else if (!data.session) {
          setDone(`Fast geschafft! Wir haben dir einen Bestätigungslink an ${email} geschickt. Öffne ihn, danach kannst du dich anmelden.`)
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
        if (error) setError(/confirm/i.test(error.message) ? 'Bitte bestätige zuerst deine E-Mail-Adresse.' : 'E-Mail oder Passwort stimmt nicht.')
      }
    } finally {
      setBusy(false)
    }
  }

  const forgot = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Gib oben deine E-Mail ein, dann schicken wir dir einen Link.')
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })
    if (error) setError(error.message)
    else setDone('Wir haben dir einen Link zum Zurücksetzen geschickt.')
  }

  return (
    <div className="scroll">
      <div className="hero-head" style={{ alignItems: 'center', paddingTop: 'calc(env(safe-area-inset-top) + 56px)', paddingBottom: 32, borderRadius: '0 0 32px 32px' }}>
        <img src={import.meta.env.BASE_URL + 'icon.svg'} width={76} height={76} alt="" style={{ borderRadius: 20 }} />
        <h1 className="display" style={{ margin: 0, fontSize: 48, letterSpacing: 2 }}>KÄKI</h1>
        <p style={{ margin: 0, fontWeight: 700 }}>Die Community fürs große Geschäft.</p>
      </div>
      {done ? (
        <div className="pad" style={{ paddingTop: 28 }}>
          <div className="info">{done}</div>
          <button className="btn" onClick={() => { setDone(''); setMode('login') }}>Zur Anmeldung</button>
        </div>
      ) : (
        <form className="pad" style={{ paddingTop: 24, paddingBottom: 40 }} onSubmit={submit} noValidate>
          <div className="seg" style={{ background: 'var(--sand)', border: 0, padding: 4 }}>
            <button type="button" className={mode === 'register' ? 'on' : ''} style={mode === 'register' ? { background: '#fff' } : {}} onClick={() => { setMode('register'); setError('') }}>Registrieren</button>
            <button type="button" className={mode === 'login' ? 'on' : ''} style={mode === 'login' ? { background: '#fff' } : {}} onClick={() => { setMode('login'); setError('') }}>Anmelden</button>
          </div>
          {mode === 'register' && (
            <label className="field">Nutzername
              <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="z. B. kloKönig" autoComplete="nickname" maxLength={24} />
            </label>
          )}
          <label className="field">E-Mail
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@beispiel.de" autoComplete="email" inputMode="email" />
          </label>
          <label className="field">Passwort
            <input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Mindestens 8 Zeichen" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </label>
          {mode === 'register' && (
            <>
              <label className="field">Einladungscode
                <input className="input" value={invite} onChange={(e) => setInvite(e.target.value)} placeholder="Von deinen Freunden" autoCapitalize="characters" />
              </label>
              <label className="row" style={{ fontSize: 14, minHeight: 44 }}>
                <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} style={{ width: 22, height: 22, accentColor: '#9A4F1C' }} />
                Ich bin mindestens 18 Jahre alt.
              </label>
            </>
          )}
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Bitte warten …' : mode === 'register' ? 'Konto erstellen' : 'Anmelden'}</button>
          {error && <p className="error">{error}</p>}
          {mode === 'login' && <button type="button" onClick={forgot} style={{ border: 0, background: 'none', color: '#9A4F1C', fontWeight: 700, fontSize: 14, minHeight: 44 }}>Passwort vergessen?</button>}
          <p className="sub" style={{ margin: 0, fontSize: 12, lineHeight: 1.5, textAlign: 'center' }}>
            Testversion für Freunde. Mit der Registrierung stimmst du zu, dass deine E-Mail-Adresse, dein Nutzername und deine Beiträge gespeichert werden. Du kannst dein Konto jederzeit im Profil löschen.
          </p>
        </form>
      )}
    </div>
  )
}
