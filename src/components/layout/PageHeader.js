'use client'
import { motion } from 'framer-motion'

export default function PageHeader({ title, subtitle, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '24px 40px',
        borderBottom: '1.5px solid #E5E5E5',
        background: '#FFFFFF',
        position: 'sticky',
        top: 0,
        zIndex: 40
      }}>
      <div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '32px',
            letterSpacing: '-0.01em',
            lineHeight: 1.2,
            fontWeight: 800,
            color: '#0A0A0A',
            margin: 0,
            marginBottom: subtitle ? '8px' : 0
          }}>
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            style={{
              fontSize: '14px',
              color: '#6B6B6B',
              marginTop: '0px',
              marginBottom: 0,
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              letterSpacing: '0.01em'
            }}>
            {subtitle}
          </motion.p>
        )}
      </div>
      {action && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}>
          {action}
        </motion.div>
      )}
    </motion.div>
  )
}

