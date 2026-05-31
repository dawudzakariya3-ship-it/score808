import React, { useState } from 'react';
import { Database, Zap, BookOpen, Clock, Heart, ShieldAlert, CheckCircle2, Copy } from 'lucide-react';

export default function TechDocs() {
  const [copiedCode, setCopiedCode] = useState<'redis' | 'socket' | null>(null);

  const copyToClipboard = (codeType: 'redis' | 'socket', text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(codeType);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const redisCodeText = `const express = require('express');
const axios = require('axios');
const Redis = require('ioredis');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Initialize Redis Client
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const API_FOOTBALL_KEY = process.env.API_FOOTBALL_KEY;
const CACHE_TTL = 30; // Cache livescore data for 30 seconds

// API Proxy Endpoint with Redis Cache Layer
app.get('/api/matches', async (req, res) => {
  try {
    // 1. Check Redis Cache
    const cachedData = await redis.get('score808:live_matches');
    if (cachedData) {
      console.log('Serving from Redis Cache Cache-Hit ✅');
      return res.json(JSON.parse(cachedData));
    }

    // 2. Fetch fresh data from API-Football
    console.log('Fetching fresh match dataset from API-Football 🔄');
    const response = await axios.get('https://v3.football.api-sports.io/fixtures', {
      params: { live: 'all' },
      headers: {
        'x-rapidapi-key': API_FOOTBALL_KEY,
        'x-rapidapi-host': 'v3.football.api-sports.io'
      }
    });

    const matchData = response.data.response;

    // 3. Cache response in Redis with expiration
    await redis.setex('score808:live_matches', CACHE_TTL, JSON.stringify(matchData));

    return res.json(matchData);
  } catch (error) {
    console.error('Core caching endpoint error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});`;

  const socketCodeText = `// WebSocket real-time updates broadcast service
const MATCH_TICK_INTERVAL_MS = 5000;

setInterval(async () => {
  try {
    const liveMatches = await redis.get('score808:live_matches');
    if (liveMatches) {
      const parsedMatches = JSON.parse(liveMatches);
      
      // Compute score changes, events, minutes, and push to clients
      io.emit('matches:update', {
        timestamp: new Date().toISOString(),
        matches: parsedMatches
      });
      console.log('Pushed scores to connected clients via WebSockets 🚀');
    }
  } catch (err) {
    console.error('Failed to broadcast websocket scores:', err);
  }
}, MATCH_TICK_INTERVAL_MS);

// Handle individual client socket connections
io.on('connection', (socket) => {
  console.log(\`Client connected [\${socket.id}]\`);
  
  socket.on('disconnect', () => {
    console.log(\`Client disconnected [\${socket.id}]\`);
  });
});

server.listen(3000, () => {
  console.log('Score808 Engine listening on port 3000');
});`;

  return (
    <div className="space-y-8 text-slate-300" id="tech-docs-root">
      {/* Overview Card */}
      <div className="bg-[#16161a] border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden" id="tech-header-card">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-emerald-500/10 rounded-lg text-emerald-400">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white tracking-tight">API Providers & Caching Engine</h2>
            <p className="text-sm text-slate-400 font-sans mt-0.5">Architecting scale and real-time synchronization under high-traffic sports requests.</p>
          </div>
        </div>
      </div>

      {/* Comparisons Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="api-comparison-grid">
        <div className="bg-[#16161a]/80 border border-slate-800/80 rounded-xl p-5 hover:border-emerald-500/30 transition-all group" id="api-football-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-emerald-400 font-mono text-xs uppercase tracking-wider font-semibold">Most Popular</span>
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-xs rounded-full font-medium">Free/Paid</span>
          </div>
          <h3 className="text-lg font-bold text-white font-display mb-2 group-hover:text-emerald-400 transition-colors">API-Football</h3>
          <p className="text-sm text-slate-400 mb-4 leading-relaxed">
            The industry standard for starting developers. Offers extensive coverage of over 1000+ leagues, real-time score updates, detailed stats, lineups, and easy-to-use JSON payloads.
          </p>
          <ul className="space-y-2 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Low pricing & generous free tiers (100 free/day)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> 15-second response times on live match tracking
            </li>
          </ul>
        </div>

        <div className="bg-[#16161a]/80 border border-slate-800/80 rounded-xl p-5 hover:border-blue-500/30 transition-all group" id="sportradar-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-blue-400 font-mono text-xs uppercase tracking-wider font-semibold">Enterprise Choice</span>
            <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 text-xs rounded-full font-medium">Paid</span>
          </div>
          <h3 className="text-lg font-bold text-white font-display mb-2 group-hover:text-blue-400 transition-colors">Sportradar</h3>
          <p className="text-sm text-slate-400 mb-4 leading-relaxed">
            Used by national broadcasting partners and betting companies. High-end licensed feeds with ultra-precise coordinates, ball tracking, and automated graphical engine inputs.
          </p>
          <ul className="space-y-2 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" /> Official data partner of major global sports leagues
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" /> Sub-second latency via live socket feeds
            </li>
          </ul>
        </div>

        <div className="bg-[#16161a]/80 border border-slate-800/80 rounded-xl p-5 hover:border-amber-500/30 transition-all group" id="opta-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-amber-400 font-mono text-xs uppercase tracking-wider font-semibold">Deep Analytics</span>
            <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 text-xs rounded-full font-medium">Premium</span>
          </div>
          <h3 className="text-lg font-bold text-white font-display mb-2 group-hover:text-amber-400 transition-colors">Opta (Stats Perform)</h3>
          <p className="text-sm text-slate-400 mb-4 leading-relaxed">
            Unrivaled granularity focusing on mathematical models: expected goals (xG), expected assists (xA), heatmap tracking, tactical player clustering, and detailed referee logs.
          </p>
          <ul className="space-y-2 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Ultimate depth in predictive modeling parameters
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Ideal for historical machine learning predictions
            </li>
          </ul>
        </div>
      </div>

      {/* Code Snippets Section */}
      <div className="space-y-6" id="backend-architecture-code">
        <div>
          <h3 className="text-xl font-display font-medium text-white mb-1.5 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            Full-Stack Backend Implementation Guide
          </h3>
          <p className="text-sm text-slate-400">
            To scale an application like Score808 to thousands of concurrent users, you should avoid fetching third-party APIs on every browser request. Instead, compile match-days once inside a Redis caching container alongside a WebSocket server push model.
          </p>
        </div>

        {/* Redis Snippet */}
        <div className="bg-[#1c1c24] border border-slate-800 rounded-xl overflow-hidden shadow-2xl" id="redis-snippet-container">
          <div className="bg-[#24242e] px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="ml-2 text-xs font-mono text-slate-300">express-redis-cache-proxy.js</span>
            </div>
            <button
              onClick={() => copyToClipboard('redis', redisCodeText)}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 font-sans px-2.5 py-1 rounded cursor-pointer"
              id="btn-copy-redis"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedCode === 'redis' ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="p-4 overflow-x-auto text-xs font-mono text-emerald-300/90 leading-relaxed bg-[#14141a]">
            <pre className="whitespace-pre">{redisCodeText}</pre>
          </div>
        </div>

        {/* Socket IO Snippet */}
        <div className="bg-[#1c1c24] border border-slate-800 rounded-xl overflow-hidden shadow-2xl" id="socket-snippet-container">
          <div className="bg-[#24242e] px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="ml-2 text-xs font-mono text-slate-300">websocket-broadcaster.js</span>
            </div>
            <button
              onClick={() => copyToClipboard('socket', socketCodeText)}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 font-sans px-2.5 py-1 rounded cursor-pointer"
              id="btn-copy-socket"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedCode === 'socket' ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="p-4 overflow-x-auto text-xs font-mono text-emerald-300/90 leading-relaxed bg-[#14141a]">
            <pre className="whitespace-pre">{socketCodeText}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
