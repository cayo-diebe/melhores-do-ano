import React, { useEffect, useState } from 'react';
import { Category, VoteRecord, Nominee } from '../types';
import { NomineeCard } from './NomineeCard';
import { Tape } from './CollageElements';
import { FastForward, CheckCircle2, Users, Clock, Check, X } from 'lucide-react';
import { sound } from '../utils/audio';

interface VotingCeremonyProps {
  category: Category;
  categoryIndex: number;
  totalCategories: number;
  votes: VoteRecord[];
  participantsCount: number;
  currentUserId: string;
  isHost: boolean;
  onVote: (nomineeId: string) => void;
  onAdvanceTurn: () => void;
}

export const VotingCeremony: React.FC<VotingCeremonyProps> = ({
  category,
  categoryIndex,
  totalCategories,
  votes,
  participantsCount,
  currentUserId,
  isHost,
  onVote,
  onAdvanceTurn,
}) => {
  const [candidateToConfirm, setCandidateToConfirm] = useState<Nominee | null>(null);

  const userVote = votes.find((v) => v.voterId === currentUserId);
  const totalVotesCast = votes.length;
  const effectiveVoters = Math.max(participantsCount, 1);
  const allHaveVoted = totalVotesCast >= effectiveVoters;

  // Auto-advance when all connected participants have voted
  useEffect(() => {
    if (allHaveVoted && isHost) {
      const timer = setTimeout(() => {
        onAdvanceTurn();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [allHaveVoted, isHost, onAdvanceTurn]);

  const handleManualAdvance = () => {
    sound.playClick();
    onAdvanceTurn();
  };

  const handleSelectCandidate = (nominee: Nominee) => {
    if (userVote) return;
    sound.playClick();
    setCandidateToConfirm(nominee);
  };

  const handleConfirmVote = () => {
    if (!candidateToConfirm) return;
    sound.playVoteCast();
    onVote(candidateToConfirm.id);
    setCandidateToConfirm(null);
  };

  const handleCancelVote = () => {
    sound.playClick();
    setCandidateToConfirm(null);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 py-4 pb-24 relative">
      {/* Refined Compact Category Header */}
      <div className="bg-[#FFFDF9] border-2 border-black p-3 md:p-4 shadow-brutal mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Title & Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-[#E6FF00] text-black font-mono font-black text-xs px-2.5 py-1 border border-black uppercase shadow-brutal-sm">
              CATEGORIA {categoryIndex + 1}/{totalCategories}
            </span>
            {category.tag && (
              <span className="bg-[#141414] text-white font-mono font-bold text-[11px] px-2 py-1 uppercase shadow-brutal-sm">
                {category.tag}
              </span>
            )}
            <h1 className="font-display font-black text-xl md:text-2xl text-[#141414] leading-tight ml-1">
              {category.title}
            </h1>
          </div>

          {/* Turn Status Badges */}
          <div className="flex items-center gap-2 text-xs font-mono font-bold">
            <div className="bg-[#EFE9DF] border border-black px-2.5 py-1 flex items-center gap-1.5 shadow-brutal-sm">
              <Users className="w-3.5 h-3.5" />
              <span>
                {totalVotesCast}/{effectiveVoters} votos
              </span>
            </div>

            {userVote ? (
              <span className="bg-[#22FF88] border border-black px-2.5 py-1 text-black flex items-center gap-1 shadow-brutal-sm font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Voto computado
              </span>
            ) : (
              <span className="bg-[#FF2A85] text-white border border-black px-2.5 py-1 animate-pulse flex items-center gap-1 shadow-brutal-sm font-bold">
                <Clock className="w-3.5 h-3.5" />
                Aguardando seu voto
              </span>
            )}
          </div>
        </div>

        {/* Subtitle */}
        {category.subtitle && (
          <p className="font-serif italic text-xs md:text-sm text-neutral-600 mt-1.5 pl-0.5">
            "{category.subtitle}"
          </p>
        )}
      </div>

      {/* Nominees Grid (Entire card is clickable as the CTA) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 md:gap-3.5 mb-6">
        {category.nominees.map((nominee, idx) => (
          <NomineeCard
            key={nominee.id}
            nominee={nominee}
            index={idx}
            isSelected={userVote?.nomineeId === nominee.id}
            disabled={!!userVote}
            onSelect={() => handleSelectCandidate(nominee)}
          />
        ))}
      </div>

      {/* Vote Confirmation Modal ("Deseja realmente votar?") */}
      {candidateToConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-white border-4 border-black p-5 shadow-brutal-xl relative transform rotate-[-0.5deg]">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
              <Tape color="yellow" rotate="-1deg" className="text-xs px-4 py-0.5 font-bold">
                CONFIRMAÇÃO DE VOTO
              </Tape>
            </div>

            {/* Modal Title */}
            <div className="text-center mt-2 mb-4">
              <h3 className="font-display font-black text-xl md:text-2xl text-black leading-tight">
                Deseja realmente votar?
              </h3>
              <p className="font-sans text-xs text-neutral-500 mt-1 font-medium">
                Você só pode votar uma vez por categoria.
              </p>
            </div>

            {/* Candidate Preview Card */}
            <div className="bg-[#FAF7EE] border-2 border-black p-3 mb-5 flex items-center gap-3">
              <img
                src={
                  candidateToConfirm.image ||
                  candidateToConfirm.avatar ||
                  `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(candidateToConfirm.name)}&backgroundColor=E6FF00`
                }
                alt={candidateToConfirm.name}
                className="w-14 h-14 rounded-sm border border-black object-cover bg-white flex-shrink-0"
              />
              <div className="overflow-hidden text-left">
                <span className="font-mono text-[10px] text-neutral-500 uppercase block font-bold">
                  {category.title}
                </span>
                <h4 className="font-sans font-black text-base text-black truncate leading-tight">
                  {candidateToConfirm.name}
                </h4>
                {candidateToConfirm.role && (
                  <p className="font-sans text-xs text-neutral-600 truncate font-medium mt-0.5">
                    {candidateToConfirm.role}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCancelVote}
                className="py-2.5 px-3 bg-neutral-200 hover:bg-neutral-300 text-black font-sans font-black text-xs uppercase tracking-wider border-2 border-black transition-all flex items-center justify-center gap-1.5 active:translate-x-[1px] active:translate-y-[1px]"
              >
                <X className="w-4 h-4" />
                CANCELAR
              </button>

              <button
                type="button"
                onClick={handleConfirmVote}
                className="py-2.5 px-3 bg-[#22FF88] hover:bg-[#1DE278] text-black font-sans font-black text-xs uppercase tracking-wider border-2 border-black shadow-brutal-sm transition-all flex items-center justify-center gap-1.5 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                SIM, VOTAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Host Dock to manually advance turn */}
      {isHost && (
        <div className="fixed bottom-16 md:bottom-4 right-4 z-40 bg-white border-2 border-black p-2.5 shadow-brutal flex items-center gap-3">
          <span className="font-mono text-xs font-bold text-neutral-700 hidden sm:inline">
            Turno: {totalVotesCast}/{effectiveVoters} votos
          </span>
          <button
            onClick={handleManualAdvance}
            className="py-2 px-4 bg-[#FF2A85] hover:bg-[#E01C72] text-white font-sans font-black text-xs uppercase tracking-wider border border-black shadow-brutal-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none flex items-center gap-1.5 transition-all"
            title="Encerra o turno atual e avança"
          >
            <FastForward className="w-3.5 h-3.5 fill-current" />
            ENCERRAR TURNO
          </button>
        </div>
      )}
    </div>
  );
};
