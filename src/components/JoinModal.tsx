import React, { useState } from 'react';
import { Tape, RansomHeader } from './CollageElements';
import { KeyRound, User, Sparkles, LogIn } from 'lucide-react';
import { sound } from '../utils/audio';

interface JoinModalProps {
  initialRoomId?: string;
  onCreateRoom: (password: string, hostName: string, avatar: string) => boolean;
  onJoinRoom: (roomId: string, voterName: string, avatar: string) => boolean;
}

export const JoinModal: React.FC<JoinModalProps> = ({
  initialRoomId = '',
  onCreateRoom,
  onJoinRoom,
}) => {
  const [mode, setMode] = useState<'JOIN' | 'CREATE'>(initialRoomId ? 'JOIN' : 'JOIN');
  const [roomId, setRoomId] = useState(initialRoomId || '');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('mda_last_user_name') || '';
    }
    return '';
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    setError('');

    if (!name.trim()) {
      setError('Por favor, digite seu nome ou apelido!');
      return;
    }

    const autoAvatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name.trim())}&backgroundColor=E6FF00`;

    if (mode === 'CREATE') {
      const ok = onCreateRoom(password, name.trim(), autoAvatar);
      if (!ok) {
        setError('Senha incorreta! Use a senha "123456" para criar a sala.');
      }
    } else {
      if (!roomId.trim()) {
        setError('Por favor, informe o código da sala!');
        return;
      }
      const ok = onJoinRoom(roomId.trim().toUpperCase(), name.trim(), autoAvatar);
      if (!ok) {
        setError('Não foi possível entrar na sala. Verifique o código informado.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white border-4 border-black p-6 md:p-8 shadow-brutal-xl relative transform rotate-[-0.5deg]">
        {/* Top Decorative Tape */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
          <Tape color="pink" rotate="-1deg" className="text-xs md:text-sm px-6 py-1">
            FAT FAMILY 🏆
          </Tape>
        </div>

        {/* Header */}
        <div className="text-center mb-6 mt-2">
          <RansomHeader text="MELHORES DO ANO FAT FAMILY" className="mb-2" />
        </div>

        {/* Mode Toggle Tabs */}
        <div className="flex border-2 border-black mb-6 bg-[#EFE9DF] p-1 gap-1">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setMode('JOIN');
              setError('');
            }}
            className={`flex-1 py-2 font-display font-black text-xs uppercase tracking-wider transition-all border border-transparent ${
              mode === 'JOIN'
                ? 'bg-white text-black border-black shadow-brutal-sm'
                : 'text-neutral-600 hover:text-black'
            }`}
          >
            Entrar como Votante
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setMode('CREATE');
              setError('');
            }}
            className={`flex-1 py-2 font-display font-black text-xs uppercase tracking-wider transition-all border border-transparent ${
              mode === 'CREATE'
                ? 'bg-[#E6FF00] text-black border-black shadow-brutal-sm'
                : 'text-neutral-600 hover:text-black'
            }`}
          >
            Criar Sala (Admin)
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Room Code (if in JOIN mode) */}
          {mode === 'JOIN' && (
            <div>
              <label className="block font-mono text-xs font-bold text-black uppercase mb-1">
                Código da Sala
              </label>
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                placeholder="EX: FAT-2026"
                className="w-full bg-[#FAF7EE] border-2 border-black p-3 font-mono font-bold text-base uppercase focus:outline-none focus:ring-2 focus:ring-[#FF2A85]"
              />
            </div>
          )}

          {/* Password (if in CREATE mode) */}
          {mode === 'CREATE' && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block font-mono text-xs font-bold text-black uppercase flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#FF2A85]" />
                  Senha do Apresentador
                </label>
                <span className="font-mono text-[10px] text-neutral-500 font-bold">
                  (Padrão: 123456)
                </span>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha (123456)"
                className="w-full bg-[#FAF7EE] border-2 border-black p-3 font-mono font-bold text-base focus:outline-none focus:ring-2 focus:ring-[#E6FF00]"
              />
            </div>
          )}

          {/* Voter / Host Name */}
          <div>
            <label className="block font-mono text-xs font-bold text-black uppercase mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              Seu Nome ou Apelido
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Cayo, Amanda, Rodrigo..."
              maxLength={24}
              className="w-full bg-[#FAF7EE] border-2 border-black p-3 font-mono font-bold text-base focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
            />
          </div>

          {/* Error display */}
          {error && (
            <div className="bg-[#FF2A85]/10 border-2 border-[#FF2A85] p-2.5 text-[#FF2A85] font-mono text-xs font-bold">
              ⚠️ {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 px-4 bg-[#E6FF00] hover:bg-[#D5EE00] text-black font-display font-black text-base uppercase tracking-wider border-3 border-black shadow-brutal active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center justify-center gap-2 transition-all mt-4"
          >
            {mode === 'CREATE' ? (
              <>
                <Sparkles className="w-5 h-5 fill-current" />
                CRIAR SALA & SER O APRESENTADOR
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                ENTRAR NA SALA
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
