import { joinRoom, selfId } from 'trystero/torrent';
import { RoomState, Participant, VoteRecord } from '../types';

export const APP_ID = 'melhores-do-ano-2026-v1';

export class RealtimeManager {
  private room: ReturnType<typeof joinRoom> | null = null;
  private broadcastChannel: BroadcastChannel | null = null;

  // Actions
  private sendStateAction: ((data: RoomState) => void) | null = null;
  private sendJoinAction: ((data: Participant) => void) | null = null;
  private sendVoteAction: ((data: { categoryId: string; vote: VoteRecord }) => void) | null = null;
  private sendReactionAction: ((data: { emoji: string; sender: string }) => void) | null = null;

  // Listeners
  private onStateUpdateCb: ((state: RoomState) => void) | null = null;
  private onParticipantJoinCb: ((participant: Participant) => void) | null = null;
  private onParticipantLeaveCb: ((peerId: string) => void) | null = null;
  private onVoteReceivedCb: ((data: { categoryId: string; vote: VoteRecord }) => void) | null = null;
  private onReactionCb: ((data: { emoji: string; sender: string }) => void) | null = null;

  init(roomId: string, _isHost: boolean, myProfile: Participant) {
    // 1. Setup Local BroadcastChannel (immediate same-device multi-tab sync)
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel(`mda_${roomId}`);
        this.broadcastChannel.onmessage = (event) => {
          const { type, payload } = event.data || {};
          if (type === 'STATE' && this.onStateUpdateCb) {
            this.onStateUpdateCb(payload);
          } else if (type === 'JOIN' && this.onParticipantJoinCb) {
            this.onParticipantJoinCb(payload);
          } else if (type === 'VOTE' && this.onVoteReceivedCb) {
            this.onVoteReceivedCb(payload);
          } else if (type === 'REACTION' && this.onReactionCb) {
            this.onReactionCb(payload);
          }
        };
      } catch (err) {
        console.warn('BroadcastChannel error:', err);
      }
    }

    // 2. Setup Trystero WebRTC Room Mesh
    try {
      this.room = joinRoom({ appId: APP_ID }, roomId);

      // Register Trystero Actions
      const [sendState, onState] = this.room.makeAction<any>('state');
      this.sendStateAction = sendState;
      onState((data: RoomState) => {
        if (this.onStateUpdateCb) {
          this.onStateUpdateCb(data);
        }
      });

      const [sendJoin, onJoin] = this.room.makeAction<any>('join');
      this.sendJoinAction = sendJoin;
      onJoin((data: Participant) => {
        if (this.onParticipantJoinCb) {
          this.onParticipantJoinCb(data);
        }
      });

      const [sendVote, onVote] = this.room.makeAction<any>('vote');
      this.sendVoteAction = sendVote;
      onVote((data: { categoryId: string; vote: VoteRecord }) => {
        if (this.onVoteReceivedCb) {
          this.onVoteReceivedCb(data);
        }
      });

      const [sendReaction, onReaction] = this.room.makeAction<any>('reaction');
      this.sendReactionAction = sendReaction;
      onReaction((data: { emoji: string; sender: string }) => {
        if (this.onReactionCb) {
          this.onReactionCb(data);
        }
      });

      // Peer connections
      this.room.onPeerJoin((peerId) => {
        console.log('Peer connected over WebRTC:', peerId);
        // Announce ourselves to newly joined peer
        if (this.sendJoinAction) {
          this.sendJoinAction(myProfile);
        }
      });

      this.room.onPeerLeave((peerId) => {
        console.log('Peer disconnected:', peerId);
        if (this.onParticipantLeaveCb) {
          this.onParticipantLeaveCb(peerId);
        }
      });

      // Announce profile immediately
      setTimeout(() => {
        if (this.sendJoinAction) {
          this.sendJoinAction(myProfile);
        }
        this.broadcastChannel?.postMessage({ type: 'JOIN', payload: myProfile });
      }, 500);

    } catch (err) {
      console.warn('Trystero WebRTC initialization note:', err);
    }
  }

  getSelfId(): string {
    return selfId;
  }

  // Emitter methods
  broadcastState(state: RoomState) {
    if (this.sendStateAction) {
      this.sendStateAction(state);
    }
    this.broadcastChannel?.postMessage({ type: 'STATE', payload: state });
  }

  broadcastJoin(profile: Participant) {
    if (this.sendJoinAction) {
      this.sendJoinAction(profile);
    }
    this.broadcastChannel?.postMessage({ type: 'JOIN', payload: profile });
  }

  castVote(categoryId: string, vote: VoteRecord) {
    if (this.sendVoteAction) {
      this.sendVoteAction({ categoryId, vote });
    }
    this.broadcastChannel?.postMessage({ type: 'VOTE', payload: { categoryId, vote } });
  }

  sendReaction(emoji: string, sender: string) {
    if (this.sendReactionAction) {
      this.sendReactionAction({ emoji, sender });
    }
    this.broadcastChannel?.postMessage({ type: 'REACTION', payload: { emoji, sender } });
  }

  // Listener subscriptions
  onStateUpdate(cb: (state: RoomState) => void) {
    this.onStateUpdateCb = cb;
  }

  onParticipantJoin(cb: (p: Participant) => void) {
    this.onParticipantJoinCb = cb;
  }

  onParticipantLeave(cb: (peerId: string) => void) {
    this.onParticipantLeaveCb = cb;
  }

  onVoteReceived(cb: (data: { categoryId: string; vote: VoteRecord }) => void) {
    this.onVoteReceivedCb = cb;
  }

  onReaction(cb: (data: { emoji: string; sender: string }) => void) {
    this.onReactionCb = cb;
  }

  leave() {
    if (this.room) {
      this.room.leave();
      this.room = null;
    }
    if (this.broadcastChannel) {
      this.broadcastChannel.close();
      this.broadcastChannel = null;
    }
  }
}

export const realtime = new RealtimeManager();
