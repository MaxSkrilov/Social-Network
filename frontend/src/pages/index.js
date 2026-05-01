import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import PostCard from '../components/PostCard';
import PostForm from '../components/PostForm';
import { API, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Home() {
  const { user } = useAuth();
  const toast = useToast();
  const [posts, setPosts]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [requests, setRequests] = useState([]);

  useEffect(() => { fetchFeed(); fetchRequests(); }, []);

  const fetchFeed = async () => {
    try { const r = await axios.get(`${API}/api/posts`, { withCredentials: true }); setPosts(r.data || []); } catch {}
    setLoading(false);
  };
  const fetchRequests = async () => {
    try { const r = await axios.get(`${API}/api/follow-requests`, { withCredentials: true }); setRequests(r.data || []); } catch {}
  };
  const accept = async id => {
    await axios.post(`${API}/api/follow/${id}/accept`, {}, { withCredentials: true });
    setRequests(p=>p.filter(r=>r.id!==id)); toast.success('Accepted');
  };
  const decline = async id => {
    await axios.post(`${API}/api/follow/${id}/decline`, {}, { withCredentials: true });
    setRequests(p=>p.filter(r=>r.id!==id));
  };

  return (
    <div style={{ display:'flex', gap:24, alignItems:'flex-start' }}>

      {/* FEED */}
      <div style={{ flex:1, minWidth:0 }}>
        <PostForm onPostCreated={p=>setPosts(prev=>[p,...prev])}/>

        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {[1,2,3].map(i=>(
              <div key={i} style={{ background:'#fff', border:'3px solid #1A1A1A', boxShadow:'4px 4px 0 #1A1A1A', padding:20 }}>
                <div style={{ display:'flex', gap:12, marginBottom:12 }}>
                  <div style={{ width:40, height:40, border:'2px solid #1A1A1A' }} className="skeleton"/>
                  <div style={{ flex:1 }}>
                    <div style={{ height:10, marginBottom:6, width:'40%' }} className="skeleton"/>
                    <div style={{ height:8, width:'25%' }} className="skeleton"/>
                  </div>
                </div>
                <div style={{ height:10, marginBottom:6 }} className="skeleton"/>
                <div style={{ height:10, width:'75%' }} className="skeleton"/>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div style={{ background:'#fff', border:'3px solid #1A1A1A', boxShadow:'4px 4px 0 #1A1A1A', padding:'48px 24px', textAlign:'center' }}>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:48, letterSpacing:3, color:'#eee', marginBottom:12 }}>EMPTY FEED</div>
            <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:12, color:'#888', letterSpacing:1 }}>Follow people or create your first post!</p>
          </div>
        ) : (
          <div>{posts.map(p=>(
            <PostCard key={p.id} post={p} onDelete={id=>setPosts(prev=>prev.filter(x=>x.id!==id))}/>
          ))}</div>
        )}
      </div>

      {/* SIDEBAR */}
      <div style={{ width:260, flexShrink:0, display:'flex', flexDirection:'column', gap:16 }}>

        {/* PROFILE CARD */}
        <div style={{ background:'#1A1A1A', border:'3px solid #1A1A1A', boxShadow:'4px 4px 0 #FFE500' }}>
          <div style={{ height:56, background:'repeating-linear-gradient(45deg,#FFE500,#FFE500 8px,#1A1A1A 8px,#1A1A1A 16px)' }}/>
          <div style={{ padding:'0 16px 16px', marginTop:-20 }}>
            <Link href={`/profile/${user.id}`}>
              <img src={user.avatar?`${API}${user.avatar}`:'/default-avatar.png'} className="avatar"
                style={{ width:44, height:44, border:'3px solid #FFE500', display:'block', marginBottom:8 }} alt=""/>
            </Link>
            <p style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, letterSpacing:2, color:'#FFE500', margin:'0 0 2px' }}>{user.first_name} {user.last_name}</p>
            {user.nickname && <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, color:'#666', margin:'0 0 10px' }}>@{user.nickname}</p>}
            <Link href={`/profile/${user.id}`} className="btn btn-primary btn-sm" style={{ display:'flex', justifyContent:'center', textDecoration:'none' }}>VIEW PROFILE</Link>
          </div>
        </div>

        {/* FOLLOW REQUESTS */}
        {requests.length > 0 && (
          <div style={{ background:'#fff', border:'3px solid #1A1A1A', boxShadow:'4px 4px 0 #FF3B3B' }} className="anim-scale">
            <div style={{ background:'#FF3B3B', padding:'8px 14px', display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:16, letterSpacing:2, color:'#fff' }}>FOLLOW REQUESTS</span>
              <div style={{ width:20, height:20, background:'#fff', border:'2px solid #fff', display:'flex', alignItems:'center', justifyContent:'center', marginLeft:'auto' }}>
                <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11, fontWeight:700, color:'#FF3B3B' }}>{requests.length}</span>
              </div>
            </div>
            <div style={{ padding:12, display:'flex', flexDirection:'column', gap:10 }}>
              {requests.map(r=>(
                <div key={r.id} style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <Link href={`/profile/${r.id}`}>
                    <img src={r.avatar?`${API}${r.avatar}`:'/default-avatar.png'} className="avatar" style={{width:32,height:32}} alt=""/>
                  </Link>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:12, fontWeight:700, color:'#1A1A1A', margin:'0 0 4px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.first_name} {r.last_name}</p>
                    <div style={{ display:'flex', gap:4 }}>
                      <button onClick={()=>accept(r.id)} className="btn btn-primary btn-sm" style={{padding:'2px 8px',fontSize:9}}>YES</button>
                      <button onClick={()=>decline(r.id)} className="btn btn-secondary btn-sm" style={{padding:'2px 8px',fontSize:9}}>NO</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QUICK LINKS */}
        <div style={{ background:'#fff', border:'3px solid #1A1A1A', boxShadow:'4px 4px 0 #1A1A1A' }}>
          <div style={{ background:'#F5F0E8', padding:'8px 14px', borderBottom:'2px solid #1A1A1A' }}>
            <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, fontWeight:700, letterSpacing:3, color:'#1A1A1A' }}>NAVIGATE</span>
          </div>
          {[{href:'/groups',label:'GROUPS'},{href:'/chat',label:'MESSAGES'},{href:`/profile/${user.id}`,label:'MY PROFILE'}].map(l=>(
            <Link key={l.href} href={l.href} style={{
              display:'flex', alignItems:'center', justifyContent:'space-between',
              padding:'11px 14px', textDecoration:'none',
              borderBottom:'1px solid #eee',
              fontFamily:"'IBM Plex Mono',monospace", fontSize:11, fontWeight:700,
              letterSpacing:1, color:'#1A1A1A', transition:'all .15s',
            }}
            onMouseEnter={e=>{e.currentTarget.style.background='#FFE500';e.currentTarget.style.paddingLeft='20px';}}
            onMouseLeave={e=>{e.currentTarget.style.background='#fff';e.currentTarget.style.paddingLeft='14px';}}>
              {l.label} <span style={{color:'#ccc'}}>→</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
