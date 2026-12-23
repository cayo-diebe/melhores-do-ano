import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Category, Nominee, VoteRecord } from '../types';
import { Tape, Stamp } from './CollageElements';
import { Trophy, Award, ArrowRight, Flame } from 'lucide-react';
import { sound } from '../utils/audio';

interface CategoryRevealShowProps {
  category: Category;
  categoryIndex: number;
  totalCategories: number;
  votes: VoteRecord[];
  isHost: boolean;
  isLastCategory: boolean;
  onNextCategory: () => void;
}

interface RankedNominee {
  nominee: Nominee;
  votes: number;
  percentage: number;
  rank: number;
}

const getCandidateImage = (n: Nominee) =>
  n.image || n.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(n.name)}&backgroundColor=E6FF00`;

export const CategoryRevealShow: React.FC<CategoryRevealShowProps> = ({
  category,
  categoryIndex,
  totalCategories,
  votes,
  isHost,
  isLastCategory,
  onNextCategory,
}) => {
  const [step, setStep] = useState<'SUSPENSE' | 'COUNTING' | 'PODIUM'>('SUSPENSE');
  const [countdown, setCountdown] = useState(3);
  const [animatedVotes, setAnimatedVotes] = useState<Record<string, number>>({});

  // Compute final tallies
  const totalVotes = votes.length;
  const tallies: Record<string, number> = {};
  category.nominees.forEach((n) => {
    tallies[n.id] = 0;
  });
  votes.forEach((v) => {
    tallies[v.nomineeId] = (tallies[v.nomineeId] || 0) + 1;
  });

  // Sort nominees by votes descending
  const ranked: RankedNominee[] = [...category.nominees]
    .map((nominee) => {
      const vCount = tallies[nominee.id] || 0;
      const pct = totalVotes > 0 ? Math.round((vCount / totalVotes) * 100) : 0;
      return { nominee, votes: vCount, percentage: pct, rank: 0 };
    })
    .sort((a, b) => b.votes - a.votes)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const firstPlace = ranked[0];
  const secondPlace = ranked[1];
  const thirdPlace = ranked[2];

  // Step 1: Suspense Countdown
  useEffect(() => {
    sound.startDrumroll();
    setStep('SUSPENSE');
    setCountdown(3);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          sound.stopDrumroll();
          setStep('COUNTING');
          return 0;
        }
        sound.playTick(prev === 2);
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      sound.stopDrumroll();
    };
  }, [category.id]);

  // Step 2: Point-by-point counting animation
  const countingRef = useRef(false);
  useEffect(() => {
    if (step !== 'COUNTING' || countingRef.current) return;
    countingRef.current = true;

    const currentCounts: Record<string, number> = {};
    category.nominees.forEach((n) => {
      currentCounts[n.id] = 0;
    });
    setAnimatedVotes(currentCounts);

    const maxTarget = Math.max(...ranked.map((r) => r.votes), 1);
    let currentStep = 0;

    const countInterval = setInterval(() => {
      currentStep += 1;
      let anyIncremented = false;

      const nextCounts: Record<string, number> = { ...currentCounts };
      ranked.forEach((r) => {
        if (currentCounts[r.nominee.id] < r.votes) {
          currentCounts[r.nominee.id] += 1;
          nextCounts[r.nominee.id] = currentCounts[r.nominee.id];
          anyIncremented = true;
        }
      });

      setAnimatedVotes({ ...nextCounts });
      sound.playPointTick(currentStep);

      if (!anyIncremented || currentStep >= maxTarget) {
        clearInterval(countInterval);
        countingRef.current = false;

        setTimeout(() => {
          setStep('PODIUM');
          sound.playFanfare();

          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#E6FF00', '#FF2A85', '#00F0FF', '#22FF88', '#141414'],
          });
        }, 1200);
      }
    }, 380);

    return () => {
      clearInterval(countInterval);
      countingRef.current = false;
    };
  }, [step, category.id]);

  return (
    <div className="w-full max-w-5xl mx-auto px-3 py-4 pb-24">
      {/* High-Impact Reveal Header */}
      <div className="bg-[#FFFDF9] border-3 border-black p-4 md:p-5 shadow-brutal mb-5 text-center">
        <div className="flex items-center justify-center gap-2 mb-2 flex-wrap">
          <span className="bg-[#FF2A85] text-white font-mono font-black text-xs px-2.5 py-1 uppercase shadow-brutal-sm tracking-wide">
            APURAÇÃO OFICIAL
          </span>
          <span className="bg-[#E6FF00] text-black border-2 border-black font-mono text-xs md:text-sm font-black px-3 py-0.5 uppercase shadow-brutal-sm tracking-wider">
            CATEGORIA {categoryIndex + 1}/{totalCategories}
          </span>
          {category.tag && (
            <span className="bg-[#141414] text-white font-mono font-black text-xs px-3 py-1 uppercase shadow-brutal-sm tracking-wider border-2 border-black">
              {category.tag}
            </span>
          )}
        </div>

        <h1 className="font-display font-black text-2xl sm:text-3xl md:text-4xl text-[#141414] leading-snug mb-2 tracking-normal">
          {category.title}
        </h1>

        {category.subtitle && (
          <div className="inline-flex items-center gap-2 bg-[#FAF7EE] border-2 border-black/80 px-3.5 py-1.5 text-neutral-800 shadow-brutal-sm text-xs sm:text-sm font-sans font-semibold leading-relaxed max-w-2xl mx-auto mt-1">
            <span className="text-[#FF2A85] font-black text-base select-none">“</span>
            <span>{category.subtitle}</span>
            <span className="text-[#FF2A85] font-black text-base select-none">”</span>
          </div>
        )}

        {/* Featured Special Category Image (e.g. Tamaê) */}
        {category.image && (
          <div className="mt-3 flex items-center justify-center">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 bg-white border-2 border-black p-1 shadow-brutal-sm transform rotate-[-1deg]">
              <img
                src={category.image}
                alt="Tamaê"
                className="w-full h-full object-cover border border-black"
              />
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-[#E6FF00] text-black text-[9px] font-mono font-black px-1.5 border border-black uppercase shadow-xs">
                TAMAÊ
              </span>
            </div>
          </div>
        )}
      </div>

      {/* STAGE 1: SUSPENSE COUNTDOWN OVERLAY */}
      {step === 'SUSPENSE' && (
        <div className="bg-[#141414] border-3 border-black p-8 md:p-12 text-white text-center shadow-brutal-xl my-6 animate-drumroll">
          <span className="font-mono text-xs text-[#E6FF00] uppercase tracking-widest font-bold block mb-2">
            🥁 APURANDO OS VOTOS DESTE TURNO...
          </span>
          <div className="w-24 h-24 md:w-32 md:h-32 mx-auto rounded-full border-4 border-[#E6FF00] bg-black/60 flex items-center justify-center shadow-[0_0_40px_rgba(230,255,0,0.5)] my-4 animate-pulse">
            <span className="font-display font-black text-5xl md:text-7xl text-[#E6FF00]">
              {countdown}
            </span>
          </div>
          <p className="font-mono text-xs text-neutral-300 uppercase tracking-wider">
            Segurem os corações na cadeira...
          </p>
        </div>
      )}

      {/* STAGE 2: POINT BY POINT DRAMATIC TALLY */}
      {step === 'COUNTING' && (
        <div className="bg-white border-2 border-black p-4 md:p-6 shadow-brutal-xl my-4">
          <div className="flex items-center justify-between mb-4 pb-2 border-b-2 border-dashed border-neutral-300">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#FF2A85] animate-bounce" />
              <h3 className="font-display font-black text-lg md:text-xl text-black">
                CONTAGEM DOS VOTOS PONTO A PONTO
              </h3>
            </div>
            <span className="font-mono text-[10px] bg-[#E6FF00] px-2 py-0.5 font-black border border-black uppercase animate-pulse">
              APURANDO
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ranked.map((r) => {
              const currentCount = animatedVotes[r.nominee.id] || 0;
              const maxPossible = totalVotes > 0 ? totalVotes : 1;
              const currentPct = Math.round((currentCount / maxPossible) * 100);

              return (
                <div key={r.nominee.id} className="bg-[#FAF7EE] border border-black p-2.5 shadow-brutal-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2 truncate">
                      <img
                        src={getCandidateImage(r.nominee)}
                        alt={r.nominee.name}
                        className="w-7 h-7 rounded-full border border-black bg-white object-cover flex-shrink-0"
                      />
                      <div className="truncate">
                        <span className="font-display font-black text-xs text-black block truncate leading-none">
                          {r.nominee.name}
                        </span>
                        {r.nominee.role && (
                          <span className="font-mono text-[9px] text-neutral-500 uppercase truncate">
                            {r.nominee.role}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="font-display font-black text-base text-[#FF2A85] flex-shrink-0 ml-2">
                      {currentCount} <span className="text-[10px] font-mono font-normal text-neutral-600">votos</span>
                    </span>
                  </div>

                  <div className="w-full bg-neutral-200 border border-black h-2 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00F0FF] to-[#FF2A85] transition-all duration-300"
                      style={{ width: `${currentPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STAGE 3: THE OFFICIAL CATEGORY PODIUM */}
      {step === 'PODIUM' && (
        <div className="animate-fade-in my-4">
          <div className="text-center mb-6">
            <Stamp text="PÓDIO OFICIAL CONCRETIZADO 🏆" color="gold" rotate="-1deg" className="text-xs md:text-sm py-1 px-4 shadow-brutal" />
          </div>

          {/* 3-Tier Podium Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-8 max-w-4xl mx-auto">
            {/* 2nd Place */}
            {secondPlace && (
              <div className="order-2 md:order-1 flex flex-col items-center">
                <div className="w-full bg-white border-2 border-black p-3 shadow-brutal mb-1.5 relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Tape color="cyan" rotate="-1deg" className="text-[10px] py-0.5 px-2">
                      🥈 2º LUGAR
                    </Tape>
                  </div>
                  <div className="aspect-square w-20 h-20 mx-auto mb-1.5 border border-black bg-[#FAF7EE] overflow-hidden">
                    <img src={getCandidateImage(secondPlace.nominee)} alt={secondPlace.nominee.name} className="w-full h-full object-cover" />
                  </div>
                  <h4 className="font-display font-black text-sm text-center truncate">
                    {secondPlace.nominee.name}
                  </h4>
                  {secondPlace.nominee.role && (
                    <p className="font-mono text-[10px] text-neutral-500 text-center truncate mb-1">
                      {secondPlace.nominee.role}
                    </p>
                  )}
                  <div className="bg-[#FAF7EE] border border-black p-1 text-center font-mono text-[11px] font-bold">
                    {secondPlace.votes} votos ({secondPlace.percentage}%)
                  </div>
                </div>
                <div className="w-full bg-[#D8D2C4] border-2 border-black h-20 flex items-center justify-center font-display font-black text-2xl text-neutral-700 shadow-brutal">
                  2º
                </div>
              </div>
            )}

            {/* 1st Place */}
            {firstPlace && (
              <div className="order-1 md:order-2 flex flex-col items-center z-10">
                <div className="w-full bg-[#FFFFF2] border-3 border-black p-4 shadow-brutal-xl mb-1.5 relative ring-3 ring-[#E6FF00]">
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <Tape color="yellow" rotate="1deg" className="text-xs py-0.5 px-3">
                      👑 1º LUGAR 👑
                    </Tape>
                  </div>
                  <div className="aspect-square w-24 h-24 mx-auto mb-2 border-2 border-black bg-[#E6FF00] overflow-hidden relative shadow-inner">
                    <img src={getCandidateImage(firstPlace.nominee)} alt={firstPlace.nominee.name} className="w-full h-full object-cover" />
                    <div className="absolute top-1 right-1 bg-black text-[#E6FF00] p-1 border border-black">
                      <Trophy className="w-3.5 h-3.5 fill-current" />
                    </div>
                  </div>
                  <h3 className="font-display font-black text-lg md:text-xl text-center text-black leading-tight truncate">
                    {firstPlace.nominee.name}
                  </h3>
                  {firstPlace.nominee.role && (
                    <p className="font-mono text-xs text-neutral-600 text-center font-bold mb-2 truncate">
                      {firstPlace.nominee.role}
                    </p>
                  )}
                  <div className="bg-[#FAF7EE] border border-black p-1.5 text-center font-display font-black text-sm text-[#FF2A85]">
                    {firstPlace.votes} VOTOS ({firstPlace.percentage}%)
                  </div>
                </div>
                <div className="w-full bg-[#E6FF00] border-2 border-black h-28 flex items-center justify-center font-display font-black text-4xl text-black shadow-brutal">
                  1º
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {thirdPlace && (
              <div className="order-3 flex flex-col items-center">
                <div className="w-full bg-white border-2 border-black p-3 shadow-brutal mb-1.5 relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Tape color="pink" rotate="1deg" className="text-[10px] py-0.5 px-2">
                      🥉 3º LUGAR
                    </Tape>
                  </div>
                  <div className="aspect-square w-16 h-16 mx-auto mb-1.5 border border-black bg-[#FAF7EE] overflow-hidden">
                    <img src={getCandidateImage(thirdPlace.nominee)} alt={thirdPlace.nominee.name} className="w-full h-full object-cover" />
                  </div>
                  <h4 className="font-display font-black text-xs text-center truncate">
                    {thirdPlace.nominee.name}
                  </h4>
                  {thirdPlace.nominee.role && (
                    <p className="font-mono text-[9px] text-neutral-500 text-center truncate mb-1">
                      {thirdPlace.nominee.role}
                    </p>
                  )}
                  <div className="bg-[#FAF7EE] border border-black p-1 text-center font-mono text-[10px] font-bold">
                    {thirdPlace.votes} votos ({thirdPlace.percentage}%)
                  </div>
                </div>
                <div className="w-full bg-[#BFB8A8] border-2 border-black h-14 flex items-center justify-center font-display font-black text-xl text-neutral-700 shadow-brutal">
                  3º
                </div>
              </div>
            )}
          </div>

          {/* Host Next Step Button */}
          {isHost ? (
            <div className="text-center mt-6">
              <button
                onClick={onNextCategory}
                className="w-full sm:w-auto mx-auto py-3 px-6 bg-[#E6FF00] hover:bg-[#D4EE00] text-black font-display font-black text-sm uppercase tracking-wider border-2 border-black shadow-brutal active:translate-x-[1px] active:translate-y-[1px] active:shadow-none flex items-center justify-center gap-2 transition-all"
              >
                {isLastCategory ? (
                  <>
                    <Award className="w-5 h-5 stroke-[2.5]" />
                    VER PÓDIO FINAL DE TODOS OS VENCEDORES
                  </>
                ) : (
                  <>
                    APURAR PRÓXIMA CATEGORIA ({categoryIndex + 2} de {totalCategories})
                    <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="text-center font-mono text-xs bg-white border border-black p-2.5 text-neutral-600 max-w-sm mx-auto">
              ⏳ Aguarde o Apresentador avançar para a próxima apuração...
            </div>
          )}
        </div>
      )}
    </div>
  );
};
