import { joinRoom, selfId } from 'trystero/nostr';
import { RoomState, Participant, VoteRecord } from '../types';

export const APP_ID = 'melhores-do-ano-2026-v1';

const NOSTR_RELAYS = [
  'wss://relay.damus.io',
  'wss://nos.lol',
  'wss://relay.primal.net',
  'wss://nostr.mom',
  'wss://yabu.me/v2',
];

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
  { urls: 'stun:global.stun.twilio.com:3478' },
  { urls: 'stun:stun.services.mozilla.com' },
];

export class RealtimeManager {
  private room: ReturnType<typeof joinRoom> | null = null;
  private broadcastChannel: BroadcastChannel | null = null;
  private isHost: boolean = false;
  private myProfile: Participant | null = null;
  private latestState: RoomState | null = null;

  // Actions
  private sendStateAction: ((data: RoomState, target?: string) => void) | null = null;
  private sendJoinAction: ((data: Participant, target?: string) => void) | null = null;
  private sendVoteAction: ((data: { categoryId: string; vote: VoteRecord }) => void) | null = null;
  private sendReactionAction: ((data: { emoji: string; sender: string }) => void) | null = null;
  private sendSyncReqAction: ((data: { voterId: string }, target?: string) => void) | null = null;

  // Listeners
  private onStateUpdateCb: ((state: RoomState) => void) | null = null;
  private onParticipantJoinCb: ((participant: Participant) => void) | null = null;
  private onParticipantLeaveCb: ((peerId: string) => void) | null = null;
  private onVoteReceivedCb: ((data: { categoryId: string; vote: VoteRecord }) => void) | null = null;
  private onReactionCb: ((data: { emoji: string; sender: string }) => void) | null = null;
  private onSyncRequestCb: ((data: { voterId: string; peerId?: string }) => void) | null = null;
  private onPeersChangeCb: ((count: number) => void) | null = null;
  private peerPollInterval: any = null;

