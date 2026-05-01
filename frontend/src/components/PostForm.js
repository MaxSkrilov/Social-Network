import { useState, useRef } from 'react';
import axios from 'axios';
import { useAuth, API } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function PostForm({ onPostCreated }) {
  const { user } = useAuth();
  const toast = useToast();
  const [content, setContent]     = useState('');
  const [privacy, setPrivacy]     = useState('public');
  const [image, setImage]         = useState(null);
  const [preview, setPreview]     = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [selected, setSelected]   = useState([]);
  const [showPicker, setShowPicker] = useState(false);
  const [focused, setFocused]     = useState(false);
  const fileRef = useRef();

  const loadFollowers = async () => {
    if (followers.length) return;
    try { const r = await axios.get(`${API}/api/users/${user.id}`, { withCredentials: true }); setFollowers(r.data.followers || []); } catch {}
  };

  const handlePrivacy = async v => {
    setPrivacy(v);
    if (v==='private') { await loadFollowers(); setShowPicker(true); }
    else { setShowPicker(false); setSelected([]); }
  };

  const submit = async () => {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('content', content); fd.append('privacy', privacy);
      if (image) fd.append('image', image);
      if (privacy==='private'&&selected.length) fd.append('viewers', selected.join(','));
      const r = await axios.post(`${API}/api/posts`, fd, { withCredentials: true });
      setContent(''); setPrivacy('public'); setImage(null); setPreview(null); setSelected([]); setShowPicker(false); setFocused(false);
      onPostCreated?.({...r.data, author:user, comment_count:0});
      toast.success('Posted!');
    } catch(e) { toast.error(e.response?.data?.error||'Failed'); }
    setSubmitting(false);
  };

  return (
    <div style={{
      background:'#fff', border:'3px solid #1A1A1A',
      boxShadow: focused ? '6px 6px 0 #FFE500' : '4px 4px 0 #1A1A1A',
      marginBottom:20, transition:'box-shadow .15s',
    }}>
      {/* HEADER BAR */}
      <div style={{
        background:'#1A1A1A', padding:'8px 16px',
        display:'flex', alignItems:'center', gap:8,
      }}>
        <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:14, letterSpacing:3, color:'#FFE500' }}>NEW POST</span>
        <div style={{ flex:1, height:1, background:'#333' }}/>
        <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, color:'#555' }}>
          {content.length}/500
        </span>
      </div>

      <div style={{ display:'flex', gap:12, padding:'14px 16px' }}>
        <img src={user.avatar?`${API}${user.avatar}`:'/default-avatar.png'} className="avatar" style={{width:38,height:38,flexShrink:0}} alt=""/>
        <div style={{ flex:1 }}>
          <textarea
            value={content}
            onChange={e=>setContent(e.target.value)}
            onFocus={()=>setFocused(true)}
            onBlur={()=>!content&&setFocused(false)}
            placeholder="WHAT'S ON YOUR MIND?"
            rows={focused ? 4 : 2}
            maxLength={500}
            style={{
              width:'100%', resize:'none', border:'none', outline:'none',
              fontFamily:"'Space Grotesk',sans-serif", fontSize:14,
              color:'#1A1A1A', background:'transparent', lineHeight:1.6,
              letterSpacing:.3,
            }}
          />

          {preview && (
            <div style={{ position:'relative', marginTop:10, border:'2px solid #1A1A1A' }}>
              <img src={preview} style={{width:'100%',maxHeight:200,objectFit:'cover',display:'block'}} alt=""/>
              <button onClick={()=>{setImage(null);setPreview(null);fileRef.current.value='';}}
                style={{
                  position:'absolute',top:8,right:8,background:'#1A1A1A',color:'#FFE500',
                  border:'none',width:24,height:24,cursor:'pointer',fontWeight:700,fontSize:12,
                  display:'flex',alignItems:'center',justifyContent:'center',
                }}>✕</button>
            </div>
          )}

          {showPicker && (
            <div style={{ marginTop:10, border:'2px solid #1A1A1A', padding:12, background:'#F5F0E8' }}>
              <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, letterSpacing:2, color:'#1A1A1A', fontWeight:700, margin:'0 0 10px' }}>SELECT VIEWERS:</p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {followers.map(f => (
                  <button key={f.id} onClick={()=>setSelected(p=>p.includes(f.id)?p.filter(x=>x!==f.id):[...p,f.id])}
                    style={{
                      display:'flex', alignItems:'center', gap:6, padding:'4px 10px',
                      border:'2px solid #1A1A1A', cursor:'pointer',
                      fontFamily:"'IBM Plex Mono',monospace", fontSize:10, fontWeight:700, letterSpacing:.5,
                      background: selected.includes(f.id) ? '#FFE500' : '#fff',
                      color:'#1A1A1A', transition:'all .1s',
                    }}>
                    <img src={f.avatar?`${API}${f.avatar}`:'/default-avatar.png'} className="avatar" style={{width:16,height:16}} alt=""/>
                    {f.first_name} {f.last_name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* BOTTOM TOOLBAR */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:12, paddingTop:10, borderTop:'2px solid #eee' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <button onClick={()=>fileRef.current.click()}
                style={{
                  background:'none', border:'2px solid #1A1A1A', padding:'5px 12px',
                  fontFamily:"'IBM Plex Mono',monospace", fontSize:10, fontWeight:700,
                  letterSpacing:1, color:'#1A1A1A', cursor:'pointer', transition:'all .15s',
                }}
                onMouseEnter={e=>{e.currentTarget.style.background='#FFE500';}}
                onMouseLeave={e=>{e.currentTarget.style.background='none';}}>
                + PHOTO
              </button>
              <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.gif" hidden
                onChange={e=>{const f=e.target.files[0];if(f){setImage(f);setPreview(URL.createObjectURL(f));}}}/>

              <select value={privacy} onChange={e=>handlePrivacy(e.target.value)}
                style={{
                  border:'2px solid #1A1A1A', padding:'5px 10px',
                  fontFamily:"'IBM Plex Mono',monospace", fontSize:10, fontWeight:700, letterSpacing:1,
                  background:'#fff', color:'#1A1A1A', cursor:'pointer', outline:'none',
                }}>
                <option value="public">◎ PUBLIC</option>
                <option value="almost_private">◑ FOLLOWERS</option>
                <option value="private">● SELECTED</option>
              </select>
            </div>

            <button onClick={submit} disabled={submitting||!content.trim()} className="btn btn-primary">
              {submitting
                ? <><span style={{width:12,height:12,border:'2px solid rgba(26,26,26,.3)',borderTopColor:'#1A1A1A',borderRadius:'50%',display:'inline-block',animation:'spin .7s linear infinite'}}/> POSTING</>
                : 'PUBLISH →'}
            </button>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
