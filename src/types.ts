export type WrestlerTier = 'Main Eventer' | 'Upper Mid-Card' | 'Mid-Card' | 'Rising Star' | 'Tag Specialist' | 'Lower Card';

export type WrestlerStatus = 'Active' | 'Hot' | 'Cold' | 'Injured';

export interface WrestlerStats {
  power: number;
  agility: number;
  technique: number;
  charisma: number;
  stamina: number;
}

export interface Wrestler {
  id: string;
  name: string;
  nickname: string;
  tier: WrestlerTier;
  rating: number; // max 100
  cost: number; // e.g. 1500000
  stats: WrestlerStats;
  seasonPoints: number;
  weeklyPoints: number;
  priceChange: number; // positive or negative
  status: WrestlerStatus;
  avatarInitials: string;
  colorTheme: 'red' | 'blue' | 'green' | 'orange' | 'purple' | 'slate';
  record: { wins: number; losses: number };
  gender: 'male' | 'female';
}

export interface UserAccount {
  username: string;
  stableName: string;
  stable: UserStable;
}

export interface UserStable {
  name: string;
  managerName: string;
  wrestlerIds: string[]; // exactly up to 10
  captainId: string | null; // earns 2x points
  budget: number; // default $12,450,000 max salary cap
  totalPoints: number;
  wildcardAvailable: boolean;
  wildcardActive: boolean;
  freeTransfers: number;
}

export interface MatchType {
  id: string;
  name: string;
  description: string;
  modifierStat: keyof WrestlerStats;
  excitementMultiplier: number;
  badgeColor: string;
}

export interface MatchEventLog {
  id: string;
  timestamp: string; // e.g. "[01:12]"
  text: string;
  type: 'roll' | 'skill' | 'modifier' | 'finisher' | 'drama' | 'pinfall';
  colorClass: string;
}

export interface SimulatedMatch {
  id: string;
  week: number;
  matchType: MatchType;
  userWrestler: Wrestler;
  opponentWrestler: Wrestler;
  userRoll: number;
  opponentRoll: number;
  userTotalScore: number;
  opponentTotalScore: number;
  winnerId: string;
  pointsEarned: number;
  log: MatchEventLog[];
  isCaptain: boolean;
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  rankChange: number; // positive = up, negative = down, 0 = same
  managerName: string;
  stableName: string;
  totalPoints: number;
  teamStrength: number;
  teamValue: number;
  isUser: boolean;
}

export interface CareerEventLog {
  week: number;
  title: string;
  description: string;
  outcomeType: 'win' | 'loss' | 'title' | 'injury' | 'rivalry' | 'training' | 'promo';
  ratingChange?: number;
}

export interface CareerSimState {
  inProgress: boolean;
  completed: boolean;
  currentWeek: number; // 1 to 52
  wrestlerId: string | null;
  wins: number;
  losses: number;
  titlesHeld: string[];
  rivalName: string | null;
  injuryWeeks: number;
  logs: CareerEventLog[];
  autoPlay: boolean;
  speedMs: number; // 150ms for ~2-3 min 52 week simulation
}

export interface NewsArticle {
  id: string;
  text: string;
  category: 'breaking' | 'market' | 'injury' | 'match' | 'rank';
}

export type NavigationTab = 'stable' | 'market' | 'simulation' | 'standings' | 'career';
