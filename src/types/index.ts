export interface Nominee {
  id: string;
  name: string;
  role?: string;
  image?: string;   // Image URL or local path (e.g. /photos/nome.jpg or https://...)
  avatar?: string;  // Fallback image/avatar
  badge?: string;
  quote?: string;
}

export interface Category {
  id: string;
  title: string;
  subtitle?: string;
  tag?: string;
  image?: string;
  accentColor?: string;
  nominees: Nominee[];
}

export interface Participant {
  id: string;
  name: string;
  avatar: string;
  isHost: boolean;
  joinedAt: number;
  peerId?: string;
}

export type CeremonyPhase = 
  | 'LOBBY'            // Waiting for participants to join
  | 'VOTING'           // Category by category voting rounds (NO results shown yet)
  | 'VOTING_COMPLETE'  // All votes submitted, ready to start the Grand Reveal Show
  | 'REVEAL_SUSPENSE'  // Drumroll & dramatic suspense for current reveal category
  | 'REVEAL_COUNTING'  // Point-by-point vote counting with dramatic sound
  | 'REVEAL_PODIUM'    // 3rd, 2nd, 1st place podium display for current category
  | 'REVEAL_COMMERCIAL' // Commercial break after every 2 categories
  | 'FINISHED';        // All categories revealed, final grand poster

export interface VoteRecord {
  voterId: string;
  voterName: string;
  nomineeId: string;
  timestamp: number;
}

export interface RoomState {
  roomId: string;
  phase: CeremonyPhase;
  currentVotingCategoryIndex: number;
  currentRevealCategoryIndex: number;
  revealCountdown: number;
  currentCommercialIndex?: number;
  // Authoritative participant list synced across all 10+ devices
  participants?: Participant[];
  // Category ID -> Array of votes
  votes: Record<string, VoteRecord[]>;
  // Category ID -> Winner Nominee ID
  winners: Record<string, string>;
  createdAt: number;
  version?: number;
  updatedAt?: number;
}
