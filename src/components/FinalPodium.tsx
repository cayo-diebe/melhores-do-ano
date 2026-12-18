import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Category, Nominee, Participant, RoomState } from '../types';
import { Tape } from './CollageElements';
import { Trophy, Copy, Check, RotateCcw, ShieldCheck } from 'lucide-react';
import { sound } from '../utils/audio';
import { AuditExportModal } from './AuditExportModal';

interface FinalPodiumProps {
  categories: Category[];
  winners: Record<string, string>; // categoryId -> nomineeId
  isHost: boolean;
  onRestart: () => void;
  roomState?: RoomState;
  participants?: Participant[];
}

export const FinalPodium: React.FC<FinalPodiumProps> = ({
  categories,
  winners,
  isHost,
  onRestart,
  roomState,
  participants,
}) => {
  const [copied, setCopied] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  useEffect(() => {
    sound.playFanfare();
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.6 },
    });
  }, []);

  // Build text summary for Slack / Teams
  const handleCopySummary = () => {
    let summary = `🏆 *RESULTADOS OFICIAIS - MELHORES DO ANO FAT FAMILY* 🏆\n\n`;
    categories.forEach((cat) => {
      const winnerId = winners[cat.id];
      const winner = cat.nominees.find((n) => n.id === winnerId);
      if (winner) {
        summary += `✨ *${cat.title}*: ${winner.name}${winner.role ? ` (${winner.role})` : ''}\n`;
      }
    });
    summary += `\nParabéns a todos os vencedores da Fat Family! 🎉`;

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-block mb-3">
          <Tape color="pink" rotate="-2deg" className="text-base md:text-lg px-8 py-2">
            ★ FAT FAMILY • GALERIA DOS CAMPEÕES ★
          </Tape>
        </div>
        <h1 className="font-display font-black text-4xl md:text-6xl text-[#141414] tracking-tight mb-3">
          QUADRO DE HONRA 🏆
        </h1>
        <p className="font-mono text-sm text-neutral-600 max-w-lg mx-auto">
          Estes são os lendários vencedores consagrados pela equipe este ano!
        </p>
      </div>

      {/* Grid of Winners */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {categories.map((category, idx) => {
          const winnerId = winners[category.id];
          const winner: Nominee | undefined = category.nominees.find((n) => n.id === winnerId) || category.nominees[0];
          const rotations = ['rotate-[-1.5deg]', 'rotate-[1.5deg]', 'rotate-[-2deg]', 'rotate-[1deg]', 'rotate-[-1deg]'];
          const tapeColors: Array<'yellow' | 'pink' | 'cyan' | 'dark'> = ['yellow', 'pink', 'cyan', 'dark'];

          return (
            <div
              key={category.id}
              className={`bg-white border-3 border-black p-5 shadow-brutal transform ${rotations[idx % rotations.length]} hover:rotate-0 transition-transform relative`}
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                <Tape color={tapeColors[idx % tapeColors.length]} rotate="-1deg">
                  {category.tag}
                </Tape>
              </div>

              <div className="text-center mb-3 pt-2">
                <p className="font-mono text-xs text-neutral-500 font-bold uppercase">
                  Categoria
                </p>
                <h3 className="font-display font-black text-lg text-black leading-tight">
                  {category.title}
                </h3>
              </div>

              {/* Photo Frame */}
              <div className="aspect-square bg-[#EAE4D7] border-2 border-black mb-3 overflow-hidden relative shadow-inner">
                <img
                  src={winner.image || winner.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(winner.name)}&backgroundColor=E6FF00`}
                  alt={winner.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 bg-[#E6FF00] border border-black p-1 shadow-brutal-sm">
                  <Trophy className="w-4 h-4 text-black fill-current" />
                </div>
              </div>

              <div className="text-center">
                <h4 className="font-display font-black text-xl text-black">
                  {winner.name}
                </h4>
                <p className="font-mono text-xs text-neutral-600 font-semibold mb-2">
                  {winner.role}
                </p>
                <div className="inline-block bg-[#141414] text-[#E6FF00] font-mono text-[10px] font-bold px-2 py-0.5 uppercase">
                  {winner.badge}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          onClick={handleCopySummary}
          className="w-full sm:w-auto py-3.5 px-6 bg-[#00F0FF] hover:bg-[#00D8E6] text-black font-display font-black text-sm uppercase tracking-wider border-2 border-black shadow-brutal flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
        >
          {copied ? (
            <>
              <Check className="w-5 h-5" />
              COPIADO PARA O CLIPBOARD!
            </>
          ) : (
            <>
              <Copy className="w-5 h-5" />
              COPIAR RESULTADOS PARA SLACK / TEAMS
            </>
          )}
        </button>

        {isHost && roomState && participants && (
          <button
            onClick={() => setIsAuditModalOpen(true)}
            className="w-full sm:w-auto py-3.5 px-6 bg-[#FFE600] hover:bg-[#E5CF00] text-black font-display font-black text-sm uppercase tracking-wider border-2 border-black shadow-brutal flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
          >
            <ShieldCheck className="w-5 h-5 text-black" />
            EXPORTAR AUDITORIA & LOGS (ADM)
          </button>
        )}

        {isHost && (
          <button
            onClick={onRestart}
            className="w-full sm:w-auto py-3.5 px-6 bg-[#E6FF00] hover:bg-[#D5EE00] text-black font-display font-black text-sm uppercase tracking-wider border-2 border-black shadow-brutal flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            REINICIAR VOTAÇÃO / NOVA SALA
          </button>
        )}
      </div>

      {/* Audit Modal for Host */}
      {roomState && participants && (
        <AuditExportModal
          isOpen={isAuditModalOpen}
          onClose={() => setIsAuditModalOpen(false)}
          roomState={roomState}
          categories={categories}
          participants={participants}
        />
      )}
    </div>
  );
};
