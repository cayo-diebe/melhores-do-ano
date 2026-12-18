import React from 'react';

// Washi Tape Strip with serrated edges
export const Tape: React.FC<{
  color?: 'yellow' | 'pink' | 'cyan' | 'dark' | 'chrome' | 'green';
  className?: string;
  rotate?: string;
  children?: React.ReactNode;
}> = ({ color = 'yellow', className = '', rotate = '-2deg', children }) => {
  const colorStyles = {
    yellow: 'bg-[#FFEA79]/90 text-black border-y border-[#E5CE4C]/60',
    pink: 'bg-[#FF2A85]/85 text-white border-y border-[#D11E6A]/60',
    cyan: 'bg-[#00F0FF]/85 text-black border-y border-[#00C4D1]/60',
    green: 'bg-[#22FF88]/85 text-black border-y border-[#18D16B]/60',
    dark: 'bg-[#141414]/90 text-white border-y border-black',
    chrome: 'bg-gradient-to-r from-neutral-200 via-white to-neutral-300 text-black border-y border-neutral-400',
  };

  return (
    <div
      style={{ transform: `rotate(${rotate})` }}
      className={`inline-flex items-center justify-center px-4 py-1 text-xs font-mono font-bold tracking-wider uppercase shadow-sm select-none washi-tape ${colorStyles[color]} ${className}`}
    >
      {children}
    </div>
  );
};

// Rubber Stamp badge
export const Stamp: React.FC<{
  text: string;
  color?: 'red' | 'gold' | 'green' | 'black' | 'blue';
  className?: string;
  rotate?: string;
}> = ({ text, color = 'red', className = '', rotate = '-8deg' }) => {
  const colors = {
    red: 'border-[#FF2A85] text-[#FF2A85] bg-[#FF2A85]/10',
    gold: 'border-[#E6FF00] text-[#141414] bg-[#E6FF00]',
    green: 'border-[#22FF88] text-[#141414] bg-[#22FF88]',
    black: 'border-[#141414] text-[#141414] bg-white/80',
    blue: 'border-[#00F0FF] text-[#141414] bg-[#00F0FF]',
  };

  return (
    <div
      style={{ transform: `rotate(${rotate})` }}
      className={`inline-block border-2 border-dashed px-3 py-1 font-mono font-black uppercase tracking-widest text-xs rounded-sm shadow-sm ${colors[color]} ${className}`}
    >
      {text}
    </div>
  );
};

// Ransom Note Cutout Header (like magazine newspaper cutouts in reference image)
export const RansomHeader: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const words = text.split(' ');
  const styles = [
    'bg-[#141414] text-[#E6FF00] font-display rotate-[-2deg]',
    'bg-[#FF2A85] text-white font-serif italic rotate-[1.8deg]',
    'bg-[#00F0FF] text-black font-mono font-bold rotate-[-1deg]',
    'bg-[#22FF88] text-black font-display font-black rotate-[2.5deg]',
    'bg-white text-black font-serif underline rotate-[-1.5deg]',
    'bg-[#E6FF00] text-black font-display rotate-[1deg]',
  ];

  return (
    <div className={`flex flex-wrap items-center gap-2 justify-center ${className}`}>
      {words.map((word, idx) => (
        <span
          key={idx}
          className={`inline-block px-3 py-1 text-2xl md:text-4xl tracking-tight shadow-brutal border-2 border-black ${
            styles[idx % styles.length]
          }`}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

// Vintage Postage Stamp with perforated edges
export const PostageStamp: React.FC<{
  year?: string;
  value?: string;
  country?: string;
  color?: string;
  className?: string;
}> = ({ year = '2000', value = 'R$ 1,00', country = 'BRASIL', color = 'bg-[#FAF5EC]', className = '' }) => {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center p-2 border-2 border-dashed border-[#8B5A2B] ${color} shadow-brutal-sm text-[10px] font-mono font-bold text-[#3E2723] select-none ${className}`}
      style={{
        boxShadow: 'inset 0 0 4px rgba(0,0,0,0.1), 3px 3px 0px #141414',
      }}
    >
      <div className="flex justify-between w-full text-[8px] uppercase tracking-wider mb-0.5">
        <span>{country}</span>
        <span>{year}</span>
      </div>
      <div className="w-8 h-8 rounded-full border border-dashed border-[#8B5A2B] flex items-center justify-center my-0.5 bg-white/60">
        ★
      </div>
      <div className="text-[9px] uppercase font-black">{value}</div>
    </div>
  );
};

// Surrealist Cutout Sticker (Dadaist flower/butterfly collage over portrait)
export const SurrealCutoutBadge: React.FC<{
  label: string;
  className?: string;
}> = ({ label, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border-2 border-black shadow-brutal text-[11px] font-mono font-bold uppercase tracking-wider ${className}`}>
      <span className="text-sm">🌸</span>
      <span>{label}</span>
    </div>
  );
};

// Y2K Retro Floating Badge
export const Y2KBadge: React.FC<{
  text: string;
  emoji?: string;
  className?: string;
}> = ({ text, emoji = '💿', className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-[#E6FF00] via-[#00F0FF] to-[#FF2A85] text-black border-2 border-black shadow-brutal font-display font-black text-xs uppercase tracking-wider ${className}`}>
      <span>{emoji}</span>
      <span>{text}</span>
    </div>
  );
};
