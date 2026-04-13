'use client'
import { motion } from 'framer-motion'

export default function StatCard({ label, value, sublabel, color, icon: Icon, delay = 0 }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="nb-card" 
      style={{ 
        padding: '24px', 
        background: 'var(--surface)',
        borderTop: `6px solid ${color || 'var(--border)'}`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%'
      }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <span style={{ 
          fontSize: '12px', 
          fontFamily: 'var(--font-mono)', 
          fontWeight: 700, 
          textTransform: 'uppercase', 
          letterSpacing: '0.1em', 
          color: 'var(--text-muted)' 
        }}>{label}</span>
        <div style={{ 
          background: color || 'var(--border)', 
          padding: '6px', 
          color: 'var(--text)',
          border: '2px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {Icon && <Icon size={18} />}
        </div>
      </div>
      
      <div>
        <div style={{ 
          fontSize: '36px', 
          fontFamily: 'var(--font-display)', 
          letterSpacing: '0.04em', 
          lineHeight: 1,
          marginBottom: '8px'
        }}>
          {value}
        </div>
        {sublabel && (
          <div style={{ 
            fontSize: '12px', 
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
            fontWeight: 500
          }}>
            {sublabel}
          </div>
        )}
      </div>
    </motion.div>
  )
}

