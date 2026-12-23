import React, { useEffect } from 'react';
import { sound } from '../utils/audio';
import { Tape } from './CollageElements';

interface SuspenseOverlayProps {
  countdown: number;
  categoryTitle: string;
}

export const SuspenseOverlay: React.FC<SuspenseOverlayProps> = ({
  countdown,
  categoryTitle,
}) => {
  useEffect(() => {
    sound.startDrumroll();
    return () => {
      sound.stopDrumroll();
    };
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      sound.playTick(countdown === 1);
    }
  }, [countdown]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/85 backdrop-blur-md text-white select-none animate-drumroll">
      {/* Tape Header */}
      <div className="mb-8 animate-pulse">
        <Tape color="pink" rotate="-3deg" className="text-base md:text-xl px-6 py-2 shadow-xl">
          ⚡ ATENÇÃO! VOTAÇÃO ENCERRADA ⚡
        </Tape>
      </div>

      {/* Category Name */}
      <div className="text-center max-w-2xl mb-6">
        <p className="font-mono text-xs md:text-sm text-[#E6FF00] uppercase tracking-widest mb-2 font-bold">
          [ CATEGORIA ATUAL ]
        </p>
        <h2 className="font-display font-black text-3xl md:text-5xl text-white tracking-tight drop-shadow-[4px_4px_0px_#FF2A85]">
          {categoryTitle}
        </h2>
      </div>

      {/* Giant Countdown or Suspense reveal text */}
      <div className="relative my-6 flex items-center justify-center">
        {countdown > 0 ? (
          <div className="w-36 h-36 md:w-48 md:h-48 rounded-full border-4 border-[#E6FF00] bg-black/60 shadow-[0_0_50px_rgba(230,255,0,0.6)] flex items-center justify-center transform animate-pulse">
            <span className="font-display font-black text-7xl md:text-9xl text-[#E6FF00] tracking-normal leading-none">
              {countdown}
            </span>
          </div>
        ) : (
          <div className="bg-[#E6FF00] text-black border-4 border-white px-8 py-4 font-display font-black text-3xl md:text-5xl uppercase shadow-[8px_8px_0px_#FF2A85] rotate-[-2deg] animate-bounce">
            E O VENCEDOR É...
          </div>
        )}
      </div>

      {/* Subtext */}
      <div className="mt-6 flex flex-col items-center gap-2">
        <div className="font-mono text-xs md:text-sm bg-white/10 px-4 py-1.5 border border-white/20 uppercase tracking-wider text-neutral-300">
          🥁 Rufe os tambores...
        </div>
      </div>
    </div>
  );
};
