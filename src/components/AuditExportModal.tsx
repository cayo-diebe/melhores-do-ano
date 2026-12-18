import React, { useMemo, useState } from 'react';
import { Category, Participant, RoomState } from '../types';
import {
  buildAuditData,
  downloadAuditCsv,
  downloadAuditJson,
} from '../utils/audit';
import { Tape } from './CollageElements';
import {
  X,
  Download,
  FileSpreadsheet,
  FileText,
  Copy,
  Check,
  ShieldCheck,
  Users,
  Vote,
  Award,
} from 'lucide-react';

interface AuditExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomState: RoomState;
  categories: Category[];
  participants: Participant[];
}

export const AuditExportModal: React.FC<AuditExportModalProps> = ({
  isOpen,
  onClose,
  roomState,
  categories,
  participants,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');

  const auditData = useMemo(
    () => buildAuditData(roomState, categories, participants),
    [roomState, categories, participants]
  );

  if (!isOpen) return null;

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(auditData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const filteredCategories =
    activeCategoryFilter === 'all'
      ? auditData.categories
      : auditData.categories.filter((c) => c.id === activeCategoryFilter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-[#FFFDF8] border-3 border-black p-5 sm:p-6 shadow-brutal-lg max-w-4xl w-full my-8 relative">
        {/* Top Tape & Close Button */}
        <div className="absolute -top-4 left-6 z-10">
          <Tape color="yellow" rotate="-1deg" className="text-xs sm:text-sm px-4 py-1">
            ★ ÁREA DE AUDITORIA • EXCLUSIVO ADM ★
          </Tape>
        </div>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 bg-white border-2 border-black hover:bg-neutral-100 active:translate-x-[1px] active:translate-y-[1px] transition-transform shadow-brutal-sm"
          title="Fechar"
        >
          <X className="w-5 h-5 text-black" />
        </button>

        {/* Modal Header */}
        <div className="pt-2 mb-6 border-b-2 border-black/20 pb-4">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-6 h-6 text-black" />
            <h2 className="font-display font-black text-2xl sm:text-3xl text-black tracking-tight">
              LOG DE AUDITORIA & VOTAÇÃO
            </h2>
          </div>
          <p className="font-mono text-xs sm:text-sm text-neutral-600">
            Relatório de conformidade da sala <span className="font-bold text-black font-mono bg-[#E6FF00] px-1">{auditData.metadata.roomId}</span> gerado em {auditData.metadata.exportedAtFormatted}.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="bg-white border-2 border-black p-3 shadow-brutal-sm flex items-center gap-3">
            <div className="p-2.5 bg-[#00F0FF] border border-black text-black">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase font-bold text-neutral-500">
                Participantes
              </p>
              <p className="font-display font-black text-xl text-black">
                {auditData.metadata.totalParticipants} Votantes
              </p>
            </div>
          </div>

          <div className="bg-white border-2 border-black p-3 shadow-brutal-sm flex items-center gap-3">
            <div className="p-2.5 bg-[#E6FF00] border border-black text-black">
              <Vote className="w-5 h-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase font-bold text-neutral-500">
                Total de Votos
              </p>
              <p className="font-display font-black text-xl text-black">
                {auditData.metadata.totalVotesCast} Computados
              </p>
            </div>
          </div>

          <div className="bg-white border-2 border-black p-3 shadow-brutal-sm flex items-center gap-3">
            <div className="p-2.5 bg-[#FF007A] border border-black text-white">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase font-bold text-neutral-500">
                Categorias
              </p>
              <p className="font-display font-black text-xl text-black">
                {auditData.metadata.totalCategories} Apuradas
              </p>
            </div>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="bg-[#141414] text-white p-4 border-2 border-black shadow-brutal-sm mb-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-black text-base text-[#E6FF00] uppercase tracking-wide">
                Exportar Arquivo de Auditoria
              </h3>
              <p className="font-mono text-xs text-neutral-300">
                Baixe os registros com data, hora, votante e escolha de voto para guardar ou abrir no Excel.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => downloadAuditCsv(auditData)}
                className="flex-1 sm:flex-initial py-2 px-3.5 bg-[#00F0FF] hover:bg-[#00D8E6] text-black font-display font-black text-xs uppercase tracking-wider border border-black flex items-center justify-center gap-1.5 shadow-brutal-sm active:translate-x-[1px] active:translate-y-[1px] transition-all"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>BAIXAR CSV (EXCEL)</span>
                <Download className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => downloadAuditJson(auditData)}
                className="flex-1 sm:flex-initial py-2 px-3.5 bg-[#E6FF00] hover:bg-[#D5EE00] text-black font-display font-black text-xs uppercase tracking-wider border border-black flex items-center justify-center gap-1.5 shadow-brutal-sm active:translate-x-[1px] active:translate-y-[1px] transition-all"
              >
                <FileText className="w-4 h-4" />
                <span>BAIXAR JSON</span>
                <Download className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handleCopyJson}
                className="py-2 px-3 bg-white hover:bg-neutral-100 text-black font-display font-black text-xs uppercase tracking-wider border border-black flex items-center justify-center gap-1.5 shadow-brutal-sm active:translate-x-[1px] active:translate-y-[1px] transition-all"
                title="Copiar JSON"
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'COPIADO!' : 'COPIAR'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="font-mono text-xs font-bold text-neutral-500 uppercase mr-1">
            Filtrar:
          </span>
          <button
            onClick={() => setActiveCategoryFilter('all')}
            className={`px-2.5 py-1 font-mono font-bold uppercase text-[11px] border border-black transition-colors ${
              activeCategoryFilter === 'all'
                ? 'bg-black text-[#E6FF00]'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            Todas ({auditData.metadata.totalVotesCast})
          </button>
          {auditData.categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategoryFilter(cat.id)}
              className={`px-2.5 py-1 font-mono font-bold uppercase text-[11px] border border-black whitespace-nowrap transition-colors ${
                activeCategoryFilter === cat.id
                  ? 'bg-black text-[#E6FF00]'
                  : 'bg-white text-black hover:bg-neutral-100'
              }`}
            >
              {cat.title} ({cat.totalVotes})
            </button>
          ))}
        </div>

        {/* Preview Table of Votes */}
        <div className="border-2 border-black bg-white max-h-[320px] overflow-y-auto mb-5 shadow-inner">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead className="bg-[#141414] text-[#E6FF00] sticky top-0 z-10 border-b-2 border-black">
              <tr>
                <th className="p-2 sm:p-2.5 font-bold uppercase tracking-wider">Horário</th>
                <th className="p-2 sm:p-2.5 font-bold uppercase tracking-wider">Categoria</th>
                <th className="p-2 sm:p-2.5 font-bold uppercase tracking-wider">Votante</th>
                <th className="p-2 sm:p-2.5 font-bold uppercase tracking-wider">Candidato Votado</th>
                <th className="p-2 sm:p-2.5 font-bold uppercase tracking-wider text-right">Venceu?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredCategories.flatMap((cat) =>
                cat.votes.length === 0 ? (
                  <tr key={`${cat.id}-empty`} className="hover:bg-neutral-50 text-neutral-400">
                    <td className="p-2">—</td>
                    <td className="p-2 font-bold text-black">{cat.title}</td>
                    <td className="p-2 italic" colSpan={3}>
                      Nenhum voto registrado nesta categoria
                    </td>
                  </tr>
                ) : (
                  cat.votes.map((vote, vIdx) => (
                    <tr
                      key={`${cat.id}-${vote.voterId}-${vIdx}`}
                      className="hover:bg-yellow-50/60 transition-colors"
                    >
                      <td className="p-2 text-neutral-500 whitespace-nowrap text-[11px]">
                        {vote.timestampFormatted.split(' ')[1] || vote.timestampFormatted}
                      </td>
                      <td className="p-2 font-bold text-black whitespace-nowrap">
                        <span className="bg-neutral-100 px-1 py-0.5 border border-neutral-300 rounded-none text-[11px]">
                          {cat.tag}
                        </span>{' '}
                        {cat.title}
                      </td>
                      <td className="p-2 font-semibold text-black">
                        {vote.voterName}
                      </td>
                      <td className="p-2 font-bold text-black">
                        {vote.nomineeName}
                        {vote.nomineeRole && (
                          <span className="text-neutral-500 font-normal text-[11px] block sm:inline sm:ml-1">
                            ({vote.nomineeRole})
                          </span>
                        )}
                      </td>
                      <td className="p-2 text-right whitespace-nowrap">
                        {vote.isCategoryWinner ? (
                          <span className="inline-block bg-[#E6FF00] text-black font-bold px-1.5 py-0.5 border border-black text-[10px]">
                            🏆 SIM
                          </span>
                        ) : (
                          <span className="text-neutral-400 text-[11px]">NÃO</span>
                        )}
                      </td>
                    </tr>
                  ))
                )
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="py-2.5 px-6 bg-[#141414] hover:bg-black text-white font-display font-black text-xs uppercase tracking-wider border-2 border-black shadow-brutal-sm active:translate-x-[1px] active:translate-y-[1px] transition-all"
          >
            FECHAR PAINEL
          </button>
        </div>
      </div>
    </div>
  );
};
