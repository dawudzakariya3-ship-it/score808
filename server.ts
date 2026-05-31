import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { Match, MatchEvent, Player } from "./src/types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Support parsing JSON
app.use(express.json());

// Set up Mock Data matching real-world lineups and teams
const PREMIER_LEAGUE_ID = "pl";
const LA_LIGA_ID = "laliga";
const CHAMPIONS_LEAGUE_ID = "ucl";
const SERIE_A_ID = "seriea";

const leagues = [
  { id: PREMIER_LEAGUE_ID, name: "Premier League", logo: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", country: "England" },
  { id: LA_LIGA_ID, name: "La Liga", logo: "🇪🇸", country: "Spain" },
  { id: CHAMPIONS_LEAGUE_ID, name: "UEFA Champions League", logo: "🇪🇺", country: "Europe" },
  { id: SERIE_A_ID, name: "Serie A", logo: "🇮🇹", country: "Italy" },
];

const arsenalXI: Player[] = [
  { name: "David Raya", number: 22, position: "GK" },
  { name: "Ben White", number: 4, position: "DEF" },
  { name: "William Saliba", number: 2, position: "DEF" },
  { name: "Gabriel Magalhães", number: 6, position: "DEF" },
  { name: "Jurrien Timber", number: 12, position: "DEF" },
  { name: "Declan Rice", number: 41, position: "MID" },
  { name: "Thomas Partey", number: 5, position: "MID" },
  { name: "Martin Ødegaard", number: 8, position: "MID" },
  { name: "Bukayo Saka", number: 7, position: "FWD" },
  { name: "Kai Havertz", number: 29, position: "FWD" },
  { name: "Gabriel Martinelli", number: 11, position: "FWD" },
];

const chelseaXI: Player[] = [
  { name: "Robert Sánchez", number: 1, position: "GK" },
  { name: "Malo Gusto", number: 27, position: "DEF" },
  { name: "Wesley Fofana", number: 29, position: "DEF" },
  { name: "Levi Colwill", number: 6, position: "DEF" },
  { name: "Marc Cucurella", number: 3, position: "DEF" },
  { name: "Enzo Fernández", number: 8, position: "MID" },
  { name: "Moises Caicedo", number: 25, position: "MID" },
  { name: "Cole Palmer", number: 20, position: "MID" },
  { name: "Noni Madueke", number: 11, position: "FWD" },
  { name: "Nicolas Jackson", number: 15, position: "FWD" },
  { name: "Pedro Neto", number: 7, position: "FWD" },
];

const realMadridXI: Player[] = [
  { name: "Thibaut Courtois", number: 1, position: "GK" },
  { name: "Dani Carvajal", number: 2, position: "DEF" },
  { name: "Éder Militão", number: 3, position: "DEF" },
  { name: "Antonio Rüdiger", number: 22, position: "DEF" },
  { name: "Ferland Mendy", number: 23, position: "DEF" },
  { name: "Federico Valverde", number: 8, position: "MID" },
  { name: "Aurélien Tchouaméni", number: 14, position: "MID" },
  { name: "Jude Bellingham", number: 5, position: "MID" },
  { name: "Rodrygo", number: 11, position: "FWD" },
  { name: "Kylian Mbappé", number: 9, position: "FWD" },
  { name: "Vinícius Júnior", number: 7, position: "FWD" },
];

const barcelonaXI: Player[] = [
  { name: "Marc-André ter Stegen", number: 1, position: "GK" },
  { name: "Jules Koundé", number: 23, position: "DEF" },
  { name: "Pau Cubarsí", number: 2, position: "DEF" },
  { name: "Iñigo Martínez", number: 5, position: "DEF" },
  { name: "Alejandro Balde", number: 3, position: "DEF" },
  { name: "Marc Casadó", number: 17, position: "MID" },
  { name: "Pedri", number: 8, position: "MID" },
  { name: "Dani Olmo", number: 20, position: "MID" },
  { name: "Lamine Yamal", number: 19, position: "FWD" },
  { name: "Robert Lewandowski", number: 9, position: "FWD" },
  { name: "Raphinha", number: 11, position: "FWD" },
];

const manCityXI: Player[] = [
  { name: "Ederson", number: 31, position: "GK" },
  { name: "Kyle Walker", number: 2, position: "DEF" },
  { name: "John Stones", number: 5, position: "DEF" },
  { name: "Rúben Dias", number: 3, position: "DEF" },
  { name: "Joško Gvardiol", number: 24, position: "DEF" },
  { name: "Rodri", number: 16, position: "MID" },
  { name: "Mateo Kovačić", number: 8, position: "MID" },
  { name: "Kevin De Bruyne", number: 17, position: "MID" },
  { name: "Bernardo Silva", number: 20, position: "FWD" },
  { name: "Erling Haaland", number: 9, position: "FWD" },
  { name: "Phil Foden", number: 47, position: "FWD" },
];

const bayernXI: Player[] = [
  { name: "Manuel Neuer", number: 1, position: "GK" },
  { name: "Joshua Kimmich", number: 6, position: "DEF" },
  { name: "Dayot Upamecano", number: 2, position: "DEF" },
  { name: "Kim Min-jae", number: 3, position: "DEF" },
  { name: "Alphonso Davies", number: 19, position: "DEF" },
  { name: "Aleksandar Pavlović", number: 45, position: "MID" },
  { name: "João Palhinha", number: 16, position: "MID" },
  { name: "Jamal Musiala", number: 42, position: "MID" },
  { name: "Michael Olise", number: 17, position: "FWD" },
  { name: "Harry Kane", number: 9, position: "FWD" },
  { name: "Serge Gnabry", number: 7, position: "FWD" },
];

const interMilanXI: Player[] = [
  { name: "Yann Sommer", number: 1, position: "GK" },
  { name: "Benjamin Pavard", number: 28, position: "DEF" },
  { name: "Francesco Acerbi", number: 15, position: "DEF" },
  { name: "Alessandro Bastoni", number: 95, position: "DEF" },
  { name: "Matteo Darmian", number: 36, position: "MID" },
  { name: "Nicolò Barella", number: 23, position: "MID" },
  { name: "Hakan Çalhanoğlu", number: 20, position: "MID" },
  { name: "Henrikh Mkhitaryan", number: 22, position: "MID" },
  { name: "Federico Dimarco", number: 32, position: "MID" },
  { name: "Marcus Thuram", number: 9, position: "FWD" },
  { name: "Lautaro Martínez", number: 10, position: "FWD" },
];

const acMilanXI: Player[] = [
  { name: "Mike Maignan", number: 16, position: "GK" },
  { name: "Emerson Royal", number: 22, position: "DEF" },
  { name: "Fikayo Tomori", number: 23, position: "DEF" },
  { name: "Strahinja Pavlović", number: 31, position: "DEF" },
  { name: "Theo Hernández", number: 19, position: "DEF" },
  { name: "Youssouf Fofana", number: 29, position: "MID" },
  { name: "Tijjani Reijnders", number: 14, position: "MID" },
  { name: "Ruben Loftus-Cheek", number: 8, position: "MID" },
  { name: "Christian Pulisic", number: 11, position: "FWD" },
  { name: "Álvaro Morata", number: 7, position: "FWD" },
  { name: "Rafael Leão", number: 10, position: "FWD" },
];

const mockMatches: Match[] = [
  {
    id: "m1",
    leagueId: PREMIER_LEAGUE_ID,
    leagueName: "Premier League",
    leagueLogo: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    homeTeam: { name: "Arsenal", shortName: "ARS", color: "rgb(239, 68, 68)" },
    awayTeam: { name: "Chelsea", shortName: "CHE", color: "rgb(59, 130, 246)" },
    status: "live",
    score: { home: 1, away: 1 },
    minute: 58,
    startTime: "18:30",
    date: "2026-05-31",
    events: [
      { id: "e1", minute: 14, type: "goal", team: "away", detail: "Goal! Cole Palmer converts a slick setup.", playerPrimary: "Cole Palmer", playerSecondary: "Nicolas Jackson" },
      { id: "e2", minute: 31, type: "card-yellow", team: "home", detail: "Yellow Card for a late tackle.", playerPrimary: "Declan Rice" },
      { id: "e3", minute: 42, type: "goal", team: "home", detail: "Goal! Bukayo Saka scores from a narrow angle.", playerPrimary: "Bukayo Saka", playerSecondary: "Martin Ødegaard" },
    ],
    stats: {
      possession: { home: 54, away: 46 },
      shotsOnTarget: { home: 4, away: 3 },
      totalShots: { home: 9, away: 7 },
      corners: { home: 5, away: 3 },
      fouls: { home: 6, away: 8 },
      offsides: { home: 2, away: 1 },
    },
    lineups: {
      home: { startingXI: arsenalXI, bench: [] },
      away: { startingXI: chelseaXI, bench: [] },
    },
    streams: [
      { id: "s1_1", label: "Main Stream (English)", url: "#", quality: "FHD", language: "English" },
      { id: "s1_2", label: "Alternative Stream 1", url: "#", quality: "HD", language: "Spanish" },
      { id: "s1_3", label: "Alternative Stream 2", url: "#", quality: "SD", language: "French" },
    ],
  },
  {
    id: "m2",
    leagueId: LA_LIGA_ID,
    leagueName: "La Liga",
    leagueLogo: "🇪🇸",
    homeTeam: { name: "Real Madrid", shortName: "RMD", color: "rgb(251, 191, 36)" },
    awayTeam: { name: "Barcelona", shortName: "FCB", color: "rgb(124, 58, 237)" },
    status: "live",
    score: { home: 2, away: 3 },
    minute: 74,
    startTime: "19:00",
    date: "2026-05-31",
    events: [
      { id: "e2_1", minute: 4, type: "goal", team: "away", detail: "Goal! Clinical finish by Yamal.", playerPrimary: "Lamine Yamal", playerSecondary: "Pedri" },
      { id: "e2_2", minute: 21, type: "goal", team: "home", detail: "Goal! Mbappé converts a bullet penalty.", playerPrimary: "Kylian Mbappé" },
      { id: "e2_3", minute: 38, type: "goal", team: "away", detail: "Goal! Robert Lewandowski headers it in.", playerPrimary: "Robert Lewandowski", playerSecondary: "Raphinha" },
      { id: "e2_4", minute: 55, type: "card-yellow", team: "away", detail: "Yellow Card for tactical foul.", playerPrimary: "Jules Koundé" },
      { id: "e2_5", minute: 61, type: "goal", team: "home", detail: "Goal! Vinícius Jr strikes after a magical dribble.", playerPrimary: "Vinícius Júnior", playerSecondary: "Jude Bellingham" },
      { id: "e2_6", minute: 68, type: "goal", team: "away", detail: "Goal! Raphinha curls a stunning free-kick.", playerPrimary: "Raphinha" },
    ],
    stats: {
      possession: { home: 49, away: 51 },
      shotsOnTarget: { home: 5, away: 7 },
      totalShots: { home: 11, away: 15 },
      corners: { home: 4, away: 6 },
      fouls: { home: 11, away: 9 },
      offsides: { home: 3, away: 1 },
    },
    lineups: {
      home: { startingXI: realMadridXI, bench: [] },
      away: { startingXI: barcelonaXI, bench: [] },
    },
    streams: [
      { id: "s2_1", label: "LaLiga TV (FHD)", url: "#", quality: "FHD", language: "Spanish" },
      { id: "s2_2", label: "ESPN Multi-Stream", url: "#", quality: "HD", language: "English" },
    ],
  },
  {
    id: "m3",
    leagueId: CHAMPIONS_LEAGUE_ID,
    leagueName: "Champions League",
    leagueLogo: "🇪🇺",
    homeTeam: { name: "Manchester City", shortName: "MCI", color: "rgb(14, 165, 233)" },
    awayTeam: { name: "Bayern Munich", shortName: "FCB", color: "rgb(220, 38, 38)" },
    status: "scheduled",
    score: { home: 0, away: 0 },
    minute: 0,
    startTime: "21:00",
    date: "2026-05-31",
    events: [],
    stats: {
      possession: { home: 50, away: 50 },
      shotsOnTarget: { home: 0, away: 0 },
      totalShots: { home: 0, away: 0 },
      corners: { home: 0, away: 0 },
      fouls: { home: 0, away: 0 },
      offsides: { home: 0, away: 0 },
    },
    lineups: {
      home: { startingXI: manCityXI, bench: [] },
      away: { startingXI: bayernXI, bench: [] },
    },
    streams: [
      { id: "s3_1", label: "UCL Live Server A", url: "#", quality: "FHD", language: "English" },
      { id: "s3_2", label: "UCL Live Server B", url: "#", quality: "HD", language: "German" },
    ],
  },
  {
    id: "m4",
    leagueId: SERIE_A_ID,
    leagueName: "Serie A",
    leagueLogo: "🇮🇹",
    homeTeam: { name: "Inter Milan", shortName: "INT", color: "rgb(30, 58, 138)" },
    awayTeam: { name: "AC Milan", shortName: "ACM", color: "rgb(185, 28, 28)" },
    status: "finished",
    score: { home: 2, away: 1 },
    minute: 90,
    startTime: "16:00",
    date: "2026-05-31",
    events: [
      { id: "e4_1", minute: 22, type: "goal", team: "home", detail: "Goal! El Toro Lautaro slams it in.", playerPrimary: "Lautaro Martínez", playerSecondary: "Nicolò Barella" },
      { id: "e4_2", minute: 45, type: "card-yellow", team: "away", detail: "Yellow Card for a heavy challenge.", playerPrimary: "Theo Hernández" },
      { id: "e4_3", minute: 58, type: "goal", team: "home", detail: "Goal! Hakan Çalhanoğlu converts a screamer from 25 yards.", playerPrimary: "Hakan Çalhanoğlu" },
      { id: "e4_4", minute: 81, type: "goal", team: "away", detail: "Goal! Captain America Pulisic pulls one back.", playerPrimary: "Christian Pulisic", playerSecondary: "Rafael Leão" },
      { id: "e4_5", minute: 89, type: "card-yellow", team: "home", detail: "Tactical yellow card to stop counter.", playerPrimary: "Alessandro Bastoni" },
    ],
    stats: {
      possession: { home: 52, away: 48 },
      shotsOnTarget: { home: 6, away: 4 },
      totalShots: { home: 14, away: 11 },
      corners: { home: 7, away: 4 },
      fouls: { home: 12, away: 14 },
      offsides: { home: 1, away: 3 },
    },
    lineups: {
      home: { startingXI: interMilanXI, bench: [] },
      away: { startingXI: acMilanXI, bench: [] },
    },
    streams: [],
  },
];

// Active SSE client connections
let clients: any[] = [];

// Broadcast changes to connected clients
function broadcastUpdate() {
  clients.forEach((client) => {
    client.res.write(`data: ${JSON.stringify(mockMatches)}\n\n`);
  });
}

// Background simulation ticking every 8 seconds
setInterval(() => {
  mockMatches.forEach((match) => {
    if (match.status === "live") {
      // Advance match minute
      if (match.minute < 90) {
        match.minute += Math.random() > 0.3 ? 1 : 2;
        if (match.minute > 90) match.minute = 90;
      } else {
        match.status = "finished";
        broadcastUpdate();
        return;
      }

      // 1. Chance to score standard goal (10% chance per simulation tick)
      if (Math.random() < 0.10) {
        const actingTeam = Math.random() > 0.5 ? "home" : "away";
        const teamInfo = actingTeam === "home" ? match.homeTeam : match.awayTeam;
        const oppTeamInfo = actingTeam === "home" ? match.awayTeam : match.homeTeam;
        
        // Pick random player from starting lineup
        const lineup = actingTeam === "home" ? match.lineups.home.startingXI : match.lineups.away.startingXI;
        const scorers = lineup.filter(p => p.position === "FWD" || p.position === "MID");
        const scorer = scorers[Math.floor(Math.random() * scorers.length)] || lineup[8];
        
        // Pick random assist
        const assistCandidates = lineup.filter(p => p.name !== scorer.name);
        const assistPlayer = Math.random() > 0.3 ? assistCandidates[Math.floor(Math.random() * assistCandidates.length)] : null;

        // Update score
        if (actingTeam === "home") {
          match.score.home += 1;
        } else {
          match.score.away += 1;
        }

        // Add event
        const newGoalEvent: MatchEvent = {
          id: `e_g_${Date.now()}_${Math.random()}`,
          minute: match.minute,
          type: "goal",
          team: actingTeam,
          detail: `⚽ GOAL! Great team attack. ${scorer.name} fires it past the goalie!`,
          playerPrimary: scorer.name,
          playerSecondary: assistPlayer ? assistPlayer.name : undefined,
        };
        match.events.unshift(newGoalEvent); // Place latest event at the top

        // Update stats
        match.stats.totalShots[actingTeam] += 1;
        match.stats.shotsOnTarget[actingTeam] += 1;
        
        console.log(`[SIMULATOR] ${teamInfo.name} scored! New score: ${match.score.home}-${match.score.away}`);
      }

      // 2. Chance of a yellow card (10% chance)
      else if (Math.random() < 0.10) {
        const actingTeam = Math.random() > 0.5 ? "home" : "away";
        const lineup = actingTeam === "home" ? match.lineups.home.startingXI : match.lineups.away.startingXI;
        const badGuy = lineup[Math.floor(Math.random() * lineup.length)];

        const newCardEvent: MatchEvent = {
          id: `e_yc_${Date.now()}`,
          minute: match.minute,
          type: "card-yellow",
          team: actingTeam,
          detail: `🟨 Yellow Card for an aggressive challenge by ${badGuy.name}.`,
          playerPrimary: badGuy.name,
        };
        match.events.unshift(newCardEvent);
        match.stats.fouls[actingTeam] += 1;
      }

      // 3. Chance of a substitution (8% chance)
      else if (Math.random() < 0.08) {
        const actingTeam = Math.random() > 0.5 ? "home" : "away";
        const lineup = actingTeam === "home" ? match.lineups.home.startingXI : match.lineups.away.startingXI;
        const playerOff = lineup[Math.floor(Math.random() * lineup.length)];
        
        const newSubEvent: MatchEvent = {
          id: `e_sub_${Date.now()}`,
          minute: match.minute,
          type: "substitution",
          team: actingTeam,
          detail: `🔄 Substitution: Out goes ${playerOff.name}, replaced by a tactical sub.`,
          playerPrimary: playerOff.name,
          playerSecondary: "Tactical Sub",
        };
        match.events.unshift(newSubEvent);
      }

      // Fluctuating match stats slightly for real feel
      if (Math.random() > 0.5) {
        match.stats.totalShots.home += Math.floor(Math.random() * 2);
        if (Math.random() > 0.5) match.stats.shotsOnTarget.home += 1;
      } else {
        match.stats.totalShots.away += Math.floor(Math.random() * 2);
        if (Math.random() > 0.5) match.stats.shotsOnTarget.away += 1;
      }

      // Keep possession combined to 100
      const homePossessionDelta = Math.random() > 0.5 ? 1 : -1;
      match.stats.possession.home = Math.max(30, Math.min(70, match.stats.possession.home + homePossessionDelta));
      match.stats.possession.away = 100 - match.stats.possession.home;
    }
  });

  // Push updates to all connected browser listening clients
  broadcastUpdate();
}, 8000);

// API Routes
app.get("/api/leagues", (req, res) => {
  res.json(leagues);
});

app.get("/api/matches", (req, res) => {
  res.json(mockMatches);
});

// SSE route for Real-time Live Scores updates
app.get("/api/matches/live", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // Send initial load
  res.write(`data: ${JSON.stringify(mockMatches)}\n\n`);

  const clientId = Date.now();
  const newClient = { id: clientId, res };
  clients.push(newClient);

  req.on("close", () => {
    clients = clients.filter((client) => client.id !== clientId);
  });
});

// Handle serving the frontend app
const isProd = process.env.NODE_ENV === "production";

if (!isProd) {
  // Integrate Vite dev server middleware
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  // Serve production build files
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Full-Stack Sports Dashboard running on http://localhost:${PORT}`);
});
