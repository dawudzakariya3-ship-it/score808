import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Search, 
  Calendar, 
  Radio, 
  Play, 
  Tv, 
  Clock, 
  ExternalLink, 
  Activity, 
  Users, 
  Heart,
  AlertCircle,
  Database,
  Zap,
  BookOpen,
  ArrowRight,
  Sparkles,
  Volume2,
  VolumeX,
  PlusCircle,
  CheckCircle,
  X,
  ChevronRight,
  Info
} from 'lucide-react';
import { Match, MatchEvent, Player, League } from './types';
import TechDocs from './components/TechDocs';
import DatabaseSchema from './components/DatabaseSchema';

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'fixtures' | 'apis' | 'db'>('fixtures');
  
  // Real-time matches loaded from SSE / REST
  const [matches, setMatches] = useState<Match[]>([]);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLeagueId, setSelectedLeagueId] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState('2026-05-31');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'upcoming' | 'finished'>('all');
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Active match detail modal or right side panel
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  
  // Simulated streaming
  const [isStreaming, setIsStreaming] = useState(false);
  const [audioMuted, setAudioMuted] = useState(true);
  const [simulatedVideoState, setSimulatedVideoState] = useState<'playing' | 'paused' | 'goal'>('playing');

  // Custom match modal
  const [showAddMatchModal, setShowAddMatchModal] = useState(false);
  const [newHomeTeam, setNewHomeTeam] = useState('');
  const [newAwayTeam, setNewAwayTeam] = useState('');
  const [newLeague, setNewLeague] = useState('pl');

  // Load static or live data
  useEffect(() => {
    // Fetch initial list of matches/leagues
    fetch('/api/leagues')
      .then(res => res.json())
      .then((data: League[]) => setLeagues(data))
      .catch(err => console.log('Error fetching leagues', err));

    // Connect to Server-Sent Match Ticker
    const eventSource = new EventSource('/api/matches/live');

    eventSource.onopen = () => {
      console.log('--- Real-Time Score808 Matches Feed Connected ✅ ---');
    };

    eventSource.onmessage = (event) => {
      try {
        const liveData = JSON.parse(event.data) as Match[];
        setMatches(liveData);
        // If a match is currently selected, keep its details updated instantly in real-time
        if (selectedMatch) {
          const currentMatch = liveData.find(m => m.id === selectedMatch.id);
          if (currentMatch) {
            setSelectedMatch(currentMatch);
          }
        }
      } catch (err) {
        console.error('Error parsing SSE scores data:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.warn('SSE feed dropped, reverting to polling fallback...', err);
      // Fallback fallback polling
      const poll = setInterval(() => {
        fetch('/api/matches')
          .then(res => res.json())
          .then((data: Match[]) => setMatches(data));
      }, 5000);

      return () => {
        clearInterval(poll);
        eventSource.close();
      };
    };

    return () => {
      eventSource.close();
    };
  }, [selectedMatch?.id]);

  // Handle forcing a goal on demand across any active game
  const triggerInstantGoal = (matchId: string) => {
    // Call server API or just increment locally
    const teamToScore = Math.random() > 0.5 ? 'home' : 'away';
    setMatches(prevMatches => {
      const updated = prevMatches.map(m => {
        if (m.id === matchId) {
          const isHome = teamToScore === 'home';
          const newHomeScore = isHome ? m.score.home + 1 : m.score.home;
          const newAwayScore = !isHome ? m.score.away + 1 : m.score.away;
          
          let pName = 'Striker';
          const startingLineup = isHome ? m.lineups.home.startingXI : m.lineups.away.startingXI;
          if (startingLineup.length > 0) {
            const forwards = startingLineup.filter(p => p.position === 'FWD' || p.position === 'MID');
            if (forwards.length > 0) {
              pName = forwards[Math.floor(Math.random() * forwards.length)].name;
            }
          }

          const newGoalEvent: MatchEvent = {
            id: `e_manual_${Date.now()}`,
            minute: m.minute || 42,
            type: 'goal',
            team: teamToScore,
            detail: `⚽ INSTANT GOAL! Beautiful strike by ${pName}!`,
            playerPrimary: pName,
          };

          return {
            ...m,
            score: { home: newHomeScore, away: newAwayScore },
            events: [newGoalEvent, ...m.events]
          };
        }
        return m;
      });

      // Keep details window updated
      const activeMatch = updated.find(m => m.id === matchId);
      if (activeMatch) {
        setSelectedMatch(activeMatch);
      }
      return updated;
    });
  };

  // Create customized user simulated matches
  const handleAddNewMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHomeTeam || !newAwayTeam) return;

    const leagueObj = leagues.find(l => l.id === newLeague) || { name: 'Premier League', logo: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' };

    const customMatch: Match = {
      id: `m_custom_${Date.now()}`,
      leagueId: newLeague,
      leagueName: leagueObj.name,
      leagueLogo: leagueObj.logo,
      homeTeam: { name: newHomeTeam, shortName: newHomeTeam.substring(0, 3).toUpperCase(), color: 'rgb(244, 63, 94)' },
      awayTeam: { name: newAwayTeam, shortName: newAwayTeam.substring(0, 3).toUpperCase(), color: 'rgb(59, 130, 246)' },
      status: 'live',
      score: { home: 0, away: 0 },
      minute: 1,
      startTime: '19:42',
      date: '2026-05-31',
      events: [
        { id: `e_init_${Date.now()}`, minute: 1, type: 'substitution', team: 'home', detail: 'Kickoff! The match has officially started.', playerPrimary: 'Referee' }
      ],
      stats: {
        possession: { home: 50, away: 50 },
        shotsOnTarget: { home: 0, away: 0 },
        totalShots: { home: 0, away: 0 },
        corners: { home: 0, away: 0 },
        fouls: { home: 0, away: 0 },
        offsides: { home: 0, away: 0 }
      },
      lineups: {
        home: {
          startingXI: [
            { name: 'Forward 1', number: 9, position: 'FWD' },
            { name: 'Midfielder 1', number: 10, position: 'MID' },
            { name: 'Defender 1', number: 4, position: 'DEF' },
            { name: 'Goalkeeper 1', number: 1, position: 'GK' }
          ],
          bench: []
        },
        away: {
          startingXI: [
            { name: 'Forward 2', number: 11, position: 'FWD' },
            { name: 'Midfielder 2', number: 8, position: 'MID' },
            { name: 'Defender 2', number: 5, position: 'DEF' },
            { name: 'Goalkeeper 2', number: 99, position: 'GK' }
          ],
          bench: []
        }
      },
      streams: [
        { id: `s_custom_${Date.now()}`, label: 'High Definition feed', url: '#', quality: 'FHD', language: 'English' }
      ]
    };

    setMatches(prev => [customMatch, ...prev]);
    setSelectedMatch(customMatch);
    setShowAddMatchModal(false);
    setNewHomeTeam('');
    setNewAwayTeam('');
  };

  // Filter computation
  const filteredMatches = useMemo(() => {
    return matches.filter(match => {
      // League filtering
      const leagueMatch = selectedLeagueId === 'all' || match.leagueId === selectedLeagueId;
      // Search term matching team names and leagues
      const searchMatch = 
        match.homeTeam.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        match.awayTeam.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        match.leagueName.toLowerCase().includes(searchTerm.toLowerCase());
      // Status filtering
      let statusMatch = true;
      if (statusFilter === 'live') {
        statusMatch = match.status === 'live';
      } else if (statusFilter === 'upcoming') {
        statusMatch = match.status === 'scheduled';
      } else if (statusFilter === 'finished') {
        statusMatch = match.status === 'finished';
      }

      return leagueMatch && searchMatch && statusMatch;
    });
  }, [matches, selectedLeagueId, searchTerm, statusFilter]);

  // Group filtered matches by Competition/League
  const groupedMatches = useMemo(() => {
    const groups: { [key: string]: { leagueName: string; leagueLogo: string; list: Match[] } } = {};
    filteredMatches.forEach(match => {
      if (!groups[match.leagueId]) {
        groups[match.leagueId] = {
          leagueName: match.leagueName,
          leagueLogo: match.leagueLogo,
          list: []
        };
      }
      groups[match.leagueId].list.push(match);
    });
    return Object.values(groups);
  }, [filteredMatches]);

  return (
    <div className={`min-h-screen transition-colors duration-200 ${isDarkMode ? 'bg-[#0b0b0d] text-slate-100' : 'bg-slate-50 text-slate-900'}`} id="dashboard-app">
      
      {/* Top Professional Header Navigation */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-lg transition-colors ${isDarkMode ? 'bg-[#0f0f12]/92 border-slate-800' : 'bg-white/92 border-slate-200'}`} id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo / Branding */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setSelectedMatch(null)} id="brand-logo">
            <div className="w-9 h-9 rounded-lg bg-emerald-500 overflow-hidden flex items-center justify-center shadow-md shadow-emerald-500/20 pulse-glow-live">
              <Radio className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-lg tracking-tight">SCORE808</span>
                <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono tracking-widest uppercase font-semibold px-1.5 py-0.5 rounded">STREAM_PRO</span>
              </div>
              <p className="text-[10px] text-slate-400 font-sans tracking-wide -mt-0.5">High Performance Match Sync</p>
            </div>
          </div>

          {/* Tab Selection */}
          <nav className="hidden md:flex items-center gap-1" id="nav-tabs">
            <button
              onClick={() => setActiveTab('fixtures')}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'fixtures' 
                ? (isDarkMode ? 'bg-slate-800/80 text-white shadow-sm' : 'bg-slate-200 text-slate-900') 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-500/5'
              }`}
            >
              ⚽ Matches & Streams
            </button>
            <button
              onClick={() => setActiveTab('apis')}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'apis' 
                ? (isDarkMode ? 'bg-slate-800/80 text-white shadow-sm' : 'bg-slate-200 text-slate-900') 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-500/5'
              }`}
            >
              ⚡ Sports API & Caching
            </button>
            <button
              onClick={() => setActiveTab('db')}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'db' 
                ? (isDarkMode ? 'bg-slate-800/80 text-white shadow-sm' : 'bg-slate-200 text-slate-900') 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-500/5'
              }`}
            >
              🗄️ Relational Postgres Schema
            </button>
          </nav>

          {/* Navigation Tool Belt */}
          <div className="flex items-center gap-3">
            {/* Dark Mode toggle */}
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-lg bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800 text-slate-300 transition-all cursor-pointer"
              title="Toggle Theme Preset"
              id="theme-toggler"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>

            {/* Simulated Live Goal Button */}
            <button
              onClick={() => setShowAddMatchModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg shadow-lg hover:shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer"
              id="btn-add-match"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Add Match</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" id="dashboard-container">
        
        {/* Mobile Navigation Tabs */}
        <div className="flex md:hidden items-center gap-1 border-b border-slate-800/60 pb-3 mb-4" id="mobile-tabs">
          <button 
            onClick={() => setActiveTab('fixtures')}
            className={`flex-1 text-center py-2 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'fixtures' ? 'bg-slate-800 text-white' : 'text-slate-400'
            }`}
          >
            Matches
          </button>
          <button 
            onClick={() => setActiveTab('apis')}
            className={`flex-1 text-center py-2 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'apis' ? 'bg-slate-800 text-white' : 'text-slate-400'
            }`}
          >
            APIs
          </button>
          <button 
            onClick={() => setActiveTab('db')}
            className={`flex-1 text-center py-2 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'db' ? 'bg-slate-800 text-white' : 'text-slate-400'
            }`}
          >
            Postgres SQL
          </button>
        </div>

        {/* CONTROLLER SWITCH FOR ACTIVE VIEWS */}
        {activeTab === 'apis' && (
          <div className="transition-opacity duration-300" id="techdocs-view">
            <TechDocs />
          </div>
        )}

        {activeTab === 'db' && (
          <div className="transition-opacity duration-300" id="postgres-view">
            <DatabaseSchema />
          </div>
        )}

        {activeTab === 'fixtures' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="fixtures-view-layout">
            
            {/* Matches & Sports Live Stream Area */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Search, Filter Bar and Datepicker controls */}
              <div className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center gap-3 transition-colors ${
                isDarkMode ? 'bg-[#121216] border-slate-800/80' : 'bg-white border-slate-200'
              }`} id="filter-wrapper-box">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by team, league, stream link..."
                    className="w-full bg-slate-900/40 focus:bg-slate-900 border border-slate-800/80 focus:border-slate-700/80 text-xs rounded-lg pl-9 pr-3 py-2.5 outline-none transition-all placeholder:text-slate-400 text-white"
                  />
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')} 
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2 overflow-x-auto" id="status-filters">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-3 py-1.5 text-xs rounded-lg font-medium tracking-wide grow-0 shrink-0 select-none cursor-pointer ${
                      statusFilter === 'all' 
                      ? 'bg-emerald-500 text-white' 
                      : (isDarkMode ? 'bg-slate-800/40 hover:bg-slate-800/80 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700')
                    }`}
                  >
                    All Fixtures
                  </button>
                  <button
                    onClick={() => setStatusFilter('live')}
                    className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg font-medium tracking-wide grow-0 shrink-0 select-none cursor-pointer ${
                      statusFilter === 'live'
                      ? 'bg-red-500 text-white'
                      : (isDarkMode ? 'bg-slate-800/40 hover:bg-slate-800/80 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700')
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 pulse-glow-live animate-ping" />
                    Live Matches
                  </button>
                  <button
                    onClick={() => setStatusFilter('upcoming')}
                    className={`px-3 py-1.5 text-xs rounded-lg font-medium tracking-wide grow-0 shrink-0 select-none cursor-pointer ${
                      statusFilter === 'upcoming'
                      ? 'bg-slate-800 text-white'
                      : (isDarkMode ? 'bg-slate-800/40 hover:bg-slate-800/80 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700')
                    }`}
                  >
                    Scheduled
                  </button>
                </div>

                {/* Datepicker Mock Widget */}
                <div className="relative">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full md:w-36 bg-slate-900/40 border border-slate-800/80 text-xs rounded-lg px-2.5 py-2 text-white outline-none focus:border-slate-700 font-mono"
                  />
                </div>
              </div>

              {/* Category Filter Pills (Leagues Group Tracker) */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1" id="league-tabs">
                <button
                  onClick={() => setSelectedLeagueId('all')}
                  className={`px-3.5 py-1.5 text-xs rounded-full font-medium transition-colors shrink-0 ${
                    selectedLeagueId === 'all'
                    ? 'bg-slate-100 text-slate-950 font-semibold'
                    : 'bg-slate-800/40 border border-slate-800 text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  🌐 Global All
                </button>
                {leagues.map(league => (
                  <button
                    key={league.id}
                    onClick={() => setSelectedLeagueId(league.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs rounded-full font-medium transition-colors shrink-0 ${
                      selectedLeagueId === league.id
                      ? 'bg-emerald-500 text-white font-semibold'
                      : 'bg-slate-800/40 border border-slate-800 text-slate-300 hover:bg-slate-800/80'
                    }`}
                  >
                    <span>{league.logo}</span>
                    <span>{league.name}</span>
                  </button>
                ))}
              </div>

              {/* Match Entries Grouped by Competition */}
              {groupedMatches.length === 0 ? (
                <div className="p-12 text-center rounded-xl bg-slate-900/20 border border-slate-800/40" id="empty-fixtures">
                  <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-white">No matches dataset matching search criteria</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">Try typing another league, team (like "Arsenal" or "Real Madrid"), or check if scheduling matches are selected.</p>
                </div>
              ) : (
                <div className="space-y-6" id="match-cards-deck">
                  {groupedMatches.map(group => (
                    <div key={group.leagueName} className="space-y-2.5" id={`group-league-${group.leagueName}`}>
                      
                      {/* Section Title Banner */}
                      <div className="flex items-center gap-2 px-1">
                        <span className="text-base text-emerald-400 font-mono">{group.leagueLogo}</span>
                        <h3 className="text-xs font-display tracking-widest font-bold uppercase text-slate-400">{group.leagueName}</h3>
                        <span className="h-px bg-slate-800/60 flex-1 ml-3" />
                        <span className="text-[10px] text-slate-400 bg-slate-900/60 border border-slate-800/60 px-2 py-0.5 rounded-full font-mono">
                          {group.list.length} {group.list.length === 1 ? 'match' : 'matches'}
                        </span>
                      </div>

                      {/* Matches in this competition */}
                      <div className="space-y-3">
                        {group.list.map(match => {
                          const isCurrentlySelected = selectedMatch?.id === match.id;
                          return (
                            <div
                              key={match.id}
                              onClick={() => setSelectedMatch(match)}
                              className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer text-left relative overflow-hidden group ${
                                isCurrentlySelected 
                                ? 'bg-slate-900/50 border-emerald-500/40 shadow-lg shadow-emerald-950/10' 
                                : 'bg-[#121216]/60 border-slate-800/80 hover:bg-[#121216]/90 hover:border-slate-700'
                              }`}
                              id={`match-card-${match.id}`}
                            >
                              {/* Background ambient match indicator */}
                              <div className="absolute top-0 left-0 w-1.5 h-full transition-all group-hover:w-2" style={{
                                backgroundColor: match.status === 'live' ? 'rgb(239, 68, 68)' : match.status === 'finished' ? '#334155' : 'rgb(52, 211, 153)'
                              }} />

                              {/* Card Header metadata */}
                              <div className="flex items-center justify-between mb-3.5 pl-2">
                                <div className="flex items-center gap-2">
                                  {match.status === 'live' && (
                                    <span className="flex items-center gap-1 bg-red-500/10 text-red-500 text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded-md pulse-glow-live">
                                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                                      LIVE • {match.minute}'
                                    </span>
                                  )}
                                  {match.status === 'scheduled' && (
                                    <span className="bg-emerald-500/10 text-emerald-400 text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded-md">
                                      Upcoming • {match.startTime}
                                    </span>
                                  )}
                                  {match.status === 'finished' && (
                                    <span className="bg-slate-800 text-slate-400 text-[10px] uppercase font-mono font-medium px-2 py-0.5 rounded-md">
                                      FT
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-3">
                                  {/* Trigger Instant custom Goals Simulation buttons for interactive feel */}
                                  {match.status === 'live' && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        triggerInstantGoal(match.id);
                                      }}
                                      className="text-[10px] text-emerald-400 font-mono hover:text-white hover:bg-emerald-600/40 border border-emerald-500/30 px-2 py-0.5 rounded-md transition-all active:scale-95"
                                      title="Simulate random goal event"
                                    >
                                      ⚡ Auto-Score Goal
                                    </button>
                                  )}
                                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: match.homeTeam.color }} />
                                </div>
                              </div>

                              {/* Main Grid Content: Team logos, stats and interactive view triggers */}
                              <div className="grid grid-cols-12 items-center gap-2 pl-2">
                                
                                {/* Home Team Column */}
                                <div className="col-span-4 flex items-center justify-end gap-3 text-right">
                                  <span className="font-display font-medium text-xs sm:text-sm text-slate-200 truncate">{match.homeTeam.name}</span>
                                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 shadow-inner" style={{ backgroundColor: `${match.homeTeam.color}33`, color: match.homeTeam.color }}>
                                    {match.homeTeam.shortName}
                                  </div>
                                </div>

                                {/* Score & Match minute display */}
                                <div className="col-span-4 flex flex-col items-center justify-center text-center">
                                  <span className="text-base sm:text-xl font-mono font-bold tracking-tight text-white px-3 py-1 bg-slate-900/80 rounded-lg border border-slate-800">
                                    {match.score.home} - {match.score.away}
                                  </span>
                                  
                                  {/* Match Ticker live summary */}
                                  {match.events.length > 0 ? (
                                    <span className="text-[10px] text-slate-400 truncate max-w-[150px] mt-1.5 block">
                                      ⚽ {match.events[0].playerPrimary} {match.events[0].minute}'
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-slate-500 block mt-1.5 font-sans font-medium">Head-To-Head</span>
                                  )}
                                </div>

                                {/* Away Team Column */}
                                <div className="col-span-4 flex items-center justify-start gap-3">
                                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 shadow-inner" style={{ backgroundColor: `${match.awayTeam.color}33`, color: match.awayTeam.color }}>
                                    {match.awayTeam.shortName}
                                  </div>
                                  <span className="font-display font-medium text-xs sm:text-sm text-slate-200 truncate">{match.awayTeam.name}</span>
                                </div>

                              </div>

                              {/* Card Action footer bar */}
                              <div className="mt-4 pt-3 border-t border-slate-800/40 flex items-center justify-between pl-2">
                                <div className="flex items-center gap-1 text-slate-400">
                                  <Radio className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="text-[10px] font-mono tracking-wider uppercase font-medium">{match.streams.length} Stream sources</span>
                                </div>

                                <div className="flex items-center gap-2">
                                  {match.status === 'live' && (
                                    <span className="px-2 py-0.5 bg-red-600 font-bold text-[9px] text-white rounded font-sans tracking-wide pulse-glow-live">
                                      WATCH CHANNELS
                                    </span>
                                  )}
                                  <span className="text-[11px] text-emerald-400 flex items-center gap-0.5 hover:underline group-hover:translate-x-0.5 transition-transform">
                                    Stats & Streams <ChevronRight className="w-3 h-3" />
                                  </span>
                                </div>
                              </div>

                            </div>
                          );
                        })}
                      </div>

                    </div>
                  ))}
                </div>
              )}

              {/* Multi-source Streaming FAQ Info Banner representing Score808 */}
              <div className="bg-[#121216] border border-slate-800/80 rounded-xl p-5" id="score808-broadcasting-banner">
                <h4 className="text-sm font-semibold text-white mb-1.5 flex items-center gap-1.5">
                  <Play className="w-4 h-4 text-emerald-400" /> Aggregated Live Streaming Architecture
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Matches labeled with <span className="text-slate-200">WATCH CHANNELS</span> pull dynamic backup feeds. Our custom media-proxy automatically processes FHD video streams so players render lag-free with minimal compression on mobile/tablet platforms.
                </p>
              </div>

            </div>

            {/* Selected Match Live Detail View Sidebar Panel */}
            <div className="lg:col-span-1 space-y-6">
              
              {selectedMatch ? (
                <div className={`rounded-xl border shadow-2xl p-5 sticky top-24 transition-colors ${
                  isDarkMode ? 'bg-[#121216] border-slate-800' : 'bg-white border-slate-200'
                }`} id="selected-match-sidebar">
                  
                  {/* Sidebar Header Banner */}
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-emerald-400 font-mono text-sm">{selectedMatch.leagueLogo}</span>
                      <span className="text-[10px] font-display font-semibold uppercase tracking-wider text-slate-400">{selectedMatch.leagueName}</span>
                    </div>
                    <button 
                      onClick={() => setSelectedMatch(null)}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700/80 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* High Definition Video Live Stream Simulator Widget */}
                  {selectedMatch.status === 'live' ? (
                    <div className="mb-5" id="stream-video-deck">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                          <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" /> Live stream feed
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">FHD Player</span>
                      </div>

                      {/* Mock Video Canvas Frame */}
                      <div className="aspect-video bg-black rounded-lg border border-slate-800 relative overflow-hidden flex flex-col justify-between p-3 group">
                        
                        {/* Status elements top alignment */}
                        <div className="flex items-center justify-between z-10">
                          <span className="bg-red-600 text-white font-bold text-[9px] px-2 py-0.5 rounded pulse-glow-live">
                            LIVE STREAM
                          </span>
                          <span className="text-[10px] text-slate-200 font-mono tracking-wider bg-black/60 px-2 py-0.5 rounded backdrop-blur-sm">
                            Source: Score808 FHD #1
                          </span>
                        </div>

                        {/* Interactive animation simulating live content */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          {isStreaming ? (
                            <div className="w-full h-full relative" id="streaming-graphics">
                              {/* Glowing digital pitch mock lines */}
                              <div className="absolute inset-0 bg-emerald-950/20 opacity-40 flex items-center justify-center">
                                <div className="w-24 h-24 rounded-full border-2 border-emerald-500/25 flex items-center justify-center">
                                  <div className="w-2 h-2 rounded-full bg-emerald-500/40" />
                                </div>
                              </div>
                              
                              {/* Flying balls simulating goal attacks */}
                              <div className="absolute top-[40%] left-[30%] text-2xl animate-bounce">⚽</div>
                              <div className="absolute bottom-4 left-4 bg-black/70 px-3 py-1.5 rounded text-white text-[11px] font-mono flex items-center gap-1">
                                <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
                                {selectedMatch.homeTeam.shortName} vs {selectedMatch.awayTeam.shortName}
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-2">
                              <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                                <Play className="w-6 h-6" />
                              </div>
                              <p className="text-[11px] text-slate-400">Click Watch Live below to broadcast match stream</p>
                            </div>
                          )}
                        </div>

                        {/* Stream Controls at Bottom */}
                        <div className="flex items-center justify-between z-10 w-full bg-gradient-to-t from-black/80 to-transparent p-2 pt-6 -mx-3 -mb-3">
                          <button
                            onClick={() => setIsStreaming(!isStreaming)}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] px-3 py-1 rounded cursor-pointer transition-colors"
                          >
                            {isStreaming ? '⏸ Pause Broadcast' : '▶ Watch Free Draft Stream'}
                          </button>
                          
                          <button 
                            onClick={() => setAudioMuted(!audioMuted)}
                            className="text-white hover:text-emerald-400 p-1 rounded transition-colors cursor-pointer"
                          >
                            {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                          </button>
                        </div>
                      </div>

                      {/* Stream Language Source Selector */}
                      <div className="mt-3 grid grid-cols-2 gap-2" id="stream-languages">
                        {selectedMatch.streams.map(str => (
                          <a
                            key={str.id}
                            href="#watch"
                            onClick={(e) => {
                              e.preventDefault();
                              setIsStreaming(true);
                            }}
                            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800/80 rounded block text-center transition-all group"
                          >
                            <span className="text-[10px] font-semibold text-white block group-hover:text-emerald-400 truncate">{str.label}</span>
                            <span className="text-[9px] font-mono text-slate-400 block mt-0.5">{str.quality} • {str.language}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800/80 text-center mb-5" id="fixture-prescheduled-banner">
                      <Clock className="w-6 h-6 text-slate-500 mx-auto mb-2" />
                      <span className="text-[11px] font-semibold text-slate-300 block">Game Status: {selectedMatch.status === 'finished' ? 'Finished Match' : 'Scheduled Match'}</span>
                      <p className="text-[10px] text-slate-400 mt-1">Live streams and media feeds activate 15 minutes before global kickoff time.</p>
                    </div>
                  )}

                  {/* Active Match score stats tracker comparison */}
                  <div className="space-y-4" id="match-stats-block">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-300 border-b border-slate-800/50 pb-2">
                      <span>Interactive Match Stats</span>
                      <span className="font-mono text-emerald-400 flex items-center gap-1">
                        <Activity className="w-3.5 h-3.5" /> Live Data
                      </span>
                    </div>

                    <div className="space-y-3">
                      {/* Possession */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span>{selectedMatch.stats.possession.home}%</span>
                          <span className="text-slate-400 uppercase tracking-wider font-semibold">Ball Possession</span>
                          <span>{selectedMatch.stats.possession.away}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
                          <div className="h-full bg-amber-500" style={{ width: `${selectedMatch.stats.possession.home}%` }} />
                          <div className="h-full bg-violet-600" style={{ width: `${selectedMatch.stats.possession.away}%` }} />
                        </div>
                      </div>

                      {/* Shots On Target */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span>{selectedMatch.stats.shotsOnTarget.home}</span>
                          <span className="text-slate-400 uppercase tracking-wider font-semibold">Shots on Target</span>
                          <span>{selectedMatch.stats.shotsOnTarget.away}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
                          <div className="h-full bg-amber-500" style={{ width: `${selectedMatch.stats.totalShots.home ? (selectedMatch.stats.shotsOnTarget.home / (selectedMatch.stats.shotsOnTarget.home + selectedMatch.stats.shotsOnTarget.away || 1)) * 100 : 50}%` }} />
                          <div className="h-full bg-violet-600" style={{ width: `${selectedMatch.stats.totalShots.away ? (selectedMatch.stats.shotsOnTarget.away / (selectedMatch.stats.shotsOnTarget.home + selectedMatch.stats.shotsOnTarget.away || 1)) * 100 : 50}%` }} />
                        </div>
                      </div>

                      {/* Corners */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span>{selectedMatch.stats.corners.home}</span>
                          <span className="text-slate-400 uppercase tracking-wider font-semibold">Corners</span>
                          <span>{selectedMatch.stats.corners.away}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
                          <div className="h-full bg-emerald-500" style={{ width: `${(selectedMatch.stats.corners.home / (selectedMatch.stats.corners.home + selectedMatch.stats.corners.away || 1)) * 100}%` }} />
                          <div className="h-full bg-violet-600" style={{ width: `${(selectedMatch.stats.corners.away / (selectedMatch.stats.corners.home + selectedMatch.stats.corners.away || 1)) * 100}%` }} />
                        </div>
                      </div>

                      {/* Fouls */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span>{selectedMatch.stats.fouls.home}</span>
                          <span className="text-slate-400 uppercase tracking-wider font-semibold">Fouls</span>
                          <span>{selectedMatch.stats.fouls.away}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Starting XI miniature playground mockup */}
                  <div className="mt-6 space-y-3" id="lineup-mockup-section">
                    <h5 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      Starting XI Lineups
                    </h5>

                    <div className="bg-[#1e293b]/25 rounded-lg border border-slate-800 p-3" id="playground-field">
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        {/* Home XI */}
                        <div className="space-y-2 border-r border-slate-800/80 pr-2">
                          <span className="text-[10px] text-slate-400 block font-bold truncate">{selectedMatch.homeTeam.name}</span>
                          <div className="space-y-1 font-mono text-[10px] text-slate-300">
                            {selectedMatch.lineups.home.startingXI.slice(0, 5).map(player => (
                              <div key={player.name} className="flex items-center gap-1">
                                <span className="text-emerald-400 font-bold shrink-0">{player.number}</span>
                                <span className="truncate">{player.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Away XI */}
                        <div className="space-y-2 pl-2">
                          <span className="text-[10px] text-slate-400 block font-bold truncate">{selectedMatch.awayTeam.name}</span>
                          <div className="space-y-1 font-mono text-[10px] text-slate-300">
                            {selectedMatch.lineups.away.startingXI.slice(0, 5).map(player => (
                              <div key={player.name} className="flex items-center gap-1">
                                <span className="text-amber-400 font-bold shrink-0">{player.number}</span>
                                <span className="truncate">{player.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Timeline Logs Feed */}
                  <div className="mt-6 pt-5 border-t border-slate-800/80 space-y-3" id="events-timeline">
                    <span className="text-xs font-semibold text-slate-300 block">Highlights & Live Events Timeline</span>
                    {selectedMatch.events.length === 0 ? (
                      <p className="text-[10px] text-slate-500 italic">No events occurred yet. Match kicks off in normal cycle.</p>
                    ) : (
                      <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                        {selectedMatch.events.map(event => (
                          <div key={event.id} className="text-[11px] flex gap-2 border-b border-slate-900/60 pb-2">
                            <span className="font-mono text-emerald-400 shrink-0 font-bold">{event.minute}'</span>
                            <div>
                              <span className="text-slate-200 block leading-tight">{event.detail}</span>
                              {event.playerSecondary && (
                                <span className="text-[9px] text-slate-400 block mt-0.5">Assist: {event.playerSecondary}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-800/80 p-8 text-center" id="empty-sidebar-card">
                  <Tv className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <h4 className="text-xs font-semibold text-white">Click a Fixture Card</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Select any live or upcoming match from the list to synchronize premium sports feeds, preview active starting XI lineups, analyze expected goals/match stats, and stream FHD commentary channels instantly.
                  </p>
                </div>
              )}

            </div>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-slate-900 bg-black/60 py-8" id="layout-footer">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-3">
          <p className="text-xs text-slate-500 font-mono">SCORE808 AGGREGATOR PANEL • HIGH DENSITY INTERFACE CORE</p>
          <div className="flex justify-center gap-6 text-xs text-slate-400">
            <button onClick={() => { setActiveTab('fixtures'); setSelectedLeagueId('all'); }} className="hover:text-emerald-400 cursor-pointer">Live Matches</button>
            <button onClick={() => setActiveTab('apis')} className="hover:text-emerald-400 cursor-pointer">API Integration</button>
            <button onClick={() => setActiveTab('db')} className="hover:text-emerald-400 cursor-pointer">Postgres Structure</button>
          </div>
          <p className="text-[11px] text-slate-600">All stream URLs and mock video representations are purely for technical structure demonstration.</p>
        </div>
      </footer>

      {/* CREATE NEW MATCH MODAL */}
      {showAddMatchModal && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" id="modal-wrapper">
          <div className="bg-[#16161a] border border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            
            <button 
              onClick={() => setShowAddMatchModal(false)}
              className="absolute top-4 right-4 p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
                Add Live Custom Match
              </h3>
              <p className="text-xs text-slate-400">Initiate a live score mock fixture with dynamic scoreboard event updates.</p>
            </div>

            <form onSubmit={handleAddNewMatch} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">League Competition</label>
                <select
                  value={newLeague}
                  onChange={(e) => setNewLeague(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-slate-700"
                >
                  {leagues.map(l => (
                    <option key={l.id} value={l.id}>{l.logo} {l.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">Home Team</label>
                  <input
                    type="text"
                    value={newHomeTeam}
                    onChange={(e) => setNewHomeTeam(e.target.value)}
                    placeholder="e.g. Liverpool"
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">Away Team</label>
                  <input
                    type="text"
                    value={newAwayTeam}
                    onChange={(e) => setNewAwayTeam(e.target.value)}
                    placeholder="e.g. Real Betis"
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-slate-700"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddMatchModal(false)}
                  className="px-3.5 py-1.5 border border-slate-800 rounded-lg text-xs text-slate-300 hover:bg-slate-800 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-xs text-white font-semibold shadow-lg shadow-emerald-900/10 cursor-pointer"
                >
                  Kickoff Match ⚡
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
