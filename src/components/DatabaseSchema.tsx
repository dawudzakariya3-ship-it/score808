import React, { useState } from 'react';
import { Database, Table2, Key, Info, Copy } from 'lucide-react';

export default function DatabaseSchema() {
  const [copied, setCopied] = useState(false);

  const sqlSchema = `--- PostgreSQL Live Football ScoreAggregator Database Schema ---

-- 1. Leagues / Competitions
CREATE TABLE leagues (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL,
    logo_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Teams
CREATE TABLE teams (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    short_name VARCHAR(10) NOT NULL,
    logo_url VARCHAR(255),
    primary_color VARCHAR(20) DEFAULT '#ffffff',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Users Table (Favorites, Notifications)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(100),
    preferred_timezone VARCHAR(50) DEFAULT 'UTC',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Matches
CREATE TABLE matches (
    id SERIAL PRIMARY KEY,
    league_id VARCHAR(50) REFERENCES leagues(id) ON DELETE CASCADE,
    home_team_id INT REFERENCES teams(id) ON DELETE CASCADE,
    away_team_id INT REFERENCES teams(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled', -- 'scheduled', 'live', 'finished', 'postponed'
    home_score INT DEFAULT 0,
    away_score INT DEFAULT 0,
    current_minute INT DEFAULT 0,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Live Match Events (goals, cards, substitutions, VAR etc.)
CREATE TABLE live_events (
    id SERIAL PRIMARY KEY,
    match_id INT REFERENCES matches(id) ON DELETE CASCADE,
    minute INT NOT NULL,
    type VARCHAR(30) NOT NULL, -- 'goal', 'card-yellow', 'card-red', 'substitution', 'var'
    acting_team VARCHAR(10) CHECK (acting_team IN ('home', 'away')),
    player_primary VARCHAR(150) NOT NULL,
    player_secondary VARCHAR(150),
    detail TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Live Stream Links
CREATE TABLE live_streams (
    id SERIAL PRIMARY KEY,
    match_id INT REFERENCES matches(id) ON DELETE CASCADE,
    label VARCHAR(100) NOT NULL, -- e.g., 'BeIN Sports English'
    stream_url VARCHAR(500) NOT NULL,
    quality VARCHAR(10) DEFAULT 'HD', -- 'SD', 'HD', 'FHD'
    language VARCHAR(50) DEFAULT 'English',
    is_active BOOLEAN DEFAULT TRUE,
    clicks_count INT DEFAULT 0
);

-- 7. User Favorite Leagues (Many-to-Many Join)
CREATE TABLE user_favorite_leagues (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    league_id VARCHAR(50) REFERENCES leagues(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, league_id)
);

-- -------------------------------------------------------------
-- PERFORMANCE QUERY OPTIMIZATION INDEXES
-- -------------------------------------------------------------

-- Core Index: Query active/live matches quickly (for frontpage live ticker)
CREATE INDEX idx_matches_current_active 
ON matches (status, start_time) 
WHERE status = 'live';

-- Core Index: Query upcoming fixtures for a specific date group
CREATE INDEX idx_matches_date_lookup 
ON matches (date, status);

-- Foreign Key tracking indexes to optimize joins
CREATE INDEX idx_matches_league_id ON matches(league_id);
CREATE INDEX idx_live_events_match_id ON live_events(match_id, minute DESC);
CREATE INDEX idx_live_streams_match_id ON live_streams(match_id) WHERE is_active = TRUE;
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 text-slate-300" id="schema-root">
      {/* Postgres Architecture Card */}
      <div className="bg-[#16161a] border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden" id="schema-header-card">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-violet-500/10 rounded-lg text-violet-400">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white tracking-tight">PostgreSQL Relational Schema</h2>
            <p className="text-sm text-slate-400 font-sans mt-0.5">Optimized relational data tables with indexing structures designed for high-concurrency match-days.</p>
          </div>
        </div>
      </div>

      {/* Index Optimization Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="indexes-cards">
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 flex gap-3">
          <Info className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-white">Partial Status Indexes</h4>
            <p className="text-xs text-slate-400 mt-1">
              By adding a partial index (<code className="text-violet-300">WHERE status = 'live'</code>), we avoid sequential scans on completed or scheduled games, which are the overwhelming majority of historic data. Holds sub-millisecond querying time.
            </p>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 flex gap-3">
          <Table2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-white">Event Stream Joins</h4>
            <p className="text-xs text-slate-400 mt-1">
              Live events are sorted using combined <code className="text-emerald-300">match_id + minute DESC</code> indexes to allow real-time feed updates without sorting high-volume row structures dynamically.
            </p>
          </div>
        </div>
      </div>

      {/* Code Container */}
      <div className="bg-[#1c1c24] border border-slate-800 rounded-xl overflow-hidden shadow-2xl" id="sql-schema-container">
        <div className="bg-[#24242e] px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-violet-500" />
            <span className="w-3 h-3 rounded-full bg-indigo-500" />
            <span className="w-3 h-3 rounded-full bg-pink-500" />
            <span className="ml-2 text-xs font-mono text-slate-300">live-sports-scores-schema.sql</span>
          </div>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 font-sans px-2.5 py-1 rounded cursor-pointer"
            id="btn-copy-sql"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? 'Copied' : 'Copy SQL'}
          </button>
        </div>
        <div className="p-4 overflow-x-auto text-xs font-mono text-purple-300/90 leading-relaxed bg-[#14141a]">
          <pre className="whitespace-pre">{sqlSchema}</pre>
        </div>
      </div>
    </div>
  );
}
