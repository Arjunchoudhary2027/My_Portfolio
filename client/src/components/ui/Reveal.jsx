import { motion } from 'framer-motion';

// Subtle scroll reveal. MotionConfig(reducedMotion="user") disables the movement for people who opt out.
export default function Reveal({ children, delay = 0, y = 14, className = '', as = 'div' }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
