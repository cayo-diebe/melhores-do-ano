import React, { useState } from 'react';
import { Nominee } from '../types';
import { Stamp, Tape } from './CollageElements';
import { Check, Trophy } from 'lucide-react';
import { sound } from '../utils/audio';

interface NomineeCardProps {
  nominee: Nominee;
  isSelected: boolean;
  isWinner?: boolean;
  votesCount?: number;
  totalVotes?: number;
  disabled?: boolean;
  showResults?: boolean;
  isLargeCard?: boolean;
  onSelect?: () => void;
  index: number;
}

export const NomineeCard: React.FC<NomineeCardProps> = ({
  nominee,
  isSelected,
  isWinner = false,
  votesCount = 0,
  totalVotes = 0,
  disabled = false,
  showResults = false,
  isLargeCard = false,
  onSelect,
}) => {
  const [imgError, setImgError] = useState(false);
  const percentage = totalVotes > 0 ? Math.round((votesCount / totalVotes) * 100) : 0;

  // Resolve candidate image or fallback avatar
  const candidateImg = !imgError && nominee.image 
    ? nominee.image 
    : nominee.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(nominee.name)}&backgroundColor=E6FF00`;

  const handleVote = () => {
    if (disabled || showResults || !onSelect) return;
    sound.playVoteCast();
    onSelect();
  };

  const isClickable = !disabled && !showResults && !!onSelect;

  return (
    <div
      onClick={isClickable ? handleVote : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleVote();
        }
      }}
      className={`group relative transition-all duration-200 select-none ${
        isClickable ? 'cursor-pointer hover:-translate-y-1' : ''
      } ${isWinner ? 'scale-[1.03] z-20' : 'z-10'}`}
    >
      {/* Top Winner Tape */}
      {isWinner && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
          <Tape color="yellow" rotate="-1deg">
            ★ 1º LUGAR ★
          </Tape>
        </div>
      )}

      {/* Main Card Frame */}
      <div
        className={`bg-white border-2 border-black ${
          isLargeCard ? 'p-3 md:p-4 shadow-brutal-md' : 'p-2 md:p-2.5 shadow-brutal'
        } flex flex-col justify-between h-full transition-all ${
          isWinner
            ? 'ring-3 ring-[#E6FF00] bg-[#FFFFF2]'
            : isSelected
            ? 'bg-[#F2FFF0] border-[#22FF88] ring-2 ring-[#22FF88]'
            : isClickable
            ? 'group-hover:shadow-brutal-md group-hover:bg-[#FAF8F2]'
            : 'bg-white'
        }`}
      >
        {/* Photo Container */}
        <div className={`relative w-full bg-[#EAE4D7] border border-black overflow-hidden mb-2.5 flex items-center justify-center ${
          isLargeCard ? 'aspect-[4/3] sm:aspect-square' : 'aspect-square'
        }`}>
          <img
            src={candidateImg}
            alt={nominee.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />

          {/* Winner Trophy Badge */}
          {isWinner && (
            <div className="absolute top-1.5 right-1.5 z-20 bg-[#E6FF00] border border-black p-1 shadow-brutal-sm">
              <Trophy className="w-4 h-4 text-black fill-current" />
            </div>
          )}

          {/* Rubber Stamp VOTADO */}
          {isSelected && !showResults && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/15 animate-stamp">
              <Stamp text="VOTADO!" color="red" rotate="-10deg" className="text-xs py-1 px-2.5 shadow-md bg-white/95" />
            </div>
          )}
        </div>

        {/* Candidate Typography */}
        <div className="mb-2.5 text-left">
          <h3
            className={`font-sans font-black text-[#141414] leading-snug tracking-normal ${
              isLargeCard
                ? 'text-sm sm:text-base md:text-lg line-clamp-2 min-h-[1.4em]'
                : 'text-xs sm:text-[13px] md:text-sm truncate'
            }`}
            title={nominee.name}
          >
            {nominee.name}
          </h3>
          {nominee.role && (
            <p
              className={`font-sans text-neutral-600 font-medium leading-snug mt-1 ${
                isLargeCard
                  ? 'text-xs sm:text-sm line-clamp-2'
                  : 'text-[11px] truncate mt-0.5'
              }`}
              title={nominee.role}
            >
              {nominee.role}
            </p>
          )}
        </div>

        {/* Action Button or Vote Results */}
        <div className="mt-auto">
          {showResults ? (
            <div className="space-y-1 pt-1 border-t border-dashed border-neutral-300">
              <div className="flex justify-between items-center text-[10px] font-mono font-bold">
                <span>{votesCount} {votesCount === 1 ? 'voto' : 'votos'}</span>
                <span className="font-sans font-black">{percentage}%</span>
              </div>
              <div className="w-full bg-neutral-200 border border-black h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-700 ${
                    isWinner ? 'bg-[#E6FF00]' : 'bg-[#FF2A85]'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          ) : (
            <div
              className={`w-full font-sans font-black uppercase tracking-wider border-2 border-black transition-all flex items-center justify-center gap-1.5 text-center ${
                isLargeCard ? 'py-2.5 md:py-3 text-xs sm:text-sm shadow-brutal-sm' : 'py-1.5 px-2 text-xs shadow-brutal-sm'
              } ${
                isSelected
                  ? 'bg-[#22FF88] text-black shadow-none'
                  : disabled
                  ? 'bg-neutral-100 text-neutral-400 border-neutral-300'
                  : 'bg-[#E6FF00] group-hover:bg-[#D5EE00] text-black active:translate-x-[1px] active:translate-y-[1px] active:shadow-none'
              }`}
            >
              {isSelected ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  VOTADO
                </>
              ) : (
                'VOTAR'
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
