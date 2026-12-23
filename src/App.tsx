import { useState, useEffect, useRef, useCallback } from 'react';
import categoriesData from './data/categories.json';
import { Category, Participant, RoomState, VoteRecord } from './types';
import { JoinModal } from './components/JoinModal';
import { LobbyScreen } from './components/LobbyScreen';
import { VotingCeremony } from './components/VotingCeremony';
import { VotingCompleteScreen } from './components/VotingCompleteScreen';
import { CategoryRevealShow } from './components/CategoryRevealShow';
import { CommercialBreakScreen } from './components/CommercialBreakScreen';
import { FinalPodium } from './components/FinalPodium';
import { ReactionsBar } from './components/ReactionsBar';
import { realtime } from './utils/realtime';
import { Trophy, Users, RefreshCw, Radio, CheckCircle } from 'lucide-react';
import { sound } from './utils/audio';

const categories: Category[] = categoriesData as Category[];
const DEFAULT_HOST_PASSWORD = '123456';

export function App() {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [roomId, setRoomId] = useState<string>('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [peerCount, setPeerCount] = useState<number>(0);
  const [isManualSyncing, setIsManualSyncing] = useState<boolean>(false);
  const [syncToast, setSyncToast] = useState<string>('');

  // Synchronized Room State
  const [roomState, setRoomState] = useState<RoomState>({
    roomId: '',
    phase: 'LOBBY',
    currentVotingCategoryIndex: 0,
    currentRevealCategoryIndex: 0,
    revealCountdown: 3,
    votes: {},
    winners: {},
    createdAt: Date.now(),
    version: 1,
    updatedAt: Date.now(),
  });

  const stateRef = useRef(roomState);
  stateRef.current = roomState;

  const participantRef = useRef(participant);
  participantRef.current = participant;

  // Extract initial room from URL hash or persistent storage
  const [initialRoomFromHash, setInitialRoomFromHash] = useState<string>('');

  // Auto-restore session from localStorage if present
  useEffect(() => {
    const hash = window.location.hash;
    let code = '';
    if (hash.startsWith('#room=')) {
      code = hash.replace('#room=', '').trim().toUpperCase();
    }
    if (!code) {
      code = localStorage.getItem('mda_last_room') || '';
    }

    if (code) {
      setInitialRoomFromHash(code);
      const savedProfile = localStorage.getItem(`mda_profile_${code}`);
      if (savedProfile) {
        try {
          const parsed = JSON.parse(savedProfile) as Participant;
          if (parsed && parsed.id && parsed.name) {
            console.log('[MDA] Session restored for user:', parsed.name, 'in room:', code);
            setRoomId(code);
            setParticipant(parsed);
            setParticipants([parsed]);
          }
        } catch (e) {
          console.warn('[MDA] Could not restore profile:', e);
        }
      }
    }
  }, []);

  // Update room hash in URL when room is joined
  useEffect(() => {
    if (roomId) {
      window.location.hash = `#room=${roomId}`;
      localStorage.setItem('mda_last_room', roomId);
    }
  }, [roomId]);

  // Keep realtime aware of host status and authoritative state
  useEffect(() => {
    if (participant) {
      realtime.setHost(participant.isHost);
    }
  }, [participant]);

  useEffect(() => {
    if (roomState) {
      realtime.setLatestState(roomState);
    }
  }, [roomState]);

  // Setup Realtime listeners
  useEffect(() => {
    if (!roomId || !participant) return;

    realtime.init(roomId, participant.isHost, participant);

    // Track connected P2P peers
    realtime.onPeersChange((count) => {
      setPeerCount(count);
    });

    // Listen for state updates
    realtime.onStateUpdate((newState) => {
      // The Host is the sole source of truth and NEVER accepts state from others
      if (participantRef.current?.isHost) {
        return;
      }

      setRoomState((prevState) => {
        // Guard against stale / out-of-order packets
        if (
          newState.version !== undefined &&
          prevState.version !== undefined &&
          newState.version < prevState.version
        ) {
          console.log('[MDA] Ignored older state packet:', newState.version, '<', prevState.version);
          return prevState;
        }

        stateRef.current = newState;

        if (newState.participants && newState.participants.length > 0) {
          setParticipants(newState.participants);
        }

        return newState;
      });
    });

    // Listen for participant joins with deduplication
    realtime.onParticipantJoin((newParticipant) => {
      if (participantRef.current?.isHost) {
        setRoomState((prevState) => {
          const currentList = prevState.participants || [];
          
          // Deduplicate by ID or name
          const existsIndex = currentList.findIndex(
            (p) =>
              p.id === newParticipant.id ||
              (!p.isHost &&
                !newParticipant.isHost &&
                p.name.trim().toLowerCase() === newParticipant.name.trim().toLowerCase())
          );

          let updatedList: Participant[];
          if (existsIndex >= 0) {
            // Update existing entry with latest peerId and timestamp without creating duplicate
            updatedList = [...currentList];
            updatedList[existsIndex] = {
              ...updatedList[existsIndex],
              ...newParticipant,
              id: updatedList[existsIndex].id, // Keep stable voter ID for existing votes
            };
          } else {
            updatedList = [...currentList, newParticipant];
          }

          setParticipants(updatedList);
          const updatedState: RoomState = {
            ...prevState,
            participants: updatedList,
            version: (prevState.version || 0) + 1,
            updatedAt: Date.now(),
          };
          stateRef.current = updatedState;
          realtime.broadcastState(updatedState);
          return updatedState;
        });
      } else {
        setParticipants((prev) => {
          const existsIndex = prev.findIndex(
            (p) =>
              p.id === newParticipant.id ||
              (!p.isHost &&
                !newParticipant.isHost &&
                p.name.trim().toLowerCase() === newParticipant.name.trim().toLowerCase())
          );
          if (existsIndex >= 0) {
            const copy = [...prev];
            copy[existsIndex] = { ...copy[existsIndex], ...newParticipant, id: copy[existsIndex].id };
            return copy;
          }
          return [...prev, newParticipant];
        });
      }
    });

    // Listen for participant leaves
    realtime.onParticipantLeave((peerId) => {
      console.log('[MDA] Peer disconnected:', peerId);
      setPeerCount(realtime.getConnectedPeersCount());
      // Note: We deliberately do NOT delete participants from the roomState list
      // so their votes remain registered and reconnection retains their profile.
    });

    // Listen for votes (Host receives and tallies)
    realtime.onVoteReceived(({ categoryId, vote }) => {
      if (!participantRef.current?.isHost) return;

      setRoomState((prevState) => {
        const currentCatVotes = prevState.votes[categoryId] || [];
        if (currentCatVotes.some((v) => v.voterId === vote.voterId)) {
          return prevState;
        }

        const updatedCatVotes = [...currentCatVotes, vote];
        const updatedState: RoomState = {
          ...prevState,
          votes: {
            ...prevState.votes,
            [categoryId]: updatedCatVotes,
          },
          version: (prevState.version || 0) + 1,
          updatedAt: Date.now(),
        };

        stateRef.current = updatedState;
        realtime.broadcastState(updatedState);
        return updatedState;
      });
    });

    // Handle manual sync requests from reconnecting peers
    realtime.onSyncRequest(({ peerId }) => {
      if (participantRef.current?.isHost && stateRef.current && stateRef.current.roomId) {
        console.log('[MDA Host] Responding to sync request from peer:', peerId);
        realtime.broadcastState(stateRef.current);
      }
    });

    return () => {
      realtime.leave();
    };
  }, [roomId, participant]);

  // Host Continuous Heartbeat: guarantees all 10+ devices stay in continuous sync
  useEffect(() => {
    if (!participant?.isHost || !roomId) return;

    const interval = setInterval(() => {
      if (stateRef.current && stateRef.current.roomId) {
        realtime.broadcastState(stateRef.current);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [participant?.isHost, roomId]);

  // Voter Auto-Watchdog: If no updates arrived or lagging behind, request sync automatically
  useEffect(() => {
    if (!participant || participant.isHost || !roomId) return;

    const watchdog = setInterval(() => {
      // Periodically trigger catchup request
      realtime.requestSync();
    }, 3000);

    return () => clearInterval(watchdog);
  }, [participant, roomId]);

  // Re-sync immediately on phone wake / tab visibility return
  useEffect(() => {
    if (!participant || !roomId) return;

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        console.log('[MDA] Visibility changed to visible. Re-syncing...');
        if (!participant.isHost) {
          realtime.broadcastJoin(participant);
          realtime.requestSync();
        } else if (stateRef.current) {
          realtime.burstBroadcastState(stateRef.current);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [participant, roomId]);

  // Host Action: Create Room
  const handleCreateRoom = (password: string, hostName: string, avatar: string): boolean => {
    if (password !== DEFAULT_HOST_PASSWORD) {
      return false;
    }

    const newRoomCode = 'FAT-' + Math.floor(1000 + Math.random() * 9000);
    const hostProfile: Participant = {
      id: 'host_' + Math.random().toString(36).substring(2, 9),
      name: hostName,
      avatar,
      isHost: true,
      joinedAt: Date.now(),
    };

    const initialRoomState: RoomState = {
      roomId: newRoomCode,
      phase: 'LOBBY',
      currentVotingCategoryIndex: 0,
      currentRevealCategoryIndex: 0,
      revealCountdown: 3,
      participants: [hostProfile],
      votes: {},
      winners: {},
      createdAt: Date.now(),
      version: 1,
      updatedAt: Date.now(),
    };

    localStorage.setItem(`mda_profile_${newRoomCode}`, JSON.stringify(hostProfile));
    localStorage.setItem('mda_last_user_name', hostName);

    setRoomId(newRoomCode);
    setParticipant(hostProfile);
    setParticipants([hostProfile]);
    setRoomState(initialRoomState);
    stateRef.current = initialRoomState;

    return true;
  };

  // Voter Action: Join Room
  const handleJoinRoom = (code: string, voterName: string, avatar: string): boolean => {
    if (!code) return false;

    // Check if we already have a stable ID for this room/name
    const saved = localStorage.getItem(`mda_profile_${code}`);
    let existingId: string | null = null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.name?.trim().toLowerCase() === voterName.trim().toLowerCase()) {
          existingId = parsed.id;
        }
      } catch {
        // ignore
      }
    }

    const voterProfile: Participant = {
      id: existingId || ('voter_' + Math.random().toString(36).substring(2, 9)),
      name: voterName,
      avatar,
      isHost: false,
      joinedAt: Date.now(),
    };

    localStorage.setItem(`mda_profile_${code}`, JSON.stringify(voterProfile));
    localStorage.setItem('mda_last_user_name', voterName);

    setRoomId(code);
    setParticipant(voterProfile);
    setParticipants((prev) => {
      const idx = prev.findIndex((p) => p.id === voterProfile.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = voterProfile;
        return copy;
      }
      return [...prev, voterProfile];
    });

    return true;
  };

  // Host Action: Simulate +4 test voters
  const handleSimulateVoters = () => {
    if (!participant?.isHost) return;

    const testNames = ['Rodrigo ICQ', 'Mariana MSN', 'Thiago Winamp', 'Beatriz Flash'];
    const testAvatars = [
      'https://api.dicebear.com/7.x/bottts/svg?seed=SimY2K1&backgroundColor=FF2A85',
      'https://api.dicebear.com/7.x/bottts/svg?seed=SimY2K2&backgroundColor=00F0FF',
      'https://api.dicebear.com/7.x/bottts/svg?seed=SimY2K3&backgroundColor=22FF88',
      'https://api.dicebear.com/7.x/bottts/svg?seed=SimY2K4&backgroundColor=E6FF00',
    ];

    const newSimulated: Participant[] = testNames.map((name, i) => ({
      id: `sim_voter_${Date.now()}_${i}`,
      name,
      avatar: testAvatars[i],
      isHost: false,
      joinedAt: Date.now() + i,
    }));

    setParticipants((prev) => {
      const updatedList = [...prev, ...newSimulated];
      setRoomState((prevState) => {
        const updated: RoomState = {
          ...prevState,
          participants: updatedList,
          version: (prevState.version || 0) + 1,
          updatedAt: Date.now(),
        };
        stateRef.current = updated;
        realtime.burstBroadcastState(updated);
        return updated;
      });
      return updatedList;
    });
  };

  // Host Action: Start Ceremony (transition from LOBBY to VOTING)
  const handleStartCeremony = () => {
    if (!participant?.isHost) return;

    const current = stateRef.current;
    const updated: RoomState = {
      ...current,
      phase: 'VOTING',
      currentVotingCategoryIndex: 0,
      version: (current.version || 0) + 1,
      updatedAt: Date.now(),
    };
    stateRef.current = updated;
    setRoomState(updated);
    realtime.burstBroadcastState(updated);
  };

  // Voter Action: Cast Vote
  const handleVote = (nomineeId: string) => {
    if (!participant) return;

    const current = stateRef.current;
    const currentCat = categories[current.currentVotingCategoryIndex];
    if (!currentCat) return;

    const vote: VoteRecord = {
      voterId: participant.id,
      voterName: participant.name,
      nomineeId,
      timestamp: Date.now(),
    };

    realtime.castVote(currentCat.id, vote);

    if (participant.isHost) {
      setRoomState((prev) => {
        const catVotes = prev.votes[currentCat.id] || [];
        if (catVotes.some((v) => v.voterId === participant.id)) return prev;
        const updated: RoomState = {
          ...prev,
          votes: {
            ...prev.votes,
            [currentCat.id]: [...catVotes, vote],
          },
          version: (prev.version || 0) + 1,
          updatedAt: Date.now(),
        };
        stateRef.current = updated;
        realtime.broadcastState(updated);
        return updated;
      });
    }
  };

  // Host Action: Advance voting turn (stable callback with burst broadcast)
  const handleAdvanceVotingTurn = useCallback(() => {
    if (!participantRef.current?.isHost) return;

    const current = stateRef.current;
    const nextVotingIdx = current.currentVotingCategoryIndex + 1;

    console.log('[MDA Host] Advancing turn from index:', current.currentVotingCategoryIndex, 'to:', nextVotingIdx);

    if (nextVotingIdx >= categories.length) {
      // All categories voted on! Move to VOTING_COMPLETE and pre-calculate winners
      const calculatedWinners: Record<string, string> = {};
      categories.forEach((cat) => {
        const catVotes = current.votes[cat.id] || [];
        const tallies: Record<string, number> = {};
        cat.nominees.forEach((n) => {
          tallies[n.id] = 0;
        });
        catVotes.forEach((v) => {
          tallies[v.nomineeId] = (tallies[v.nomineeId] || 0) + 1;
        });

        let topNominee = cat.nominees[0].id;
        let topCount = -1;
        Object.entries(tallies).forEach(([nId, count]) => {
          if (count > topCount) {
            topCount = count;
            topNominee = nId;
          }
        });
        calculatedWinners[cat.id] = topNominee;
      });

      const completeState: RoomState = {
        ...current,
        phase: 'VOTING_COMPLETE',
        winners: calculatedWinners,
        version: (current.version || 0) + 1,
        updatedAt: Date.now(),
      };

      stateRef.current = completeState;
      setRoomState(completeState);
      realtime.burstBroadcastState(completeState);
    } else {
      // Advance to next voting category
      const nextTurnState: RoomState = {
        ...current,
        currentVotingCategoryIndex: nextVotingIdx,
        version: (current.version || 0) + 1,
        updatedAt: Date.now(),
      };

      stateRef.current = nextTurnState;
      setRoomState(nextTurnState);
      realtime.burstBroadcastState(nextTurnState);
    }
  }, []);

  // Host Action: Start Reveal Show (from VOTING_COMPLETE)
  const handleStartRevealShow = () => {
    if (!participant?.isHost) return;

    const current = stateRef.current;
    const revealState: RoomState = {
      ...current,
      phase: 'REVEAL_SUSPENSE',
      currentRevealCategoryIndex: 0,
      version: (current.version || 0) + 1,
      updatedAt: Date.now(),
    };
    stateRef.current = revealState;
    setRoomState(revealState);
    realtime.burstBroadcastState(revealState);
  };

  // Host Action: Advance Reveal Show Category
  const handleNextRevealCategory = () => {
    if (!participant?.isHost) return;

    const current = stateRef.current;
    const currentIdx = current.currentRevealCategoryIndex;
    const nextRevealIdx = currentIdx + 1;

    if (nextRevealIdx >= categories.length) {
      // All reveals complete! Show Final Grand Podium
      const finishedState: RoomState = {
        ...current,
        phase: 'FINISHED',
        version: (current.version || 0) + 1,
        updatedAt: Date.now(),
      };
      stateRef.current = finishedState;
      setRoomState(finishedState);
      realtime.burstBroadcastState(finishedState);
    } else if ((currentIdx + 1) % 2 === 0) {
      // Intervalo comercial a cada 2 revelações
      const commercialIdx = Math.floor(currentIdx / 2);
      const commercialState: RoomState = {
        ...current,
        phase: 'REVEAL_COMMERCIAL',
        currentCommercialIndex: commercialIdx,
        currentRevealCategoryIndex: nextRevealIdx,
        version: (current.version || 0) + 1,
        updatedAt: Date.now(),
      };
      stateRef.current = commercialState;
      setRoomState(commercialState);
      realtime.burstBroadcastState(commercialState);
    } else {
      const nextCatRevealState: RoomState = {
        ...current,
        phase: 'REVEAL_SUSPENSE',
        currentRevealCategoryIndex: nextRevealIdx,
        version: (current.version || 0) + 1,
        updatedAt: Date.now(),
      };
      stateRef.current = nextCatRevealState;
      setRoomState(nextCatRevealState);
      realtime.burstBroadcastState(nextCatRevealState);
    }
  };

  // Host Action: Resume Reveal Show after Commercial Break
  const handleResumeFromCommercial = () => {
    if (!participant?.isHost) return;

    const current = stateRef.current;
    const resumeState: RoomState = {
      ...current,
      phase: 'REVEAL_SUSPENSE',
      version: (current.version || 0) + 1,
      updatedAt: Date.now(),
    };
    stateRef.current = resumeState;
    setRoomState(resumeState);
    realtime.burstBroadcastState(resumeState);
  };

  // Host Action: Restart Everything
  const handleRestart = () => {
    if (!participant?.isHost) return;
    const current = stateRef.current;
    const resetState: RoomState = {
      ...current,
      phase: 'LOBBY',
      currentVotingCategoryIndex: 0,
      currentRevealCategoryIndex: 0,
      revealCountdown: 3,
      votes: {},
      winners: {},
      version: (current.version || 0) + 1,
      updatedAt: Date.now(),
    };
    stateRef.current = resetState;
    setRoomState(resetState);
    realtime.burstBroadcastState(resetState);
  };

  // Manual Sync Button Handler
  const handleManualSync = () => {
    sound.playClick();
    setIsManualSyncing(true);

    if (participant?.isHost) {
      if (stateRef.current) {
        realtime.burstBroadcastState(stateRef.current);
      }
      setSyncToast('Sincronia transmitida para todos!');
    } else {
      if (participant) {
        realtime.broadcastJoin(participant);
      }
      realtime.requestSync();
      setSyncToast('Buscando atualização do apresentador...');
    }

    setTimeout(() => {
      setIsManualSyncing(false);
    }, 800);

    setTimeout(() => {
      setSyncToast('');
    }, 2500);
  };

  // Leave room action
  const handleLeaveRoom = () => {
    if (confirm('Deseja realmente sair da sala?')) {
      localStorage.removeItem(`mda_profile_${roomId}`);
      localStorage.removeItem('mda_last_room');
      window.location.hash = '';
      realtime.leave();
      setParticipant(null);
      setRoomId('');
    }
  };

  // If user hasn't joined or created a room yet
  if (!participant || !roomId) {
    return (
      <JoinModal
        initialRoomId={initialRoomFromHash}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
      />
    );
  }

  const currentVotingCategory = categories[roomState.currentVotingCategoryIndex] || categories[0];
  const currentVotingVotes = roomState.votes[currentVotingCategory.id] || [];

  const currentRevealCategory = categories[roomState.currentRevealCategoryIndex] || categories[0];
  const currentRevealVotes = roomState.votes[currentRevealCategory.id] || [];
  const isLastRevealCategory = roomState.currentRevealCategoryIndex === categories.length - 1;

  const shareUrl = `${window.location.origin}${window.location.pathname}#room=${roomId}`;

  return (
    <div className="min-h-screen flex flex-col justify-between relative selection:bg-[#E6FF00]">
      {/* Top Navigation Bar with Y2K Aesthetic */}
      <header className="border-b-3 border-black bg-white/95 backdrop-blur-md px-3 sm:px-4 py-2.5 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          {/* Logo & Room Title */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1.5 bg-[#E6FF00] border-2 border-black shadow-brutal-sm flex-shrink-0">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
            </div>
            <div className="min-w-0">
              <span className="font-display font-black text-sm sm:text-base md:text-lg tracking-normal leading-snug truncate block">
                MELHORES DO ANO FAT FAMILY
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono text-[10px] text-neutral-500 uppercase font-bold tracking-wider">
                  Sala #{roomId} • {participant.isHost ? 'Host / Apresentador' : 'Votante'}
                </span>
                <span
                  onClick={handleManualSync}
                  className="inline-flex items-center gap-1 font-mono text-[10px] bg-[#EFE9DF] border border-black/50 px-1.5 py-0.2 rounded-xs font-bold text-neutral-700 cursor-pointer hover:bg-[#E6FF00] transition-colors"
                  title="Clique para forçar sincronização imediata"
                >
                  <Radio
                    className={`w-2.5 h-2.5 ${
                      peerCount > 0 || participant.isHost
                        ? 'text-[#22FF88]'
                        : roomState.roomId && roomState.createdAt
                        ? 'text-[#00F0FF]'
                        : 'text-[#FF9900] animate-pulse'
                    }`}
                  />
                  {participant.isHost
                    ? peerCount > 0
                      ? `${peerCount} votante(s) conectado(s)`
                      : 'Aguardando votantes'
                    : peerCount > 0
                    ? `🟢 Conectado ao Host (${peerCount})`
                    : roomState.roomId && roomState.createdAt
                    ? '🟢 Sincronizado'
                    : '🟡 Conectando rede...'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Action Icons & Controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Sync Button */}
            <button
              onClick={handleManualSync}
              disabled={isManualSyncing}
              className={`flex items-center gap-1 bg-[#FAF7EE] hover:bg-[#E6FF00] border border-black px-2 py-1 text-[11px] font-mono font-bold transition-all shadow-xs active:translate-x-[1px] active:translate-y-[1px] ${
                isManualSyncing ? 'animate-spin opacity-75' : ''
              }`}
              title="Sincronizar com o Apresentador agora"
            >
              <RefreshCw className={`w-3 h-3 ${isManualSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">
                {participant.isHost ? 'Sincronizar Todos' : 'Sincronizar'}
              </span>
            </button>

            {/* Participants Counter */}
            <div className="flex items-center gap-1 bg-[#EFE9DF] border border-black px-2 py-1 text-xs font-mono font-bold">
              <Users className="w-3.5 h-3.5" />
              <span>{participants.length}/10</span>
            </div>

            {/* User Profile Tag */}
            <button
              onClick={handleLeaveRoom}
              title="Clique para sair da sala"
              className="flex items-center gap-1.5 bg-white hover:bg-neutral-100 border border-black px-2 py-1 transition-all"
            >
              <img
                src={participant.avatar}
                alt={participant.name}
                className="w-5 h-5 rounded-full border border-black"
              />
              <span className="font-display font-bold text-xs truncate max-w-[80px] sm:max-w-[110px]">
                {participant.name}
              </span>
            </button>
          </div>
        </div>

        {/* Sync Status Toast Banner */}
        {syncToast && (
          <div className="max-w-6xl mx-auto mt-2 bg-[#22FF88] text-black border-2 border-black py-1 px-3 font-mono text-xs font-bold flex items-center justify-between shadow-brutal-sm animate-fade-in">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5" />
              {syncToast}
            </span>
          </div>
        )}
      </header>

      {/* Main Ceremony Body based on Phase */}
      <main className="flex-1 flex flex-col justify-center">
        {roomState.phase === 'LOBBY' && (
          <LobbyScreen
            roomId={roomId}
            isHost={participant.isHost}
            participants={participants}
            onStartCeremony={handleStartCeremony}
            onSimulateVoters={handleSimulateVoters}
            shareUrl={shareUrl}
          />
        )}

        {roomState.phase === 'VOTING' && (
          <VotingCeremony
            category={currentVotingCategory}
            categoryIndex={roomState.currentVotingCategoryIndex}
            totalCategories={categories.length}
            votes={currentVotingVotes}
            participantsCount={participants.length}
            currentUserId={participant.id}
            isHost={participant.isHost}
            onVote={handleVote}
            onAdvanceTurn={handleAdvanceVotingTurn}
          />
        )}

        {roomState.phase === 'VOTING_COMPLETE' && (
          <VotingCompleteScreen
            isHost={participant.isHost}
            totalCategories={categories.length}
            onStartRevealShow={handleStartRevealShow}
          />
        )}

        {(roomState.phase === 'REVEAL_SUSPENSE' ||
          roomState.phase === 'REVEAL_COUNTING' ||
          roomState.phase === 'REVEAL_PODIUM') && (
          <CategoryRevealShow
            category={currentRevealCategory}
            categoryIndex={roomState.currentRevealCategoryIndex}
            totalCategories={categories.length}
            votes={currentRevealVotes}
            isHost={participant.isHost}
            isLastCategory={isLastRevealCategory}
            onNextCategory={handleNextRevealCategory}
          />
        )}

        {roomState.phase === 'REVEAL_COMMERCIAL' && (
          <CommercialBreakScreen
            commercialIndex={roomState.currentCommercialIndex ?? 0}
            nextCategoryTitle={currentRevealCategory.title}
            nextCategoryIndex={roomState.currentRevealCategoryIndex}
            totalCategories={categories.length}
            isHost={participant.isHost}
            onResume={handleResumeFromCommercial}
          />
        )}

        {roomState.phase === 'FINISHED' && (
          <FinalPodium
            categories={categories}
            winners={roomState.winners}
            isHost={participant.isHost}
            onRestart={handleRestart}
            roomState={roomState}
            participants={participants}
          />
        )}
      </main>

      {/* Live Reactions Floating Bar */}
      <ReactionsBar senderName={participant.name} />

      {/* Footer */}
      <footer className="border-t-2 border-dashed border-neutral-300 py-3 text-center font-mono text-[11px] text-neutral-500">
        MELHORES DO ANO FAT FAMILY 🏆 • VOTAÇÃO & APURAÇÃO
      </footer>
    </div>
  );
}

export default App;
