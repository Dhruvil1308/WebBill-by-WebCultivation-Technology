'use client'
import { motion } from 'framer-motion'

export default function StatCard({ label, value, sublabel, color, icon: Icon, delay = 0 }) {
  // Determine if background is light or dark
  const lightBgs = ['#FFFFFF', '#FFFBEB', '#F0FFF4', '#EFF6FF', '#FFF1F2', '#FAFAFA', '#F5F5F5']
  const isLightBg = !color || lightBgs.includes(color)
  const isColoredBg = color && !lightBgs.includes(color) && color !== 'var(--surface)' && color !== 'var(--bg)'

  // Text colors based on background type
  const labelColor = isColoredBg ? 'rgba(255, 255, 255, 0.85)' : '#0A0A0A'
  const valueColor = isColoredBg ? '#FFFFFF' : '#0A0A0A'
  const sublabelColor = isColoredBg ? 'rgba(255, 255, 255, 0.75)' : '#6B6B6B'
  const iconColor = isColoredBg ? '#FFFFFF' : '#0A0A0A'
  const iconBgColor = isColoredBg ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.05)'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="nb-card"
      style={{
        padding: '28px',
        background: color || '#FFFFFF',
        border: isLightBg ? '1.5px solid #E5E5E5' : 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        borderRadius: '14px',
        boxShadow: isColoredBg ? '0 4px 12px rgba(0, 0, 0, 0.08)' : 'none',
      }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
        <span style={{
          fontSize: '12px',
          fontFamily: 'var(--font-body)',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: labelColor,
          flex: 1,
          paddingRight: '12px'
        }}>
          {label}
        </span>
        <div style={{
          background: iconBgColor,
          padding: '8px',
          color: iconColor,
          border: 'none',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}>
          {Icon && <Icon size={20} strokeWidth={2} />}
        </div>
      </div>

      <div>
        <div style={{
          fontSize: '40px',
          fontFamily: 'var(--font-display)',
          letterSpacing: '-0.01em',
          lineHeight: 1.1,
          fontWeight: 800,
          marginBottom: '10px',
          color: valueColor,
        }}>
          {value}
        </div>
        {sublabel && (
          <div style={{
            fontSize: '13px',
            color: sublabelColor,
            fontFamily: 'var(--font-body)',
            fontWeight: 500,
            lineHeight: 1.4
          }}>
            {sublabel}
          </div>
        )}
      </div>
    </motion.div>
  )
}

