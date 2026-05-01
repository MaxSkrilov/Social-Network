import { useState, useRef } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import { useAuth, API } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PRIVACY = { public: 'PUBLIC', almost_private: 'FOLLOWERS', private: 'PRIVATE' };

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth();
  const toast = useToast();
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments]         = useState([]);
  const [commentText, setCommentText]   = useState('');
  const [commentImg, setCommentImg]     = useState(null);
  const [loading, setLoading]           = useState(false);
  const [submitting, setSubmitting]     = useState(false);
  const [count, setCount]               = useState(post.comment_count ?? 0);
  const [likes, setLikes]               = useState(post.likes_count ?? 0);
  const [dislikes, setDislikes]         = useState(post.dislikes_count ?? 0);
  const [reaction, setReaction]         = useState(post.user_reaction || '');
  const fileRef = useRef();
  const author  = post.author || {};

  const toggleComments = async () => {
    if (showComments) { setShowComments(false); return; }
    setLoading(true);
    try { const r = await axios.get(`${API}/api/posts/${post.id}/comments`, { withCredentials: true }); setComments(r.data || []); } catch {}
    setLoading(false); setShowComments(true);
  };

  const submitComment = async e => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const fd = new FormData(); fd.append('content', commentText);
      if (commentImg) fd.append('image', commentImg);
      const r = await axios.post(`${API}/api/posts/${post.id}/comments`, fd, { withCredentials: true });
      setComments(p=>[...p,r.data]); setCount(c=>c+1); setCommentText(''); setCommentImg(null);
    } catch { toast.error('Failed to comment'); }
    setSubmitting(false);
  };

  const del = async () => {
    if (!confirm('Delete this post?')) return;
    try { await axios.delete(`${API}/api/posts/${post.id}`, { withCredentials: true }); onDelete?.(post.id); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  const reactPost = async type => {
    try {
      const r = await axios.post(`${API}/api/posts/${post.id}/react`, { reaction: type }, { withCredentials: true });
      setLikes(r.data.likes_count); setDislikes(r.data.dislikes_count); setReaction(r.data.user_reaction);
    } catch { toast.error('Failed'); }
  };

  const deleteComment = async cid => {
    try {
      await axios.delete(`${API}/api/posts/${post.id}/comments/${cid}`, { withCredentials: true });
      setComments(p=>p.filter(c=>c.id!==cid)); setCount(c=>Math.max(0,c-1)); toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="anim-fade" style={{
      background:'#fff', border:'3px solid #1A1A1A',
      boxShadow:'4px 4px 0 #1A1A1A', marginBottom:16,
      transition:'transform .15s, box-shadow .15s',
    }}
    onMouseEnter={e=>{e.currentTarget.style.transform='translate(-2px,-2px)';e.currentTarget.style.boxShadow='6px 6px 0 #1A1A1A';}}
    onMouseLeave={e=>{e.currentTarget.style.transform='translate(0,0)';e.currentTarget.style.boxShadow='4px 4px 0 #1A1A1A';}}
    >
      {/* POST HEADER */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', padding:'14px 16px', borderBottom:'2px solid #eee' }}>
        <Link href={`/profile/${post.user_id}`} style={{ display:'flex', alignItems:'center', gap:12, textDecoration:'none' }}>
          <img src={author.avatar?`${API}${author.avatar}`:'/default-avatar.png'} className="avatar" style={{width:40,height:40}} alt="" />
          <div>
            <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:14, color:'#1A1A1A', margin:'0 0 2px' }}>{author.first_name} {author.last_name}</p>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, color:'#888' }}>
                {post.created_at && formatDistanceToNow(new Date(post.created_at), {addSuffix:true})}
              </span>
              <span style={{
                fontFamily:"'IBM Plex Mono',monospace", fontSize:9, letterSpacing:1, fontWeight:700,
                background:'#F5F0E8', border:'1px solid #1A1A1A', padding:'1px 6px',
                color:'#1A1A1A',
              }}>{PRIVACY[post.privacy]||'PUBLIC'}</span>
            </div>
          </div>
        </Link>
        {user?.id === post.user_id && (
          <button onClick={del} style={{
            background:'none', border:'2px solid #FF3B3B', padding:'4px 10px',
            fontFamily:"'IBM Plex Mono',monospace", fontSize:10, fontWeight:700,
            letterSpacing:1, color:'#FF3B3B', cursor:'pointer', transition:'all .15s',
          }}
          onMouseEnter={e=>{e.currentTarget.style.background='#FF3B3B';e.currentTarget.style.color='#fff';}}
          onMouseLeave={e=>{e.currentTarget.style.background='none';e.currentTarget.style.color='#FF3B3B';}}>
            ✕ DELETE
          </button>
        )}
      </div>

      {/* POST BODY */}
      <div style={{ padding:'14px 16px' }}>
        <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:14, color:'#1A1A1A', lineHeight:1.65, margin:0, whiteSpace:'pre-wrap' }}>{post.content}</p>
        {post.image && (
          <div style={{ marginTop:14, border:'2px solid #1A1A1A' }}>
            <img src={`${API}${post.image}`} style={{width:'100%',maxHeight:380,objectFit:'cover',display:'block'}} alt=""/>
          </div>
        )}
      </div>

      {/* ACTIONS */}
      <div style={{ display:'flex', alignItems:'center', gap:0, borderTop:'2px solid #eee' }}>
        {/* LIKE */}
        <button onClick={()=>reactPost('like')} style={{
          flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6,
          padding:'10px', border:'none', borderRight:'2px solid #eee',
          fontFamily:"'IBM Plex Mono',monospace", fontSize:11, fontWeight:700, letterSpacing:1,
          cursor:'pointer', transition:'all .15s',
          background: reaction==='like' ? '#FFE500' : '#fff',
          color: reaction==='like' ? '#1A1A1A' : '#888',
        }}
        onMouseEnter={e=>{if(reaction!=='like'){e.currentTarget.style.background='#fffde0';e.currentTarget.style.color='#1A1A1A';}}}
        onMouseLeave={e=>{if(reaction!=='like'){e.currentTarget.style.background='#fff';e.currentTarget.style.color='#888';}}}>
          ↑ {likes}
        </button>
        {/* DISLIKE */}
        <button onClick={()=>reactPost('dislike')} style={{
          flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6,
          padding:'10px', border:'none', borderRight:'2px solid #eee',
          fontFamily:"'IBM Plex Mono',monospace", fontSize:11, fontWeight:700, letterSpacing:1,
          cursor:'pointer', transition:'all .15s',
          background: reaction==='dislike' ? '#FF3B3B' : '#fff',
          color: reaction==='dislike' ? '#fff' : '#888',
        }}
        onMouseEnter={e=>{if(reaction!=='dislike'){e.currentTarget.style.background='#fff0f0';e.currentTarget.style.color='#FF3B3B';}}}
        onMouseLeave={e=>{if(reaction!=='dislike'){e.currentTarget.style.background='#fff';e.currentTarget.style.color='#888';}}}>
          ↓ {dislikes}
        </button>
        {/* COMMENTS */}
        <button onClick={toggleComments} style={{
          flex:2, display:'flex', alignItems:'center', justifyContent:'center', gap:8,
          padding:'10px', border:'none',
          fontFamily:"'IBM Plex Mono',monospace", fontSize:11, fontWeight:700, letterSpacing:1,
          cursor:'pointer', transition:'all .15s',
          background: showComments ? '#1A1A1A' : '#fff',
          color: showComments ? '#FFE500' : '#888',
        }}
        onMouseEnter={e=>{if(!showComments){e.currentTarget.style.background='#F5F0E8';e.currentTarget.style.color='#1A1A1A';}}}
        onMouseLeave={e=>{if(!showComments){e.currentTarget.style.background='#fff';e.currentTarget.style.color='#888';}}}>
          ◇ {loading ? '...' : `${count} COMMENTS`}
        </button>
      </div>

      {/* COMMENTS SECTION */}
      {showComments && (
        <div className="anim-fade" style={{ borderTop:'2px solid #1A1A1A', background:'#F5F0E8', padding:'14px 16px' }}>
          {comments.length === 0 && (
            <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11, color:'#888', textAlign:'center', padding:'12px 0', letterSpacing:1 }}>
              NO COMMENTS YET — BE THE FIRST
            </p>
          )}
          <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:14 }}>
            {comments.map(c => <CommentItem key={c.id} c={c} onDelete={deleteComment} />)}
          </div>
          {/* COMMENT FORM */}
          <form onSubmit={submitComment} style={{ display:'flex', gap:10, alignItems:'center' }}>
            <img src={user.avatar?`${API}${user.avatar}`:'/default-avatar.png'} className="avatar" style={{width:32,height:32,flexShrink:0}} alt=""/>
            <input value={commentText} onChange={e=>setCommentText(e.target.value)}
              placeholder="WRITE A COMMENT..."
              style={{
                flex:1, border:'2px solid #1A1A1A', padding:'8px 12px',
                fontFamily:"'IBM Plex Mono',monospace", fontSize:11, letterSpacing:.5,
                background:'#fff', outline:'none',
              }}
              onFocus={e=>e.target.style.background='#FFFDE0'}
              onBlur={e=>e.target.style.background='#fff'}
            />
            <button type="button" onClick={()=>fileRef.current.click()} style={{ background:'none', border:'2px solid #1A1A1A', padding:'7px 10px', cursor:'pointer', fontSize:14 }}>+</button>
            <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.gif" hidden onChange={e=>{const f=e.target.files[0];if(f)setCommentImg(f);}}/>
            <button type="submit" disabled={submitting||!commentText.trim()} className="btn btn-primary btn-sm">POST</button>
          </form>
        </div>
      )}
    </div>
  );
}

