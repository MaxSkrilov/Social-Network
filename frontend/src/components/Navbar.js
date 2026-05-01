import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import { useAuth, API } from '../context/AuthContext';
import { useWS } from '../context/WSContext';
import { useToast } from '../context/ToastContext';
import { formatDistanceToNow } from 'date-fns';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { on } = useWS();
  const toast = useToast();
  const router = useRouter();
  const [notifs, setNotifs]       = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showMenu,  setShowMenu]    = useState(false);
  const [search, setSearch]         = useState('');
  const [results, setResults]       = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const notifRef = useRef(null);
  const menuRef  = useRef(null);
  const unread   = notifs.filter(n => !n.is_read).length;

  useEffect(() => {
    if (!user) return;
    fetchNotifs();
    return on('notification', n => setNotifs(p => [{ ...n, is_read: false }, ...p]));
  }, [user]);

  useEffect(() => {
    const h = e => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
      if (menuRef.current  && !menuRef.current.contains(e.target))  setShowMenu(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const fetchNotifs = async () => {
    try { const r = await axios.get(`${API}/api/notifications`, { withCredentials: true }); setNotifs(r.data || []); } catch {}
  };

  const handleSearch = async e => {
    const q = e.target.value; setSearch(q);
    if (q.length < 2) { setResults([]); setShowSearch(false); return; }
    try { const r = await axios.get(`${API}/api/users/search?q=${q}`, { withCredentials: true }); setResults(r.data || []); setShowSearch(true); } catch {}
  };

  const markRead = async id => {
    await axios.put(`${API}/api/notifications/${id}/read`, {}, { withCredentials: true });
    setNotifs(p => p.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAll = async () => {
    await axios.put(`${API}/api/notifications/read-all`, {}, { withCredentials: true });
    setNotifs(p => p.map(n => ({ ...n, is_read: true })));
  };

  const handleAcceptFollow = async (n) => {
    try {
      await axios.post(`${API}/api/follow/${n.reference_id}/accept`, {}, { withCredentials: true });
      setNotifs(p => p.filter(not => not.id !== n.id));
      toast.success('Follow request accepted');
    } catch { toast.error('Failed'); }
  };

  const handleDeclineFollow = async (n) => {
    try {
      await axios.post(`${API}/api/follow/${n.reference_id}/decline`, {}, { withCredentials: true });
      setNotifs(p => p.filter(not => not.id !== n.id));
    } catch { toast.error('Failed'); }
  };

  if (!user) return null;
  const p = router.pathname;

  return (
    <nav style={{
      background: '#1A1A1A',
      borderBottom: '3px solid #FFE500',
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      {/* Top accent stripe */}
      <div style={{ height: 4, background: 'repeating-linear-gradient(90deg,#FFE500 0,#FFE500 12px,#1A1A1A 12px,#1A1A1A 24px)' }} />

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 16px', height: 56, display: 'flex', alignItems: 'center', gap: 12 }}>

        {/* LOGO */}
        <Link href="/" style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 28,
          letterSpacing: 3,
          color: '#FFE500',
          textDecoration: 'none',
          flexShrink: 0,
          lineHeight: 1,
          borderRight: '3px solid #333',
          paddingRight: 16,
          marginRight: 4,
        }}>
          EDUCHAT
        </Link>

        {/* SEARCH */}
        <div style={{ position: 'relative', flex: 1, maxWidth: 280 }}>
          <input
            value={search}
            onChange={handleSearch}
            onBlur={() => setTimeout(() => setShowSearch(false), 200)}
            placeholder="SEARCH PEOPLE..."
            style={{
              width: '100%',
              background: 'transparent',
              border: '2px solid #444',
              borderRadius: 0,
              padding: '6px 12px 6px 36px',
              color: '#fff',
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 11,
              letterSpacing: 1,
              outline: 'none',
              transition: 'border-color .15s, background .15s',
            }}
            onFocus={e => { e.target.style.borderColor='#FFE500'; e.target.style.background='rgba(255,229,0,.08)'; }}
            onBlurCapture={e => { e.target.style.borderColor='#444'; e.target.style.background='transparent'; }}
          />
          <svg style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', width:14, height:14, color:'#888' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          {showSearch && results.length > 0 && (
            <div className="anim-scale" style={{
              position:'absolute', top:'calc(100% + 4px)', left:0, right:0,
              background:'#1A1A1A', border:'3px solid #FFE500',
              boxShadow:'6px 6px 0 #FFE500', zIndex:100,
            }}>
              {results.map(u => (
                <Link key={u.id} href={`/profile/${u.id}`}
                  style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 12px', textDecoration:'none', borderBottom:'1px solid #333', transition:'background .1s' }}
                  onMouseEnter={e=>e.currentTarget.style.background='rgba(255,229,0,.1)'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                  onClick={() => { setShowSearch(false); setSearch(''); }}>
                  <img src={u.avatar ? `${API}${u.avatar}` : '/default-avatar.png'} className="avatar" style={{width:30,height:30}} alt="" />
                  <div>
                    <p style={{color:'#fff', fontSize:12, fontWeight:700, margin:0}}>{u.first_name} {u.last_name}</p>
                    {u.nickname && <p style={{color:'#888', fontSize:10, margin:0, fontFamily:"'IBM Plex Mono', monospace"}}>@{u.nickname}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* NAV LINKS */}
        <div style={{ display:'flex', alignItems:'center', gap:2, marginLeft: 4 }}>
          {[['/', 'HOME'], ['/groups', 'GROUPS'], ['/chat', 'CHAT']].map(([href, label]) => {
            const active = href === '/' ? p === '/' : p.startsWith(href);
            return (
              <Link key={href} href={href} style={{
                padding: '6px 14px',
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 2,
                textDecoration: 'none',
                border: '2px solid transparent',
                transition: 'all .15s',
                background: active ? '#FFE500' : 'transparent',
                color: active ? '#1A1A1A' : '#aaa',
                borderColor: active ? '#FFE500' : 'transparent',
              }}
              onMouseEnter={e=>{ if(!active){ e.currentTarget.style.color='#FFE500'; e.currentTarget.style.borderColor='#FFE500'; }}}
              onMouseLeave={e=>{ if(!active){ e.currentTarget.style.color='#aaa'; e.currentTarget.style.borderColor='transparent'; }}}
              >{label}</Link>
            );
          })}
        </div>

        {/* RIGHT ACTIONS */}
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:6 }}>

          {/* NOTIFICATIONS */}
          <div ref={notifRef} style={{ position:'relative' }}>
            <button
              onClick={() => { setShowNotifs(!showNotifs); setShowMenu(false); }}
              style={{
                position:'relative', background:'transparent',
                border: showNotifs ? '2px solid #FFE500' : '2px solid #444',
                padding:'6px', cursor:'pointer', color: showNotifs ? '#FFE500' : '#888',
                transition:'all .15s',
              }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor='#FFE500';e.currentTarget.style.color='#FFE500';}}
              onMouseLeave={e=>{if(!showNotifs){e.currentTarget.style.borderColor='#444';e.currentTarget.style.color='#888';}}}
            >
              <svg style={{width:18,height:18,display:'block'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
              </svg>
              {unread > 0 && (
                <span style={{
                  position:'absolute', top:-6, right:-6,
                  background:'#FF3B3B', color:'#fff',
                  fontFamily:"'IBM Plex Mono',monospace", fontSize:9, fontWeight:700,
                  border:'2px solid #1A1A1A',
                  minWidth:18, height:18, display:'flex', alignItems:'center', justifyContent:'center',
                  padding:'0 3px',
                }}>
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="anim-scale" style={{
                position:'absolute', right:0, top:'calc(100% + 8px)',
                width:320, background:'#1A1A1A',
                border:'3px solid #FFE500', boxShadow:'6px 6px 0 #FFE500', zIndex:100,
              }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 14px', borderBottom:'2px solid #333' }}>
                  <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, letterSpacing:2, color:'#FFE500' }}>NOTIFICATIONS</span>
                  {unread > 0 && <button onClick={markAll} style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, color:'#FFE500', background:'none', border:'1px solid #FFE500', padding:'2px 8px', cursor:'pointer', letterSpacing:1 }}>MARK ALL READ</button>}
                </div>
                <div style={{ maxHeight:360, overflowY:'auto' }}>
                  {notifs.length === 0
                    ? <div style={{ textAlign:'center', padding:'30px 0', color:'#555', fontFamily:"'IBM Plex Mono',monospace", fontSize:11 }}>NO NOTIFICATIONS</div>
                    : notifs.map(n => (
                      <div key={n.id} style={{
                        display:'flex', alignItems:'flex-start', gap:10, padding:'10px 14px',
                        borderBottom:'1px solid #2a2a2a',
                        background: !n.is_read ? 'rgba(255,229,0,.06)' : 'transparent',
                        transition:'background .1s',
                      }}
                      onMouseEnter={e=>e.currentTarget.style.background='rgba(255,229,0,.1)'}
                      onMouseLeave={e=>e.currentTarget.style.background=!n.is_read?'rgba(255,229,0,.06)':'transparent'}
                      >
                        <button onClick={async()=>{await markRead(n.id);setShowNotifs(false);router.push(n.type==='follow_request'?`/profile/${n.reference_id}`:`/groups/${n.reference_id}`);}}
                          style={{ display:'flex', alignItems:'flex-start', gap:10, flex:1, background:'none', border:'none', cursor:'pointer', textAlign:'left' }}>
                          {n.from_user
                            ? <img src={n.from_user.avatar?`${API}${n.from_user.avatar}`:'/default-avatar.png'} className="avatar" style={{width:32,height:32,marginTop:2}} alt="" />
                            : <div style={{width:32,height:32,background:'#FFE500',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,border:'2px solid #444'}}>
                                <span style={{fontSize:14}}>!</span>
                              </div>
                          }
                          <div style={{flex:1}}>
                            <p style={{color:'#ddd',fontSize:11,fontFamily:"'IBM Plex Mono',monospace",margin:'0 0 3px',lineHeight:1.5}}>{n.content}</p>
                            <p style={{color:'#555',fontSize:10,fontFamily:"'IBM Plex Mono',monospace",margin:0}}>{n.created_at && formatDistanceToNow(new Date(n.created_at),{addSuffix:true})}</p>
                          </div>
                          {!n.is_read && <div style={{width:6,height:6,background:'#FFE500',flexShrink:0,marginTop:4}}/>}
                        </button>
                        {n.type==='follow_request' && (
                          <div style={{display:'flex',flexDirection:'column',gap:4}}>
                            <button onClick={async(e)=>{e.stopPropagation();await handleAcceptFollow(n);}}
                              className="btn btn-primary btn-sm">YES</button>
                            <button onClick={async(e)=>{e.stopPropagation();await handleDeclineFollow(n);}}
                              className="btn btn-secondary btn-sm">NO</button>
                          </div>
                        )}
                      </div>
                    ))
                  }
                </div>
              </div>
            )}
          </div>

          {/* USER MENU */}
          <div ref={menuRef} style={{ position:'relative' }}>
            <button
              onClick={() => { setShowMenu(!showMenu); setShowNotifs(false); }}
              style={{
                display:'flex', alignItems:'center', gap:8,
                background:'transparent', border: showMenu ? '2px solid #FFE500' : '2px solid #444',
                padding:'4px 10px 4px 4px', cursor:'pointer', transition:'all .15s',
              }}
              onMouseEnter={e=>e.currentTarget.style.borderColor='#FFE500'}
              onMouseLeave={e=>{if(!showMenu)e.currentTarget.style.borderColor='#444';}}
            >
              <img src={user.avatar?`${API}${user.avatar}`:'/default-avatar.png'} className="avatar" style={{width:28,height:28}} alt="" />
              <span style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:11,fontWeight:700,color:'#ddd',letterSpacing:1,display:'none'}}
                className="md:inline">{user.first_name.toUpperCase()}</span>
              <span style={{color:'#888',fontSize:10}}>▾</span>
            </button>

            {showMenu && (
              <div className="anim-scale" style={{
                position:'absolute', right:0, top:'calc(100% + 8px)',
                width:200, background:'#1A1A1A',
                border:'3px solid #FFE500', boxShadow:'6px 6px 0 #FFE500', zIndex:100,
              }}>
                <div style={{padding:'10px 14px', borderBottom:'2px solid #333'}}>
                  <p style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:16,letterSpacing:2,color:'#FFE500',margin:'0 0 2px'}}>{user.first_name} {user.last_name}</p>
                  <p style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:10,color:'#666',margin:0}}>{user.email}</p>
                </div>
                {[
                  {href:`/profile/${user.id}`, label:'MY PROFILE'},
                  {href:'/groups', label:'GROUPS'},
                  {href:'/chat', label:'MESSAGES'},
                ].map(l => (
                  <Link key={l.href} href={l.href}
                    style={{display:'block',padding:'9px 14px',fontFamily:"'IBM Plex Mono',monospace",fontSize:11,fontWeight:700,letterSpacing:1,color:'#aaa',textDecoration:'none',borderBottom:'1px solid #222',transition:'all .1s'}}
                    onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,229,0,.1)';e.currentTarget.style.color='#FFE500';}}
                    onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='#aaa';}}
                    onClick={()=>setShowMenu(false)}>
                    {l.label}
                  </Link>
                ))}
                <button onClick={logout} style={{
                  width:'100%',display:'flex',alignItems:'center',gap:8,padding:'9px 14px',
                  fontFamily:"'IBM Plex Mono',monospace",fontSize:11,fontWeight:700,letterSpacing:1,
                  color:'#FF3B3B',background:'none',border:'none',cursor:'pointer',textAlign:'left',
                  transition:'all .1s',
                }}
                onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,59,59,.15)';}}
                onMouseLeave={e=>{e.currentTarget.style.background='transparent';}}>
                  ✕ LOGOUT
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