  init(roomId: string, isHost: boolean, myProfile: Participant) {
    this.isHost = isHost;
    this.myProfile = { ...myProfile, peerId: selfId };

    // 1. Setup Local BroadcastChannel (immediate same-device multi-tab sync)
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        if (this.broadcastChannel) {
          this.broadcastChannel.close();
        }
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
          } else if (type === 'SYNC_REQ' && this.isHost && this.latestState && this.sendStateAction) {
            this.broadcastChannel?.postMessage({ type: 'STATE', payload: this.latestState });
          }
        };
      } catch (err) {
        console.warn('BroadcastChannel error:', err);
      }
    }

    // 2. Setup Trystero Nostr WebRTC Mesh
    try {
      if (this.room) {
        this.room.leave();
      }

      this.room = joinRoom(
        {
          appId: APP_ID,
          relayUrls: NOSTR_RELAYS,
          rtcConfig: {
            iceServers: ICE_SERVERS,
          },
        },
        roomId
      );

      // Register Actions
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

      const [sendSyncReq, onSyncReq] = this.room.makeAction<any>('sync_req');
      this.sendSyncReqAction = sendSyncReq;
      onSyncReq((data: { voterId: string }, peerId: string) => {
        if (this.onSyncRequestCb) {
          this.onSyncRequestCb({ ...data, peerId });
        }
        // If Host, immediately respond with current state directly to requesting peer
        if (this.isHost && this.latestState && this.sendStateAction) {
          this.sendStateAction(this.latestState, peerId);
        }
      });

      // Peer Connection Lifecycle
      this.room.onPeerJoin((peerId) => {
        console.log(`[P2P] Peer connected: ${peerId}`);
        this.notifyPeersChange();

        // 1. Announce own identity to the newly connected peer
        if (this.sendJoinAction && this.myProfile) {
          this.sendJoinAction(this.myProfile, peerId);
        }

        // 2. If Host, instantly dispatch current authoritative state to the newly connected peer
        if (this.isHost && this.latestState && this.sendStateAction) {
          console.log(`[P2P Host] Transmitting current state directly to joined peer ${peerId}`);
          this.sendStateAction(this.latestState, peerId);
        }

        // 3. If Voter, actively ask for the room state to catch up immediately
        if (!this.isHost && this.sendSyncReqAction && this.myProfile) {
          console.log(`[P2P Voter] Requesting state synchronization from ${peerId}`);
          this.sendSyncReqAction({ voterId: this.myProfile.id }, peerId);
        }
      });

      this.room.onPeerLeave((peerId) => {
        console.log(`[P2P] Peer disconnected: ${peerId}`);
        this.notifyPeersChange();
        if (this.onParticipantLeaveCb) {
          this.onParticipantLeaveCb(peerId);
        }
      });

      // Repeated initial presence broadcast
      const announcePresence = () => {
        if (this.sendJoinAction && this.myProfile) {
          this.sendJoinAction(this.myProfile);
        }
        this.broadcastChannel?.postMessage({ type: 'JOIN', payload: this.myProfile });
      };

      // Announce right away and again after 1s & 2.5s to ensure discovery
      setTimeout(announcePresence, 300);
      setTimeout(announcePresence, 1200);
      setTimeout(announcePresence, 2500);

      // Continuous peer status checker
      if (this.peerPollInterval) {
        clearInterval(this.peerPollInterval);
      }
      this.peerPollInterval = setInterval(() => {
        this.notifyPeersChange();
      }, 1000);

      // If voter, trigger sync request
      if (!this.isHost) {
        setTimeout(() => this.requestSync(), 600);
        setTimeout(() => this.requestSync(), 2000);
      }

    } catch (err) {
      console.warn('Realtime WebRTC initialization error:', err);
    }
  }

  setHost(isHost: boolean) {
    this.isHost = isHost;
  }

  setLatestState(state: RoomState) {
    this.latestState = state;
  }

  getSelfId(): string {
    return selfId;
  }

  getConnectedPeersCount(): number {
    if (!this.room) return 0;
    try {
      const peers = this.room.getPeers();
      return Object.keys(peers).length;
    } catch {
      return 0;
    }
  }

  private notifyPeersChange() {
    if (this.onPeersChangeCb) {
      this.onPeersChangeCb(this.getConnectedPeersCount());
    }
  }

  // Emitter methods
  broadcastState(state: RoomState) {
    this.latestState = state;
    if (this.sendStateAction) {
      this.sendStateAction(state);
    }
    this.broadcastChannel?.postMessage({ type: 'STATE', payload: state });
  }

  // Burst broadcast to overcome transient mobile packet loss during phase/turn transitions
  burstBroadcastState(state: RoomState) {
    this.broadcastState(state);
    // Burst retries over the next 1.2 seconds
    setTimeout(() => this.broadcastState(state), 200);
    setTimeout(() => this.broadcastState(state), 550);
    setTimeout(() => this.broadcastState(state), 1100);
  }

  broadcastJoin(profile: Participant) {
    this.myProfile = { ...profile, peerId: selfId };
    if (this.sendJoinAction) {
      this.sendJoinAction(this.myProfile);
    }
    this.broadcastChannel?.postMessage({ type: 'JOIN', payload: this.myProfile });
  }

  requestSync() {
    if (this.myProfile && this.sendSyncReqAction) {
      this.sendSyncReqAction({ voterId: this.myProfile.id });
    }
    this.broadcastChannel?.postMessage({
      type: 'SYNC_REQ',
      payload: { voterId: this.myProfile?.id },
    });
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

  onSyncRequest(cb: (data: { voterId: string; peerId?: string }) => void) {
    this.onSyncRequestCb = cb;
  }

  onPeersChange(cb: (count: number) => void) {
    this.onPeersChangeCb = cb;
  }

  leave() {
    if (this.peerPollInterval) {
      clearInterval(this.peerPollInterval);
      this.peerPollInterval = null;
    }
    if (this.room) {
      try {
        this.room.leave();
      } catch (e) {
        console.warn('Error leaving room:', e);
      }
      this.room = null;
    }
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.close();
      } catch (e) {
        console.warn('Error closing broadcast channel:', e);
      }
      this.broadcastChannel = null;
    }
  }
}

export const realtime = new RealtimeManager();
