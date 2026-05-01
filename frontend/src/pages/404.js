import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{
      minHeight:'100vh', background:'#F5F0E8',
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      fontFamily:"'Space Grotesk',sans-serif", padding:24,
    }}>
      <div style={{ textAlign:'center', maxWidth:480 }}>
        <div style={{
          fontFamily:"'Bebas Neue',sans-serif", fontSize:160,
          letterSpacing:-4, lineHeight:.85, color:'#1A1A1A',
          background:'#FFE500', display:'inline-block', padding:'8px 32px',
          border:'4px solid #1A1A1A', boxShadow:'8px 8px 0 #1A1A1A',
          marginBottom:32,
        }}>404</div>
        <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:36, letterSpacing:3, color:'#1A1A1A', margin:'0 0 12px' }}>PAGE NOT FOUND</h1>
        <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:12, color:'#888', letterSpacing:1, margin:'0 0 28px' }}>
          THE PAGE YOU'RE LOOKING FOR DOESN'T EXIST.
        </p>
        <Link href="/" className="btn btn-primary btn-lg" style={{ textDecoration:'none', display:'inline-flex' }}>
          ← GO HOME
        </Link>
      </div>
    </div>
  );
}
