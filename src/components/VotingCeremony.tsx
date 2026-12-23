import React, { useEffect, useState, useRef } from 'react';
import { Category, VoteRecord, Nominee } from '../types';
import { NomineeCard } from './NomineeCard';
import { Tape } from './CollageElements';
import { FastForward, CheckCircle2, Users, Clock, Check, X, Loader2 } from 'lucide-react';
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
  const [isAdvancing, setIsAdvancing] = useState(false);

  // Keep a stable ref for onAdvanceTurn so auto-advance doesn't get cancelled by re-renders
  const advanceTurnRef = useRef(onAdvanceTurn);
  advanceTurnRef.current = onAdvanceTurn;

  const userVote = votes.find((v) => v.voterId === currentUserId);
  const totalVotesCast = votes.length;
  const effectiveVoters = Math.max(participantsCount, 1);
  const allHaveVoted = totalVotesCast >= effectiveVoters;

  // Auto-advance when all connected participants have voted (stable timer)
  useEffect(() => {
    if (allHaveVoted && isHost) {
      const timer = setTimeout(() => {
        advanceTurnRef.current();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [allHaveVoted, isHost]);

  const handleManualAdvance = () => {
    if (isAdvancing) return;
    setIsAdvancing(true);
    sound.playClick();
    advanceTurnRef.current();
    setTimeout(() => {
      setIsAdvancing(false);
    }, 1200);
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
      {/* Refined High-Impact Category Header */}
      <div className="bg-[#FFFDF9] border-3 border-black p-4 md:p-5 shadow-brutal mb-5 relative overflow-hidden">
        {/* Top Meta Bar: Category Index & Live Status Badges */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-dashed border-neutral-300">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-[#E6FF00] text-black font-mono font-black text-xs md:text-sm px-3 py-1 border-2 border-black uppercase shadow-brutal-sm tracking-wider">
              CATEGORIA {categoryIndex + 1}/{totalCategories}
            </span>
            {category.tag && (
              <span className="bg-[#141414] text-white font-mono font-black text-xs px-3 py-1 uppercase shadow-brutal-sm tracking-wider border-2 border-black">
                {category.tag}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs font-mono font-bold flex-wrap">
            {/* Total Votes Counter */}
            <div className="bg-[#FAF7EE] border-2 border-black px-3 py-1 flex items-center gap-1.5 shadow-brutal-sm">
              <Users className="w-4 h-4 text-black" />
              <span>
                <strong className="font-black text-black">{totalVotesCast}/{effectiveVoters}</strong> votos
              </span>
            </div>

            {/* User Vote Status */}
            {userVote ? (
              <span className="bg-[#22FF88] text-black border-2 border-black px-3 py-1 flex items-center gap-1.5 shadow-brutal-sm font-black uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                Voto Registrado
              </span>
            ) : (
              <span className="bg-[#FF2A85] text-white border-2 border-black px-3 py-1 animate-pulse flex items-center gap-1.5 shadow-brutal-sm font-black uppercase tracking-wider">
                <Clock className="w-4 h-4 stroke-[2.5]" />
                Aguardando seu voto
              </span>
            )}
          </div>
        </div>

        {/* Main Title & Description Row */}
        <div className="pt-3.5">
          <h1 className="font-display font-black text-2xl sm:text-3xl md:text-4xl text-[#141414] tracking-normal leading-snug mb-2">
            {category.title}
          </h1>

          {/* Editorial Subtitle Box */}
          {category.subtitle && (
            <div className="inline-flex items-center gap-2 bg-[#FAF7EE] border-2 border-black/80 px-3.5 py-2 text-neutral-800 shadow-brutal-sm text-xs sm:text-sm font-sans font-semibold leading-relaxed">
              <span className="text-[#FF2A85] font-black text-base select-none">“</span>
              <span>{category.subtitle}</span>
              <span className="text-[#FF2A85] font-black text-base select-none">”</span>
            </div>
          )}

          {/* Featured Image for Special Categories (e.g. Tamaê) */}
          {category.image && (
            <div className="mt-4 flex flex-col sm:flex-row items-center gap-4 bg-[#FAF7EE] border-2 border-black p-3.5 shadow-brutal-sm">
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex-shrink-0 bg-white border-2 border-black p-1.5 shadow-brutal-sm transform rotate-[-1deg]">
                <img
                  src={category.image}
                  alt="Foto do Candidato Tamaê"
                  className="w-full h-full object-cover border border-black"
                />
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#E6FF00] text-black text-[10px] font-mono font-black px-2 border border-black uppercase shadow-xs">
                  TAMAÊ
                </span>
              </div>
              <div className="text-center sm:text-left">
                <span className="inline-block bg-[#141414] text-[#E6FF00] font-mono text-[10px] font-black px-2 py-0.5 uppercase mb-1">
                  CANDIDATO EM ANÁLISE
                </span>
                <h3 className="font-display font-black text-lg text-black leading-tight">
                  Votação Oficial: Inclusão do Tamaê
                </h3>
                <p className="font-sans text-xs text-neutral-600 mt-1 max-w-md">
                  A Fat Family deve consagrar o Tamaê como novo membro do grupo? Escolha seu voto abaixo.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Nominees Grid (Entire card is clickable as the CTA) */}
      <div className={
        category.nominees.length === 2
          ? "grid grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto gap-5 md:gap-6 mb-8"
          : category.nominees.length === 3
          ? "grid grid-cols-1 sm:grid-cols-3 max-w-4xl mx-auto gap-4 md:gap-5 mb-8"
          : category.nominees.length === 4
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto gap-4 md:gap-5 mb-8"
          : category.nominees.length === 5
          ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 max-w-7xl mx-auto gap-3 md:gap-4 mb-8"
          : category.nominees.length === 6
          ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 max-w-7xl mx-auto gap-3 md:gap-4 mb-8"
          : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-2.5 md:gap-3.5 mb-6"
      }>
        {category.nominees.map((nominee, idx) => (
          <NomineeCard
            key={nominee.id}
            nominee={nominee}
            index={idx}
            isLargeCard={category.nominees.length <= 6}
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
            disabled={isAdvancing}
            className={`py-2 px-4 bg-[#FF2A85] hover:bg-[#E01C72] text-white font-sans font-black text-xs uppercase tracking-wider border border-black shadow-brutal-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none flex items-center gap-1.5 transition-all ${
              isAdvancing ? 'opacity-80 cursor-wait' : ''
            }`}
            title="Encerra o turno atual e avança para todos"
          >
            {isAdvancing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                AVANÇANDO...
              </>
            ) : (
              <>
                <FastForward className="w-3.5 h-3.5 fill-current" />
                ENCERRAR TURNO
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
