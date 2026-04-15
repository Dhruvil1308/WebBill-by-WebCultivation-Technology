export default function Loading({ message = 'Loading...' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '200px', gap: '20px' }}>
      <div style={{
        width: '48px',
        height: '48px',
        border: '3px solid rgba(123, 110, 246, 0.15)',
        borderTop: '3px solid #7B6EF6',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', fontWeight: 500 }}>{message}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    </div>
  )
}
