import React from 'react';
import { Tape, RansomHeader, Y2KBadge } from './CollageElements';
import { Play, Sparkles, Trophy, Lock } from 'lucide-react';
import { sound } from '../utils/audio';

interface VotingCompleteScreenProps {
  isHost: boolean;
  totalCategories: number;
  onStartRevealShow: () => void;
}

export const VotingCompleteScreen: React.FC<VotingCompleteScreenProps> = ({
  isHost,
  totalCategories,
  onStartRevealShow,
}) => {
  const handleStart = () => {
    sound.playClick();
    onStartRevealShow();
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-12 text-center animate-fade-in">
      <div className="bg-white border-4 border-black p-8 md:p-12 shadow-brutal-xl relative transform rotate-[-0.5deg]">
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
          <Tape color="pink" rotate="-2deg" className="text-sm px-6 py-1.5 shadow-md">
            ★ URNA ELETRÔNICA Y2K TRANCADA ★
          </Tape>
        </div>

        <div className="my-4">
          <Y2KBadge text="TODOS OS VOTOS COMPUTADOS" emoji="🔒" className="mb-4" />
          <RansomHeader text="VOTAÇÃO ENCERRADA" className="mb-4" />
          <p className="font-mono text-sm md:text-base text-neutral-700 max-w-xl mx-auto leading-relaxed">
            Todas as <strong className="text-black bg-[#E6FF00] px-1.5">{totalCategories} categorias</strong> foram votadas com sucesso! As apurações serão reveladas uma a uma com suspense ponto a ponto e pódio completo.
          </p>
        </div>

        {/* Vintage Y2K Envelope graphic */}
        <div className="my-8 flex justify-center">
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-black bg-[#EFE9DF] flex items-center justify-center shadow-brutal relative animate-pulse">
            <Trophy className="w-16 h-16 md:w-20 md:h-20 text-[#FF5400] stroke-[1.5]" />
            <div className="absolute -bottom-2 bg-[#141414] text-[#22FF88] font-mono text-[11px] font-bold px-3 py-1 border border-black uppercase">
              TOP SECRET
            </div>
          </div>
        </div>

        {/* Host Start button or Voter waiting */}
        {isHost ? (
          <div className="space-y-2">
            <button
              onClick={handleStart}
              className="w-full py-4 px-6 bg-[#E6FF00] hover:bg-[#D4EE00] text-black font-display font-black text-xl uppercase tracking-wider border-3 border-black shadow-brutal active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center justify-center gap-3 transition-all"
            >
              <Play className="w-6 h-6 fill-current" />
              INICIAR SHOW DE APURAÇÃO (CATEGORIA 1)
            </button>
            <p className="font-mono text-xs text-neutral-500">
              Você controla a passagem de cada categoria e o suspense de cada ponto!
            </p>
          </div>
        ) : (
          <div className="bg-[#FAF7EE] border-2 border-black p-4 inline-flex items-center gap-2 font-mono text-xs font-bold text-neutral-700">
            <Sparkles className="w-4 h-4 text-[#FF2A85] animate-spin" />
            O Apresentador está prestes a abrir a apuração ao vivo no telão...
          </div>
        )}
      </div>
    </div>
  );
};
