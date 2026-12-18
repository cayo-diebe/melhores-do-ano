import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Participant } from '../types';
import { Tape, Stamp, RansomHeader, Y2KBadge } from './CollageElements';
import { Users, Play, UserCheck, Copy, Check, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';

interface LobbyScreenProps {
  roomId: string;
  isHost: boolean;
  participants: Participant[];
  onStartCeremony: () => void;
  onSimulateVoters: () => void;
  shareUrl: string;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  roomId,
  isHost,
  participants,
  onStartCeremony,
  onSimulateVoters,
  shareUrl,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    sound.playClick();
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleStart = () => {
    sound.playClick();
    onStartCeremony();
  };

  const handleMock = () => {
    sound.playClick();
    onSimulateVoters();
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      {/* Newspaper Cutout Title */}
      <div className="text-center mb-8">
        <div className="inline-block mb-3">
          <Y2KBadge text="FAT FAMILY 🏆" emoji="✨" />
        </div>
        <RansomHeader text="MELHORES DO ANO FAT FAMILY" className="mb-3" />
        <p className="font-mono text-sm text-neutral-700 max-w-md mx-auto font-medium">
          Aguardando a galera se conectar. Máximo de 10 votantes por sala!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Column: Room Code & QR Code */}
        <div className="md:col-span-5 bg-white border-3 border-black p-6 shadow-brutal relative">
          <div className="absolute -top-3.5 right-4">
            <Stamp text={`CÓDIGO: ${roomId}`} color="red" rotate="2deg" className="text-xs" />
          </div>

          <h3 className="font-display font-black text-xl text-black mb-1 flex items-center gap-2">
            <Users className="w-5 h-5" />
            CONVITE DA SALA
          </h3>
          <p className="font-mono text-xs text-neutral-600 mb-4">
            Aponte a câmera do celular ou compartilhe o link:
          </p>

          {/* QR Code container */}
          <div className="bg-[#FAF7EE] border-2 border-black p-4 mb-4 flex flex-col items-center justify-center shadow-inner">
            <div className="bg-white p-2 border border-black shadow-sm">
              <QRCodeSVG value={shareUrl} size={180} level="M" />
            </div>
            <span className="font-mono text-[11px] text-neutral-500 mt-2 font-bold uppercase tracking-wider">
              Scan para entrar direto no celular
            </span>
          </div>

          {/* Copy Link Button */}
          <button
            onClick={handleCopy}
            className="w-full py-2.5 px-4 bg-[#EFE9DF] hover:bg-[#E2DBD0] text-black font-mono font-bold text-xs uppercase border-2 border-black shadow-brutal flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#22FF88]" />
                LINK COPIADO!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                COPIAR LINK DA SALA
              </>
            )}
          </button>
        </div>

        {/* Right Column: Connected Voters & Controls */}
        <div className="md:col-span-7 bg-white border-3 border-black p-6 shadow-brutal relative">
          <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-dashed border-neutral-300">
            <div>
              <h3 className="font-display font-black text-2xl text-black leading-none">
                VOTANTES CONECTADOS
              </h3>
              <span className="font-mono text-xs text-neutral-600 font-bold">
                Capacidade da Sala: {participants.length} / 10 pessoas
              </span>
            </div>

            <div className="bg-[#141414] text-[#E6FF00] font-mono text-xs font-black px-2.5 py-1 border border-black">
              {participants.length}/10
            </div>
          </div>

          {/* Voter Avatar Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 min-h-[160px]">
            {participants.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-8 text-neutral-400 font-mono text-xs text-center border-2 border-dashed border-neutral-200">
                <Users className="w-8 h-8 mb-2 opacity-40 animate-pulse" />
                Aguardando participantes entrarem...
              </div>
            ) : (
              participants.map((p, idx) => (
                <div
                  key={p.id}
                  className="bg-[#FAF7EE] border-2 border-black p-2 flex items-center gap-2 shadow-brutal-sm transform rotate-[-0.5deg] hover:rotate-0 transition-transform"
                >
                  <img
                    src={p.avatar}
                    alt={p.name}
                    className="w-8 h-8 rounded-full border border-black bg-white flex-shrink-0"
                  />
                  <div className="overflow-hidden">
                    <p className="font-display font-bold text-xs truncate text-black">
                      {p.name}
                    </p>
                    <span className="font-mono text-[9px] text-neutral-500 uppercase block">
                      {p.isHost ? 'Apresentador' : `Votante #${idx + 1}`}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Host Controls or Voter Waiting message */}
          {isHost ? (
            <div className="space-y-3">
              <button
                onClick={handleStart}
                className="w-full py-4 px-6 bg-[#E6FF00] hover:bg-[#D5EE00] text-black font-display font-black text-lg uppercase tracking-wider border-3 border-black shadow-brutal active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center justify-center gap-3 transition-all"
              >
                <Play className="w-6 h-6 fill-current stroke-[1.5]" />
                INICIAR CERIMÔNIA AO VIVO
              </button>

              {/* Quick Mock/Test Voters Button for testing */}
              {participants.length < 5 && (
                <button
                  onClick={handleMock}
                  className="w-full py-2 px-3 bg-white hover:bg-neutral-50 text-neutral-700 font-mono text-xs font-bold border border-black flex items-center justify-center gap-2"
                  title="Gera 4 votantes simulados para você testar a mecânica agora mesmo"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FF2A85]" />
                  Simular +4 Votantes para Teste Rápido
                </button>
              )}
            </div>
          ) : (
            <div className="bg-[#FAF7EE] border-2 border-black p-4 text-center">
              <div className="flex items-center justify-center gap-2 font-display font-bold text-sm text-black mb-1">
                <UserCheck className="w-4 h-4 text-[#22FF88]" />
                VOCÊ ESTÁ CONECTADO À SALA!
              </div>
              <p className="font-mono text-xs text-neutral-600">
                Aguarde o Apresentador apertar o botão de início para abrir a primeira votação no seu dispositivo.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
