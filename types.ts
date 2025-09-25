export interface Member {
  id: number;
  name: string;
}

export interface Match {
  team1: [string, string];
  team2: [string, string];
  score1: number | null;
  score2: number | null;
  confirmed: boolean;
}

export type Schedule = Match[];

export interface PlayerStats {
  rank: number;
  name: string;
  points: number;
  pf: number; // Points For
  pa: number; // Points Against
  pd: number; // Point Difference
  mp: number; // Matches Played
}

export interface ScheduleHistoryEntry {
  week: number;
  schedule: Schedule;
  players: string[];
  playerNumbers: Map<string, number> | null;
}