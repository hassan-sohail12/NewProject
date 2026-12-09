import React from 'react';

interface JinnahLogoProps {
  className?: string;
  size?: number | string;
  showText?: boolean;
}

export const JinnahLogo: React.FC<JinnahLogoProps> = ({ 
  className = "w-14 h-14 sm:w-16 sm:h-16", 
  size,
  showText = false 
}) => {
  const inlineStyle = size ? { width: size, height: size } : undefined;

  return (
    <div className="inline-flex items-center gap-3 shrink-0">
      <div 
        className={`relative shrink-0 ${className}`}
        style={inlineStyle}
      >
        <img 
          src="/assets/aistudio/jinah-logo_ea4808df.jpeg" 
          alt="Jinnah Institute of Nursing & Allied Health Sciences DG Khan Official Logo" 
          className="w-full h-full object-contain select-none mix-blend-multiply"
          draggable={false}
          loading="eager"
        />
      </div>
      {showText && (
        <div className="leading-tight">
          <h2 className="font-extrabold text-slate-900 text-sm tracking-tight uppercase">
            Jinnah Institute
          </h2>
          <p className="text-[11px] font-bold text-amber-700">
            Nursing &amp; Allied Health Sciences &bull; D.G. Khan
          </p>
        </div>
      )}
    </div>
  );
};

export default JinnahLogo;