function CommentItem({ c, onDelete }) {
  const { user } = useAuth();
  const a = c.author || {};
  return (
    <div className="anim-slide" style={{ display:'flex', gap:10 }}>
      <Link href={`/profile/${c.user_id}`}>
        <img src={a.avatar?`${API}${a.avatar}`:'/default-avatar.png'} className="avatar" style={{width:28,height:28}} alt=""/>
      </Link>
      <div style={{ flex:1 }}>
        <div style={{ background:'#fff', border:'2px solid #1A1A1A', padding:'8px 12px', display:'inline-block', maxWidth:'85%' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, marginBottom:4 }}>
            <Link href={`/profile/${c.user_id}`} style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, fontWeight:700, letterSpacing:1, color:'#1A1A1A', textDecoration:'none' }}>
              {a.first_name} {a.last_name}
            </Link>
            {c.user_id===user?.id && (
              <button onClick={()=>onDelete?.(c.id)} style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:9, color:'#FF3B3B', background:'none', border:'none', cursor:'pointer', letterSpacing:1, fontWeight:700 }}>✕</button>
            )}
          </div>
          <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:13, color:'#1A1A1A', margin:0, lineHeight:1.5 }}>{c.content}</p>
        </div>
        {c.image && <img src={`${API}${c.image}`} style={{maxHeight:100,border:'2px solid #1A1A1A',marginTop:4,display:'block'}} alt=""/>}
        <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:10, color:'#888', margin:'4px 0 0' }}>
          {c.created_at && formatDistanceToNow(new Date(c.created_at),{addSuffix:true})}
        </p>
      </div>
    </div>
  );
}
