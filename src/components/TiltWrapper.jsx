import React, { useState, useRef } from 'react';

const TiltWrapper = ({ children, className = '' }) => {
  const [style, setStyle] = useState({});
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    const y = (e.clientY - top) / height;
    
    // Aggressive but smooth 3D tilt calculations
    const tiltX = (y - 0.5) * -12; // Max 12 deg
    const tiltY = (x - 0.5) * 12;
    
    setStyle({
      transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'transform 0.1s ease',
      zIndex: 10
    });
  };

  const handleMouseLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s ease',
      zIndex: 1
    });
  };

  return (
    <div 
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`tilt-wrapper ${className}`}
      style={{ 
        ...style, 
        transformStyle: 'preserve-3d', 
        willChange: 'transform' 
      }}
    >
      {children}
    </div>
  );
};

export default TiltWrapper;
