import React, { useEffect, useState, useCallback } from 'react';
import { realtime } from '../utils/realtime';
import { sound } from '../utils/audio';

interface ReactionsBarProps {
  senderName: string;
}

interface ActiveReaction {
  id: number;
  emoji: string;
  sender: string;
  x: number;
  isMe: boolean;
}

const REACTION_OPTIONS = [
  { emoji: '🏆', label: 'Vitória' },
  { emoji: '🔥', label: 'Airhorn' },
  { emoji: '🚀', label: 'Laser' },
  { emoji: '🤡', label: 'Honk' },
  { emoji: '💀', label: 'Morri' },
  { emoji: '🍿', label: 'Pipoca' },
  { emoji: '🤯', label: 'Boing' },
  { emoji: '💅', label: 'Abalou' },
  { emoji: '👏', label: 'Palmas' },
  { emoji: '💩', label: 'Bugou' },
  { emoji: '☕', label: 'Café' },
  { emoji: '🎉', label: 'Festa' },
];

export const ReactionsBar: React.FC<ReactionsBarProps> = ({ senderName }) => {
  const [activeReactions, setActiveReactions] = useState<ActiveReaction[]>([]);
  const [isSoundMuted, setIsSoundMuted] = useState(false);

  // Trigger and display reaction (both local and remote)
  const spawnReaction = useCallback(
    (emoji: string, sender: string, isMe = false) => {
      if (!isSoundMuted) {
        sound.playReactionSound(emoji);
      }

      const id = Date.now() + Math.random();
      // Keep x within 8% to 85% to avoid edge cutoff
      const x = 8 + Math.random() * 77;

      setActiveReactions((prev) => [...prev, { id, emoji, sender, x, isMe }]);

      setTimeout(() => {
        setActiveReactions((prev) => prev.filter((item) => item.id !== id));
      }, 2800);
    },
    [isSoundMuted]
  );

  // Listen to peer reactions over WebRTC and BroadcastChannel
  useEffect(() => {
    realtime.onReaction(({ emoji, sender }) => {
      spawnReaction(emoji, sender, false);
    });
  }, [spawnReaction]);

  // Local user clicked an emoji
  const handleSendReaction = (emoji: string) => {
    realtime.sendReaction(emoji, senderName);
    spawnReaction(emoji, senderName, true);
  };

  return (
    <>
      {/* Floating Animated Emojis with Voter Nickname */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {activeReactions.map(({ id, emoji, sender, x, isMe }) => (
          <div
            key={id}
            style={{ left: `${x}%` }}
            className="absolute bottom-20 flex flex-col items-center animate-reaction-rise select-none"
          >
            {/* Big Animated Emoji */}
            <span className="text-4xl sm:text-5xl filter drop-shadow-[2px_2px_0px_#141414] hover:scale-110 transition-transform">
              {emoji}
            </span>

            {/* Brutalist Nickname Pill Badge */}
            <div
              className={`mt-1 font-mono font-black text-[10px] sm:text-xs px-2 py-0.5 border-2 border-black shadow-brutal-sm uppercase tracking-tight whitespace-nowrap transform rotate-[-2deg] ${
                isMe ? 'bg-[#E6FF00] text-black' : 'bg-[#00F0FF] text-black'
              }`}
            >
              {isMe ? `★ VOCÊ` : `@${sender}`}
            </div>
          </div>
        ))}
      </div>

      {/* Floating Pill bar with responsive horizontal scroll */}
      <div className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[95vw] bg-white/95 border-2 border-black px-2 py-1.5 shadow-brutal flex items-center gap-1 sm:gap-1.5 rounded-full backdrop-blur-sm overflow-x-auto scrollbar-none">
        <span className="font-mono font-bold text-[10px] uppercase px-1.5 text-neutral-500 whitespace-nowrap hidden sm:inline">
          Reagir:
        </span>

        {REACTION_OPTIONS.map(({ emoji, label }) => (
          <button
            key={emoji}
            onClick={() => handleSendReaction(emoji)}
            className="w-8 h-8 sm:w-9 sm:h-9 text-base sm:text-lg rounded-full hover:bg-neutral-100 active:scale-125 transition-transform flex items-center justify-center border border-transparent hover:border-black shrink-0 relative group"
            title={`${label} (${emoji})`}
          >
            <span>{emoji}</span>

            {/* Micro tooltip on desktop hover */}
            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-black text-[#E6FF00] font-mono text-[9px] font-bold px-1.5 py-0.5 border border-black rounded-none opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap hidden md:block">
              {label}
            </span>
          </button>
        ))}

        {/* Mute/Unmute Sound Toggle */}
        <div className="border-l border-neutral-300 pl-1 ml-0.5 shrink-0">
          <button
            onClick={() => setIsSoundMuted((prev) => !prev)}
            className={`w-7 h-7 sm:w-8 sm:h-8 text-xs font-mono rounded-full border border-black flex items-center justify-center transition-colors ${
              isSoundMuted
                ? 'bg-neutral-200 text-neutral-500 line-through'
                : 'bg-[#E6FF00] text-black'
            }`}
            title={isSoundMuted ? 'Ativar som das reações' : 'Mutar som das reações'}
          >
            {isSoundMuted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>
    </>
  );
};
