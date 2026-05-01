import { useState, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ email:'', password:'', first_name:'', last_name:'', date_of_birth:'', nickname:'', about_me:'' });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => { if(v) fd.append(k,v); });
      if (avatar) fd.append('avatar', avatar);
      await register(fd);
    } catch (err) { setError(err.response?.data?.error || 'Registration failed'); }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:'100vh', background:'#1A1A1A', fontFamily:"'Space Grotesk',sans-serif", display:'flex', alignItems:'stretch' }}>

      {/* LEFT — decorative */}
      <div style={{ width:220, background:'#FFE500', borderRight:'4px solid #1A1A1A', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:32, flexShrink:0 }}>
        <div>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:56, letterSpacing:2, color:'#1A1A1A', lineHeight:.9 }}>
            EDU<br/>CHAT
          </div>
          <div style={{ height:4, background:'#1A1A1A', marginTop:16 }}/>
        </div>
        <div>
          <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, letterSpacing:2, color:'rgba(26,26,26,.6)' }}>SINCE 2024</p>
          <div style={{ height:80, width:4, background:'#1A1A1A', marginTop:8 }}/>
        </div>
      </div>

      {/* FORM AREA */}
      <div style={{ flex:1, background:'#F5F0E8', borderLeft:'none', display:'flex', justifyContent:'center', alignItems:'flex-start', padding:'48px 48px', overflowY:'auto' }}>
        <div style={{ width:'100%', maxWidth:520 }}>
          {/* header */}
          <div style={{ marginBottom:32 }}>
            <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11, letterSpacing:3, color:'#888', marginBottom:6 }}>NEW MEMBER</p>
            <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:48, letterSpacing:2, color:'#1A1A1A', margin:0, lineHeight:1 }}>CREATE ACCOUNT</h1>
            <div style={{ display:'flex', gap:4, marginTop:10 }}>
              <div style={{ height:4, width:40, background:'#FFE500', border:'1px solid #1A1A1A' }}/>
              <div style={{ height:4, width:20, background:'#1A1A1A' }}/>
              <div style={{ height:4, width:10, background:'#FF3B3B' }}/>
            </div>
          </div>

          {error && (
            <div style={{ border:'2px solid #FF3B3B', background:'rgba(255,59,59,.08)', padding:'10px 14px', marginBottom:20, display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:8, height:8, background:'#FF3B3B', flexShrink:0 }}/>
              <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11, color:'#FF3B3B' }}>{error}</span>
            </div>
          )}

          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {/* AVATAR */}
            <div style={{ border:'3px solid #1A1A1A', background:'#fff', padding:16, display:'flex', alignItems:'center', gap:16, boxShadow:'4px 4px 0 #1A1A1A' }}>
              <div onClick={()=>fileRef.current.click()} style={{
                width:64, height:64, border:'2px solid #1A1A1A', cursor:'pointer',
                overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center',
                background:'#F5F0E8', flexShrink:0, transition:'transform .1s',
              }}
              onMouseEnter={e=>e.currentTarget.style.transform='translate(-2px,-2px)'}
              onMouseLeave={e=>e.currentTarget.style.transform='translate(0,0)'}
              >
                {preview
                  ? <img src={preview} style={{width:'100%',height:'100%',objectFit:'cover'}} alt=""/>
                  : <span style={{fontSize:24}}>+</span>
                }
              </div>
              <div>
                <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11, fontWeight:700, letterSpacing:1, color:'#1A1A1A', margin:'0 0 4px' }}>PROFILE PHOTO</p>
                <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, color:'#888', margin:'0 0 6px' }}>Optional — JPG, PNG, GIF</p>
                <button type="button" onClick={()=>fileRef.current.click()}
                  style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, letterSpacing:1, color:'#1A1A1A', background:'#FFE500', border:'2px solid #1A1A1A', padding:'3px 10px', cursor:'pointer', fontWeight:700 }}>
                  {preview ? 'CHANGE' : 'UPLOAD'}
                </button>
              </div>
              <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.gif" hidden
                onChange={e=>{ const f=e.target.files[0]; if(f){setAvatar(f);setPreview(URL.createObjectURL(f));} }}/>
            </div>

            {/* NAME ROW */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div>
                <label className="label">First Name *</label>
                <input className="input" type="text" value={form.first_name} onChange={set('first_name')} placeholder="John" required />
              </div>
              <div>
                <label className="label">Last Name *</label>
                <input className="input" type="text" value={form.last_name} onChange={set('last_name')} placeholder="Doe" required />
              </div>
            </div>

            <div>
              <label className="label">Email Address *</label>
              <input className="input" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required />
            </div>

            <div>
              <label className="label">Password *</label>
              <div style={{ position:'relative' }}>
                <input className="input" type={showPass?'text':'password'} value={form.password} onChange={set('password')} placeholder="Min 6 characters" minLength={6} required style={{paddingRight:52}}/>
                <button type="button" onClick={()=>setShowPass(!showPass)}
                  style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontFamily:"'IBM Plex Mono',monospace",fontSize:10,color:'#888',letterSpacing:1 }}>
                  {showPass?'HIDE':'SHOW'}
                </button>
              </div>
            </div>

            <div>
              <label className="label">Date of Birth *</label>
              <input className="input" type="date" value={form.date_of_birth} onChange={set('date_of_birth')} required />
            </div>

            {/* OPTIONAL SECTION */}
            <div style={{ borderTop:'2px dashed #aaa', paddingTop:14, marginTop:4 }}>
              <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, letterSpacing:3, color:'#888', marginBottom:12 }}>OPTIONAL FIELDS</p>
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                <div>
                  <label className="label">Nickname</label>
                  <input className="input" type="text" value={form.nickname} onChange={set('nickname')} placeholder="@username" />
                </div>
                <div>
                  <label className="label">About Me</label>
                  <textarea className="input" rows={2} value={form.about_me} onChange={set('about_me')} placeholder="Tell us about yourself..." style={{ resize:'none' }} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-lg" style={{ width:'100%', justifyContent:'center', marginTop:4 }}>
              {loading
                ? <><span style={{width:14,height:14,border:'2px solid rgba(26,26,26,.3)',borderTopColor:'#1A1A1A',borderRadius:'50%',display:'inline-block',animation:'spin .7s linear infinite'}}/> CREATING...</>
                : 'CREATE ACCOUNT →'}
            </button>
          </form>

          <div style={{ marginTop:28, paddingTop:20, borderTop:'2px solid #1A1A1A', textAlign:'center' }}>
            <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11, color:'#666' }}>ALREADY HAVE AN ACCOUNT? </span>
            <Link href="/login" className="link" style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11 }}>SIGN IN</Link>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
