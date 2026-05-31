export interface Team {
  name: string;
  shortName: string;
  logoUrl?: string;
  color: string; // Tailwind hex or class for aesthetic emblems
}

export interface MatchEvent {
  id: string;
  minute: number;
  type: 'goal' | 'card-yellow' | 'card-red' | 'substitution';
  team: 'home' | 'away';
  detail: string;
  playerPrimary: string;
  playerSecondary?: string;
}

export interface Player {
  name: string;
  number: number;
  position: 'GK' | 'DEF' | 'MID' | 'FWD';
}

export interface Lineup {
  startingXI: Player[];
  bench: Player[];
}

export interface MatchStats {
  possession: { home: number; away: number };
  shotsOnTarget: { home: number; away: number };
  totalShots: { home: number; away: number };
  corners: { home: number; away: number };
  fouls: { home: number; away: number };
  offsides: { home: number; away: number };
}

export interface StreamLink {
  id: string;
  label: string;
  url: string;
  quality: 'FHD' | 'HD' | 'SD';
  language: string;
}

export interface Match {
  id: string;
  leagueId: string;
  leagueName: string;
  leagueLogo: string; // short abbreviation or country code
  homeTeam: Team;
  awayTeam: Team;
  status: 'live' | 'scheduled' | 'finished';
  score: { home: number; away: number };
  minute: number; // 0 for scheduled, current minute for live, 90 for finished
  startTime: string; // ISO or human readable like "19:42"
  date: string; // "YYYY-MM-DD"
  events: MatchEvent[];
  stats: MatchStats;
  lineups: {
    home: Lineup;
    away: Lineup;
  };
  streams: StreamLink[];
}

export interface League {
  id: string;
  name: string;
  logo: string;
  country: string;
}
