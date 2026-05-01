import { useEffect } from 'react';
import Navbar from './Navbar';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';

export default function Layout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const isPublic = ['/login', '/register'].includes(router.pathname);

  useEffect(() => {
    if (!loading && !user && !isPublic) router.push('/login');
    if (!loading && user && isPublic) router.push('/');
  }, [user, loading, isPublic]);

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#F5F0E8' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{
          width:48, height:48, border:'4px solid #1A1A1A', borderTopColor:'#FFE500',
          borderRadius:'50%', animation:'spin .7s linear infinite', margin:'0 auto 16px',
        }}/>
        <p style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, letterSpacing:4, color:'#1A1A1A' }}>LOADING</p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (isPublic) return <>{children}</>;
  if (!user) return null;

  return (
    <div style={{ minHeight:'100vh', background:'#F5F0E8' }}>
      <Navbar />
      <main style={{ maxWidth:1100, margin:'0 auto', padding:'28px 16px' }}>{children}</main>
    </div>
  );
}
