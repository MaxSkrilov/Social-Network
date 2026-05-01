import { useToast } from '../context/ToastContext';

export default function Toast() {
  const { toasts, removeToast } = useToast();
  if (!toasts?.length) return null;

  return (
    <div style={{ position:'fixed', bottom:24, right:24, zIndex:9999, display:'flex', flexDirection:'column', gap:8 }}>
      {toasts.map(t => (
        <div key={t.id} className="anim-scale" style={{
          background: t.type==='error' ? '#FF3B3B' : '#FFE500',
          border: '3px solid #1A1A1A',
          boxShadow: '4px 4px 0 #1A1A1A',
          padding: '10px 16px',
          display: 'flex', alignItems: 'center', gap: 12,
          minWidth: 220,
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11, fontWeight: 700, letterSpacing: 1,
          color: t.type==='error' ? '#fff' : '#1A1A1A',
        }}>
          <span style={{ flex:1 }}>{(t.message||'').toUpperCase()}</span>
          <button onClick={()=>removeToast?.(t.id)} style={{
            background:'none', border:'none', cursor:'pointer',
            color: t.type==='error' ? '#fff' : '#1A1A1A',
            fontSize:14, fontWeight:900, lineHeight:1,
          }}>✕</button>
        </div>
      ))}
    </div>
  );
}
