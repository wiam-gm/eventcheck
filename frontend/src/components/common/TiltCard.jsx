import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';

/**
 * Interactive 3D perspective tilt wrapper with reactive holographic foil glare.
 */
export function TiltCard({ children, className = '', maxTilt = 7 }) {
  const ref = useRef(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(0, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 24 });
  const sheenX = useSpring(mouseX, { stiffness: 260, damping: 26 });
  const sheenY = useSpring(mouseY, { stiffness: 260, damping: 26 });

  const pctX = useTransform(sheenX, (v) => `${v * 100}%`);
  const pctY = useTransform(sheenY, (v) => `${v * 100}%`);
  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${pctX} ${pctY}, rgba(255,255,255,0.3), rgba(255,77,109,0.09) 42%, transparent 72%)`;

  function handleMove(e) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
    rotateY.set((x - 0.5) * maxTilt * 2);
    rotateX.set(-(y - 0.5) * maxTilt * 2);
  }

  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
    mouseX.set(0.5);
    mouseY.set(0.5);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transformPerspective: 1000,
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      className={`relative ${className}`}
    >
      {children}
      <motion.div
        aria-hidden="true"
        style={{ background: glareBg }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
    </motion.div>
  );
}
