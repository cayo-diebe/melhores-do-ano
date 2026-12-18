import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Category, Nominee, VoteRecord } from '../types';
import { Tape, Stamp } from './CollageElements';
import { Trophy, ArrowRight, Award } from 'lucide-react';
import { sound } from '../utils/audio';

interface RevealCardProps {
  category: Category;
  winner: Nominee;
  votes: VoteRecord[];
  isHost: boolean;
  isLastCategory: boolean;
  onNextCategory: () => void;
}

export const RevealCard: React.FC<RevealCardProps> = ({
  category,
  winner,
  votes,
  isHost,
  isLastCategory,
  onNextCategory,
}) => {
  useEffect(() => {
    sound.playFanfare();

    // Trigger celebratory confetti fireworks
    const duration = 3.5 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#E6FF00', '#FF2A85', '#00F0FF', '#22FF88', '#141414'],
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#E6FF00', '#FF2A85', '#00F0FF', '#22FF88', '#141414'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  // Calculate stats
  const totalVotes = votes.length;
  const winnerVotes = votes.filter((v) => v.nomineeId === winner.id).length;
  const winnerPercentage = totalVotes > 0 ? Math.round((winnerVotes / totalVotes) * 100) : 100;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* Top Banner */}
      <div className="text-center mb-8 relative">
        <div className="inline-block relative">
          <Tape color="cyan" rotate="-2deg" className="text-sm md:text-base px-6 py-2">
            RESULTADO OFICIAL
          </Tape>
        </div>
        <h2 className="font-display font-black text-3xl md:text-5xl text-[#141414] mt-3 mb-1">
          {category.title}
        </h2>
        <p className="font-mono text-xs md:text-sm text-neutral-600 max-w-md mx-auto">
          A comunidade votou e o título foi consagrado!
        </p>
      </div>

      {/* Main Winner Spotlight Card */}
      <div className="bg-[#FFFDF9] border-4 border-black p-6 md:p-8 shadow-brutal-xl relative transform rotate-[-0.5deg]">
        {/* Floating Stamps / Tapes */}
        <div className="absolute -top-5 right-6 z-20">
          <Stamp text="VENCEDOR 🏆" color="gold" rotate="8deg" className="text-sm md:text-base py-1.5 px-4 shadow-brutal" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Winner Photo Collage Frame */}
          <div className="md:col-span-5 relative">
            <div className="relative border-3 border-black bg-white p-3 shadow-brutal transform rotate-[-2deg]">
              <div className="aspect-square bg-[#E6FF00] border-2 border-black overflow-hidden relative flex items-center justify-center">
                <img
                  src={winner.avatar}
                  alt={winner.name}
                  className="w-full h-full object-cover filter contrast-110"
                />
                <div className="absolute bottom-2 left-2 bg-black text-[#E6FF00] font-mono text-[11px] font-bold px-2 py-0.5 uppercase border border-[#E6FF00]">
                  {winner.badge}
                </div>
              </div>
              <div className="mt-2 text-center font-marker text-xs text-neutral-500">
                #MelhoresDoAno2026
              </div>
            </div>
          </div>

          {/* Winner Details & Speech */}
          <div className="md:col-span-7 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-7 h-7 text-[#FF5400]" />
              <span className="font-mono font-bold text-xs uppercase tracking-widest text-[#FF2A85]">
                PRIMEIRO LUGAR
              </span>
            </div>

            <h1 className="font-display font-black text-3xl md:text-5xl text-[#141414] leading-tight mb-2">
              {winner.name}
            </h1>
            <p className="font-mono text-sm text-neutral-600 font-bold mb-4">
              {winner.role}
            </p>

            {/* Victory Quote */}
            <div className="bg-[#FAF7EE] border-2 border-black p-4 mb-6 relative shadow-brutal-sm">
              <span className="absolute -top-3 left-4 bg-black text-white font-mono text-[10px] font-bold px-2 py-0.5">
                DISCURSO DE CAMPEÃO
              </span>
              <p className="font-serif italic text-sm md:text-base text-neutral-800 leading-relaxed pt-1">
                {winner.quote}
              </p>
            </div>

            {/* Vote Stats Breakdown */}
            <div className="bg-[#EFE9DF] border-2 border-black p-3.5 mb-6 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs text-neutral-600 block">VOTOS RECEBIDOS</span>
                <span className="font-display font-black text-2xl md:text-3xl text-black">
                  {winnerVotes} <span className="text-sm font-mono font-normal">de {totalVotes}</span>
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs text-neutral-600 block">APROVAÇÃO</span>
                <span className="font-display font-black text-2xl md:text-3xl text-[#FF2A85]">
                  {winnerPercentage}%
                </span>
              </div>
            </div>

            {/* Host Controls */}
            {isHost ? (
              <button
                onClick={onNextCategory}
                className="w-full py-4 px-6 bg-[#E6FF00] hover:bg-[#D5EE00] text-black font-display font-black text-lg uppercase tracking-wider border-3 border-black shadow-brutal active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center justify-center gap-3 transition-all"
              >
                {isLastCategory ? (
                  <>
                    <Award className="w-6 h-6 stroke-[2.5]" />
                    VER PÓDIO FINAL DE TODOS OS VENCEDORES
                  </>
                ) : (
                  <>
                    PRÓXIMA CATEGORIA
                    <ArrowRight className="w-6 h-6 stroke-[2.5]" />
                  </>
                )}
              </button>
            ) : (
              <div className="text-center font-mono text-xs bg-neutral-100 border border-neutral-300 p-3 text-neutral-600">
                ⏳ Aguarde o apresentador avançar para a próxima categoria...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
