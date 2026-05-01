import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const submit = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(email, password); }
    catch (err) { setError(err.response?.data?.error || 'Invalid credentials'); }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight:'100vh',
      background:'#1A1A1A',
      display:'flex',
      fontFamily:"'Space Grotesk', sans-serif",
    }}>
      {/* LEFT PANEL */}
      <div style={{
        flex:1, display:'flex', flexDirection:'column', justifyContent:'center',
        padding:'60px 64px', position:'relative', overflow:'hidden',
      }}>
        {/* diagonal stripe accent */}
        <div style={{
          position:'absolute', top:0, left:0, right:0, height:8,
          background:'repeating-linear-gradient(90deg,#FFE500 0,#FFE500 16px,#1A1A1A 16px,#1A1A1A 32px)',
        }}/>
        <div style={{
          position:'absolute', bottom:0, left:0, right:0, height:8,
          background:'repeating-linear-gradient(90deg,#FF3B3B 0,#FF3B3B 16px,#1A1A1A 16px,#1A1A1A 32px)',
        }}/>

        {/* BIG LOGO */}
        <div style={{ marginBottom:48 }}>
          <div style={{
            display:'inline-block',
            background:'#FFE500',
            padding:'4px 16px',
            border:'3px solid #FFE500',
            marginBottom:16,
          }}>
            <span style={{
              fontFamily:"'Bebas Neue', sans-serif",
              fontSize:64,
              letterSpacing:6,
              color:'#1A1A1A',
              lineHeight:1,
              display:'block',
            }}>EDUCHAT</span>
          </div>
          <p style={{ color:'#888', fontFamily:"'IBM Plex Mono',monospace", fontSize:12, letterSpacing:2, margin:0 }}>
            YOUR EDUCATIONAL COMMUNITY
          </p>
        </div>

        {/* FEATURE BULLETS */}
        {[
          ['01', 'Connect with students & educators'],
          ['02', 'Share knowledge, build together'],
          ['03', 'Groups, chats, and communities'],
        ].map(([n, t]) => (
          <div key={n} style={{ display:'flex', alignItems:'center', gap:16, marginBottom:20 }}>
            <span style={{
              fontFamily:"'Bebas Neue',sans-serif", fontSize:13,
              color:'#FFE500', letterSpacing:1,
              background:'rgba(255,229,0,.1)', border:'2px solid #333',
              padding:'3px 8px', flexShrink:0,
            }}>{n}</span>
            <span style={{ color:'#888', fontSize:14 }}>{t}</span>
          </div>
        ))}
      </div>

      {/* RIGHT PANEL - FORM */}
      <div style={{
        width: 440,
        background:'#F5F0E8',
        borderLeft:'4px solid #FFE500',
        display:'flex', flexDirection:'column', justifyContent:'center',
        padding:'60px 48px',
        position:'relative',
      }}>
        <div style={{ marginBottom:36 }}>
          <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11, letterSpacing:3, color:'#888', marginBottom:8 }}>WELCOME BACK</p>
          <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:42, letterSpacing:2, color:'#1A1A1A', margin:0, lineHeight:1 }}>SIGN IN</h1>
          <div style={{ height:4, width:60, background:'#FFE500', marginTop:10, border:'1px solid #1A1A1A' }}/>
        </div>

        {error && (
          <div style={{
            border:'2px solid #FF3B3B', background:'rgba(255,59,59,.08)',
            padding:'10px 14px', marginBottom:20,
            display:'flex', alignItems:'center', gap:10,
          }}>
            <div style={{ width:8, height:8, background:'#FF3B3B', flexShrink:0 }}/>
            <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11, color:'#FF3B3B' }}>{error}</span>
          </div>
        )}

        <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div>
            <label className="label">Email Address</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
              className="input" placeholder="you@example.com" required autoFocus />
          </div>
          <div>
            <label className="label">Password</label>
            <div style={{ position:'relative' }}>
              <input type={showPass?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)}
                className="input" placeholder="••••••••" required style={{ paddingRight:48 }} />
              <button type="button" onClick={()=>setShowPass(!showPass)}
                style={{
                  position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                  background:'none', border:'none', cursor:'pointer',
                  fontFamily:"'IBM Plex Mono',monospace", fontSize:10, color:'#888', letterSpacing:1,
                }}>
                {showPass ? 'HIDE' : 'SHOW'}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-lg" style={{ marginTop:8, width:'100%', justifyContent:'center' }}>
            {loading
              ? <><span style={{width:14,height:14,border:'2px solid rgba(26,26,26,.3)',borderTopColor:'#1A1A1A',borderRadius:'50%',display:'inline-block',animation:'spin .7s linear infinite'}}/> SIGNING IN...</>
              : 'SIGN IN →'}
          </button>
        </form>

        <div style={{ marginTop:32, paddingTop:24, borderTop:'2px solid #1A1A1A', textAlign:'center' }}>
          <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11, color:'#666' }}>NO ACCOUNT? </span>
          <Link href="/register" className="link" style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11 }}>CREATE ONE</Link>
        </div>

        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  );
}
