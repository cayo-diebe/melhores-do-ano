import { useState, useEffect, useRef } from 'react';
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
import { Trophy, Users } from 'lucide-react';

const categories: Category[] = categoriesData as Category[];
const DEFAULT_HOST_PASSWORD = '123456';

export function App() {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [roomId, setRoomId] = useState<string>('');
  const [participants, setParticipants] = useState<Participant[]>([]);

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
  });

  const stateRef = useRef(roomState);
  stateRef.current = roomState;

  const participantRef = useRef(participant);
  participantRef.current = participant;

  // Extract initial room from URL hash if available
  const [initialRoomFromHash, setInitialRoomFromHash] = useState<string>('');

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#room=')) {
      const code = hash.replace('#room=', '').trim();
      if (code) {
        setInitialRoomFromHash(code.toUpperCase());
      }
    }
  }, []);

  // Update room hash in URL when room is joined
  useEffect(() => {
    if (roomId) {
      window.location.hash = `#room=${roomId}`;
    }
  }, [roomId]);

  // Setup Realtime listeners
  useEffect(() => {
    if (!roomId || !participant) return;

    realtime.init(roomId, participant.isHost, participant);

    // Listen for state updates from Host
    realtime.onStateUpdate((newState) => {
      setRoomState(newState);
      if (newState.participants && newState.participants.length > 0) {
        setParticipants(newState.participants);
      }
    });

    // Listen for participant joins
    realtime.onParticipantJoin((newParticipant) => {
      if (participantRef.current?.isHost) {
        setRoomState((prevState) => {
          const currentList = prevState.participants || [];
          if (currentList.some((p) => p.id === newParticipant.id)) {
            realtime.broadcastState(prevState);
            return prevState;
          }
          const updatedList = [...currentList, newParticipant];
          setParticipants(updatedList);
          const updatedState = {
            ...prevState,
            participants: updatedList,
          };
          realtime.broadcastState(updatedState);
          return updatedState;
        });
      } else {
        setParticipants((prev) => {
          if (prev.some((p) => p.id === newParticipant.id)) return prev;
          return [...prev, newParticipant];
        });
      }
    });

    // Listen for participant leaves
    realtime.onParticipantLeave((peerId) => {
      setParticipants((prev) => prev.filter((p) => p.id !== peerId));
      if (participantRef.current?.isHost) {
        setRoomState((prevState) => {
          const updatedList = (prevState.participants || []).filter((p) => p.id !== peerId);
          const updated = { ...prevState, participants: updatedList };
          realtime.broadcastState(updated);
          return updated;
        });
      }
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
        };

        realtime.broadcastState(updatedState);
        return updatedState;
      });
    });

    return () => {
      realtime.leave();
    };
  }, [roomId, participant]);

  // Host Heartbeat: guarantees all 10+ devices stay in continuous sync
  useEffect(() => {
    if (!participant?.isHost || !roomId) return;

    const interval = setInterval(() => {
      if (stateRef.current && stateRef.current.roomId) {
        realtime.broadcastState(stateRef.current);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [participant?.isHost, roomId]);

  // Re-sync on phone wake / tab visibility return
  useEffect(() => {
    if (!participant || !roomId) return;

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        if (!participant.isHost) {
          realtime.broadcastJoin(participant);
        } else if (stateRef.current) {
          realtime.broadcastState(stateRef.current);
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
    };

    setRoomId(newRoomCode);
    setParticipant(hostProfile);
    setParticipants([hostProfile]);
    setRoomState(initialRoomState);

    return true;
  };

  // Voter Action: Join Room
  const handleJoinRoom = (code: string, voterName: string, avatar: string): boolean => {
    if (!code) return false;

    const voterProfile: Participant = {
      id: 'voter_' + Math.random().toString(36).substring(2, 9),
      name: voterName,
      avatar,
      isHost: false,
      joinedAt: Date.now(),
    };

    setRoomId(code);
    setParticipant(voterProfile);
    setParticipants((prev) => [...prev, voterProfile]);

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
        const updated = { ...prevState, participants: updatedList };
        realtime.broadcastState(updated);
        return updated;
      });
      return updatedList;
    });
  };

  // Host Action: Start Ceremony (transition from LOBBY to VOTING)
  const handleStartCeremony = () => {
    if (!participant?.isHost) return;

    const updated: RoomState = {
      ...roomState,
      phase: 'VOTING',
      currentVotingCategoryIndex: 0,
    };
    setRoomState(updated);
    realtime.broadcastState(updated);
  };

  // Voter Action: Cast Vote
  const handleVote = (nomineeId: string) => {
    if (!participant) return;

    const currentCat = categories[roomState.currentVotingCategoryIndex];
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
        const updated = {
          ...prev,
          votes: {
            ...prev.votes,
            [currentCat.id]: [...catVotes, vote],
          },
        };
        realtime.broadcastState(updated);
        return updated;
      });
    }
  };

  // Host Action: Advance voting turn (next category or complete voting)
  const handleAdvanceVotingTurn = () => {
    if (!participant?.isHost) return;

    const nextVotingIdx = roomState.currentVotingCategoryIndex + 1;

    if (nextVotingIdx >= categories.length) {
      // All categories voted on! Move to VOTING_COMPLETE
      // Also pre-calculate winners for the podiums
      const calculatedWinners: Record<string, string> = {};
      categories.forEach((cat) => {
        const catVotes = roomState.votes[cat.id] || [];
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
        ...roomState,
        phase: 'VOTING_COMPLETE',
        winners: calculatedWinners,
      };
      setRoomState(completeState);
      realtime.broadcastState(completeState);
    } else {
      // Advance to next voting category
      const nextTurnState: RoomState = {
        ...roomState,
        currentVotingCategoryIndex: nextVotingIdx,
      };
      setRoomState(nextTurnState);
      realtime.broadcastState(nextTurnState);
    }
  };

  // Host Action: Start Reveal Show (from VOTING_COMPLETE)
  const handleStartRevealShow = () => {
    if (!participant?.isHost) return;

    const revealState: RoomState = {
      ...roomState,
      phase: 'REVEAL_SUSPENSE',
      currentRevealCategoryIndex: 0,
    };
    setRoomState(revealState);
    realtime.broadcastState(revealState);
  };

  // Host Action: Advance Reveal Show Category
  const handleNextRevealCategory = () => {
    if (!participant?.isHost) return;

    const currentIdx = roomState.currentRevealCategoryIndex;
    const nextRevealIdx = currentIdx + 1;

    if (nextRevealIdx >= categories.length) {
      // All reveals complete! Show Final Grand Podium
      const finishedState: RoomState = {
        ...roomState,
        phase: 'FINISHED',
      };
      setRoomState(finishedState);
      realtime.broadcastState(finishedState);
    } else if ((currentIdx + 1) % 2 === 0) {
      // A cada 2 revelações, ativa o intervalo comercial sincronizado!
      const commercialIdx = Math.floor(currentIdx / 2);
      const commercialState: RoomState = {
        ...roomState,
        phase: 'REVEAL_COMMERCIAL',
        currentCommercialIndex: commercialIdx,
        currentRevealCategoryIndex: nextRevealIdx,
      };
      setRoomState(commercialState);
      realtime.broadcastState(commercialState);
    } else {
      // Advance to next reveal category
      const nextCatRevealState: RoomState = {
        ...roomState,
        phase: 'REVEAL_SUSPENSE',
        currentRevealCategoryIndex: nextRevealIdx,
      };
      setRoomState(nextCatRevealState);
      realtime.broadcastState(nextCatRevealState);
    }
  };

  // Host Action: Resume Reveal Show after Commercial Break
  const handleResumeFromCommercial = () => {
    if (!participant?.isHost) return;

    const resumeState: RoomState = {
      ...roomState,
      phase: 'REVEAL_SUSPENSE',
    };
    setRoomState(resumeState);
    realtime.broadcastState(resumeState);
  };

  // Host Action: Restart Everything
  const handleRestart = () => {
    if (!participant?.isHost) return;
    const resetState: RoomState = {
      ...roomState,
      phase: 'LOBBY',
      currentVotingCategoryIndex: 0,
      currentRevealCategoryIndex: 0,
      revealCountdown: 3,
      votes: {},
      winners: {},
    };
    setRoomState(resetState);
    realtime.broadcastState(resetState);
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
      <header className="border-b-3 border-black bg-white/95 backdrop-blur-md px-4 py-3 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#E6FF00] border-2 border-black shadow-brutal-sm">
              <Trophy className="w-5 h-5 text-black" />
            </div>
            <div>
              <span className="font-display font-black text-base md:text-lg tracking-normal leading-snug block">
                MELHORES DO ANO FAT FAMILY
              </span>
              <span className="font-mono text-[10px] text-neutral-500 uppercase font-bold tracking-wider">
                Sala #{roomId} • {participant.isHost ? 'Host / Apresentador' : 'Votante'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-[#EFE9DF] border border-black px-2.5 py-1 text-xs font-mono font-bold">
              <Users className="w-3.5 h-3.5" />
              <span>{participants.length}/10</span>
            </div>

            <div className="flex items-center gap-1.5 bg-white border border-black px-2.5 py-1">
              <img
                src={participant.avatar}
                alt={participant.name}
                className="w-5 h-5 rounded-full border border-black"
              />
              <span className="font-display font-bold text-xs truncate max-w-[100px]">
                {participant.name}
              </span>
            </div>
          </div>
        </div>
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
