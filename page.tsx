'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lock, Users, Eye, MousePointer, Search, Clock, Globe, 
  Monitor, Smartphone, Tablet, Download, Trash2, RefreshCw,
  TrendingUp, MapPin, Activity, BarChart3, PieChart, Globe2,
  ChevronDown, ChevronUp, X, Check, AlertTriangle
} from 'lucide-react';
import { 
  getAnalyticsData, clearAnalyticsData, exportToCSV, getCountryFlag, STORAGE_KEYS 
} from '@/lib/analytics';

// Admin password
const ADMIN_PASSWORD = 'ATLABS677777';

// ========================================
// PASSWORD GATE
// ========================================
function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem('atlabs_admin_auth', 'true');
      onUnlock();
    } else {
      setError(true);
      setAttempts(a => a + 1);
      setPassword('');
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-black to-purple-900/20" />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-sm px-6"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
            <Lock className="w-8 h-8 text-white/40" />
          </div>
          <h1 className="text-xl font-bold text-white mb-1">Admin Access</h1>
          <p className="text-sm text-gray-500">Enter password to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 text-white text-center text-lg tracking-widest placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50"
            autoFocus
          />
          
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-red-400 text-sm text-center"
              >
                Access denied
              </motion.p>
            )}
          </AnimatePresence>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-white text-black font-semibold hover:bg-gray-100 transition-colors"
          >
            Unlock
          </button>
        </form>

        {attempts >= 3 && (
          <p className="mt-4 text-xs text-gray-600 text-center">
            Multiple failed attempts detected
          </p>
        )}
      </motion.div>
    </div>
  );
}

// ========================================
// STAT CARD
// ========================================
function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  color = 'cyan',
  trend 
}: { 
  title: string; 
  value: string | number; 
  subtitle?: string;
  icon: React.ElementType; 
  color?: string;
  trend?: { value: number; label: string };
}) {
  const colorClasses: Record<string, string> = {
    cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/20',
    green: 'from-green-500/20 to-green-500/5 border-green-500/20',
    purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/20',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/20',
    blue: 'from-blue-500/20 to-blue-500/5 border-blue-500/20',
    red: 'from-red-500/20 to-red-500/5 border-red-500/20',
  };

  const iconColors: Record<string, string> = {
    cyan: 'text-cyan-400',
    green: 'text-green-400',
    purple: 'text-purple-400',
    amber: 'text-amber-400',
    blue: 'text-blue-400',
    red: 'text-red-400',
  };

  return (
    <div className={`relative p-5 rounded-xl bg-gradient-to-br ${colorClasses[color]} border overflow-hidden`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{title}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <Icon className={`w-6 h-6 ${iconColors[color]} opacity-50`} />
      </div>
      {trend && (
        <div className="flex items-center gap-1 mt-2">
          <TrendingUp className={`w-3 h-3 ${trend.value >= 0 ? 'text-green-400' : 'text-red-400'}`} />
          <span className={`text-xs ${trend.value >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend.value >= 0 ? '+' : ''}{trend.value}%
          </span>
          <span className="text-xs text-gray-500">{trend.label}</span>
        </div>
      )}
    </div>
  );
}

// ========================================
// VISITOR LOG TABLE
// ========================================
function VisitorLogTable({ logs, onExport }: { logs: any[]; onExport: () => void }) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('timestamp');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const filteredLogs = useMemo(() => {
    let result = [...logs];
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(log => 
        log.ip?.toLowerCase().includes(s) ||
        log.country?.toLowerCase().includes(s) ||
        log.city?.toLowerCase().includes(s) ||
        log.browser?.toLowerCase().includes(s) ||
        log.os?.toLowerCase().includes(s)
      );
    }
    result.sort((a, b) => {
      const aVal = a[sortKey] || '';
      const bVal = b[sortKey] || '';
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [logs, search, sortKey, sortDir]);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  return (
    <div className="card-apple overflow-hidden">
      <div className="p-4 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Visitor Logs</h3>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-500/50"
          />
          <button
            onClick={onExport}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-black/90 backdrop-blur-sm">
            <tr className="border-b border-white/5">
              {[
                ['timestamp', 'Time'],
                ['ip', 'IP'],
                ['country', 'Country'],
                ['city', 'City'],
                ['browser', 'Browser'],
                ['os', 'OS'],
                ['device', 'Device'],
                ['sessionDuration', 'Duration'],
              ].map(([key, label]) => (
                <th
                  key={key}
                  onClick={() => toggleSort(key)}
                  className="px-4 py-3 text-left text-xs text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    {label}
                    {sortKey === key && (
                      sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map((log, i) => (
              <motion.tr
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.01 }}
                onClick={() => setExpandedRow(expandedRow === log.sessionId ? null : log.sessionId)}
                className="border-b border-white/5 hover:bg-white/5 cursor-pointer"
              >
                <td className="px-4 py-3 text-gray-300 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-gray-300 font-mono text-xs">{log.ip}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-2">
                    <span>{getCountryFlag(log.countryCode)}</span>
                    <span className="text-gray-300">{log.country}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400">{log.city || log.region || '-'}</td>
                <td className="px-4 py-3 text-gray-400">{log.browser}</td>
                <td className="px-4 py-3 text-gray-400">{log.os}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs ${
                    log.device === 'Desktop' ? 'bg-blue-500/20 text-blue-400' :
                    log.device === 'Mobile' ? 'bg-green-500/20 text-green-400' :
                    'bg-purple-500/20 text-purple-400'
                  }`}>
                    {log.device}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400">
                  {log.sessionDuration ? `${log.sessionDuration}s` : '-'}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {filteredLogs.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          No visitor logs yet
        </div>
      )}
    </div>
  );
}

// ========================================
// COMPOUND ANALYTICS
// ========================================
function CompoundAnalytics({ stats, clicks }: { stats: Record<string, any>; clicks: any[] }) {
  const sortedCompounds = useMemo(() => {
    const compounds = Object.entries(stats).map(([id, data]) => ({
      id,
      name: data.name,
      totalClicks: data.totalClicks || 0,
      lastClicked: data.lastClicked,
    }));
    return compounds.sort((a, b) => b.totalClicks - a.totalClicks);
  }, [stats]);

  const todayClicks = useMemo(() => {
    const today = new Date().toDateString();
    return clicks.filter(c => new Date(c.timestamp).toDateString() === today).length;
  }, [clicks]);

  const maxClicks = sortedCompounds[0]?.totalClicks || 1;

  return (
    <div className="card-apple p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Compound Analytics</h3>
        <span className="text-sm text-gray-400">{sortedCompounds.length} compounds tracked</span>
      </div>

      {/* Bar Chart */}
      <div className="space-y-2 mb-6 max-h-[300px] overflow-y-auto">
        {sortedCompounds.slice(0, 15).map((compound, i) => (
          <div key={compound.id} className="flex items-center gap-3">
            <div className="w-28 text-xs text-gray-400 truncate">{compound.name}</div>
            <div className="flex-1 h-6 bg-white/5 rounded overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(compound.totalClicks / maxClicks) * 100}%` }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className={`h-full rounded ${
                  i === 0 ? 'bg-gradient-to-r from-amber-500 to-amber-400' :
                  i === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-300' :
                  i === 2 ? 'bg-gradient-to-r from-amber-700 to-amber-600' :
                  'bg-gradient-to-r from-cyan-500 to-cyan-400'
                }`}
              />
            </div>
            <div className="w-12 text-right text-sm text-white font-medium">
              {compound.totalClicks}
            </div>
          </div>
        ))}
      </div>

      {/* Stats Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              <th className="px-3 py-2 text-left text-xs text-gray-400">Compound</th>
              <th className="px-3 py-2 text-right text-xs text-gray-400">Total</th>
              <th className="px-3 py-2 text-right text-xs text-gray-400">Last Clicked</th>
            </tr>
          </thead>
          <tbody>
            {sortedCompounds.slice(0, 10).map((compound, i) => (
              <tr key={compound.id} className="border-b border-white/5">
                <td className="px-3 py-2 text-gray-300">
                  {i < 3 && (
                    <span className={`inline-block w-5 h-5 rounded text-center text-xs font-bold mr-2 ${
                      i === 0 ? 'bg-amber-500 text-black' :
                      i === 1 ? 'bg-gray-400 text-black' :
                      'bg-amber-700 text-white'
                    }`}>
                      {i + 1}
                    </span>
                  )}
                  {compound.name}
                </td>
                <td className="px-3 py-2 text-right text-white font-medium">{compound.totalClicks}</td>
                <td className="px-3 py-2 text-right text-gray-500 text-xs">
                  {compound.lastClicked ? new Date(compound.lastClicked).toLocaleDateString() : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ========================================
// PROTOCOL ANALYTICS
// ========================================
function ProtocolAnalytics({ stats, views }: { stats: Record<string, any>; views: any[] }) {
  const sortedProtocols = useMemo(() => {
    const protocols = Object.entries(stats).map(([id, data]) => ({
      id,
      name: data.name,
      totalViews: data.totalViews || 0,
      lastViewed: data.lastViewed,
    }));
    return protocols.sort((a, b) => b.totalViews - a.totalViews);
  }, [stats]);

  const maxViews = sortedProtocols[0]?.totalViews || 1;

  return (
    <div className="card-apple p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Protocol Analytics</h3>
        <span className="text-sm text-gray-400">{sortedProtocols.length} protocols tracked</span>
      </div>

      {/* Bar Chart */}
      <div className="space-y-2 mb-6 max-h-[300px] overflow-y-auto">
        {sortedProtocols.slice(0, 15).map((protocol, i) => (
          <div key={protocol.id} className="flex items-center gap-3">
            <div className="w-28 text-xs text-gray-400 truncate">{protocol.name}</div>
            <div className="flex-1 h-6 bg-white/5 rounded overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(protocol.totalViews / maxViews) * 100}%` }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className={`h-full rounded ${
                  i === 0 ? 'bg-gradient-to-r from-purple-500 to-purple-400' :
                  i === 1 ? 'bg-gradient-to-r from-blue-500 to-blue-400' :
                  i === 2 ? 'bg-gradient-to-r from-teal-500 to-teal-400' :
                  'bg-gradient-to-r from-green-500 to-green-400'
                }`}
              />
            </div>
            <div className="w-12 text-right text-sm text-white font-medium">
              {protocol.totalViews}
            </div>
          </div>
        ))}
      </div>

      {sortedProtocols.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          No protocol views yet
        </div>
      )}
    </div>
  );
}

// ========================================
// SEARCH ANALYTICS
// ========================================
function SearchAnalytics({ queries }: { queries: any[] }) {
  const searchStats = useMemo(() => {
    const counts: Record<string, { count: number; lastSearched: string; ips: string[] }> = {};
    queries.forEach(q => {
      if (!counts[q.query]) {
        counts[q.query] = { count: 0, lastSearched: '', ips: [] };
      }
      counts[q.query].count++;
      counts[q.query].lastSearched = q.timestamp;
      if (!counts[q.query].ips.includes(q.ip)) {
        counts[q.query].ips.push(q.ip);
      }
    });
    return Object.entries(counts)
      .map(([query, data]) => ({ query, ...data }))
      .sort((a, b) => b.count - a.count);
  }, [queries]);

  return (
    <div className="card-apple p-5">
      <h3 className="text-lg font-semibold text-white mb-4">Search Analytics</h3>
      
      {searchStats.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          No searches yet
        </div>
      ) : (
        <div className="space-y-2 max-h-[300px] overflow-y-auto">
          {searchStats.slice(0, 20).map((s, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
              <div>
                <p className="text-white font-medium">"{s.query}"</p>
                <p className="text-xs text-gray-500">
                  {s.count} searches • {s.ips.length} unique IPs
                </p>
              </div>
              <div className="text-right">
                <p className="text-cyan-400 font-bold">{s.count}</p>
                <p className="text-xs text-gray-500">
                  {new Date(s.lastSearched).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========================================
// GEO MAP
// ========================================
function GeoMap({ logs }: { logs: any[] }) {
  const countryStats = useMemo(() => {
    const counts: Record<string, { count: number; code: string }> = {};
    logs.forEach(log => {
      if (log.country && log.country !== 'Unknown') {
        const key = log.country;
        if (!counts[key]) {
          counts[key] = { count: 0, code: log.countryCode || '' };
        }
        counts[key].count++;
      }
    });
    return Object.entries(counts)
      .map(([country, data]) => ({ country, ...data }))
      .sort((a, b) => b.count - a.count);
  }, [logs]);

  return (
    <div className="card-apple p-5">
      <h3 className="text-lg font-semibold text-white mb-4">Geographic Distribution</h3>
      
      {countryStats.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          No geo data yet
        </div>
      ) : (
        <div className="space-y-2">
          {countryStats.slice(0, 15).map((c, i) => (
            <div key={i} className="flex items-center justify-between p-2 rounded bg-white/5">
              <div className="flex items-center gap-2">
                <span className="text-xl">{getCountryFlag(c.code)}</span>
                <span className="text-gray-300">{c.country}</span>
              </div>
              <span className="text-white font-medium">{c.count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========================================
// DEVICE/BROWSER BREAKDOWN
// ========================================
function DeviceBreakdown({ logs }: { logs: any[] }) {
  const stats = useMemo(() => {
    const browsers: Record<string, number> = {};
    const os: Record<string, number> = {};
    const devices: Record<string, number> = {};
    
    logs.forEach(log => {
      if (log.browser) {
        browsers[log.browser] = (browsers[log.browser] || 0) + 1;
      }
      if (log.os) {
        os[log.os] = (os[log.os] || 0) + 1;
      }
      if (log.device) {
        devices[log.device] = (devices[log.device] || 0) + 1;
      }
    });
    
    return {
      browsers: Object.entries(browsers).sort((a, b) => b[1] - a[1]),
      os: Object.entries(os).sort((a, b) => b[1] - a[1]),
      devices: Object.entries(devices).sort((a, b) => b[1] - a[1]),
    };
  }, [logs]);

  const total = logs.length || 1;

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {/* Browser */}
      <div className="card-apple p-5">
        <h4 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
          <Monitor className="w-4 h-4" /> Browsers
        </h4>
        {stats.browsers.slice(0, 5).map(([name, count], i) => (
          <div key={name} className="mb-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-300">{name}</span>
              <span className="text-gray-500">{Math.round((count / total) * 100)}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded overflow-hidden">
              <div 
                className="h-full bg-cyan-500 rounded"
                style={{ width: `${(count / total) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* OS */}
      <div className="card-apple p-5">
        <h4 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
          <Globe className="w-4 h-4" /> Operating Systems
        </h4>
        {stats.os.slice(0, 5).map(([name, count], i) => (
          <div key={name} className="mb-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-300">{name}</span>
              <span className="text-gray-500">{Math.round((count / total) * 100)}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded overflow-hidden">
              <div 
                className="h-full bg-purple-500 rounded"
                style={{ width: `${(count / total) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Device */}
      <div className="card-apple p-5">
        <h4 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
          <Smartphone className="w-4 h-4" /> Device Types
        </h4>
        {stats.devices.map(([name, count]) => (
          <div key={name} className="mb-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-300 flex items-center gap-2">
                {name === 'Desktop' && <Monitor className="w-3 h-3" />}
                {name === 'Mobile' && <Smartphone className="w-3 h-3" />}
                {name === 'Tablet' && <Tablet className="w-3 h-3" />}
                {name}
              </span>
              <span className="text-gray-500">{Math.round((count / total) * 100)}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded overflow-hidden">
              <div 
                className={`h-full rounded ${
                  name === 'Desktop' ? 'bg-blue-500' :
                  name === 'Mobile' ? 'bg-green-500' :
                  'bg-amber-500'
                }`}
                style={{ width: `${(count / total) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ========================================
// AI CHAT USERS ANALYTICS
// ========================================
function AIChatUsersAnalytics({ unlocks }: { unlocks: any[] }) {
  const stats = useMemo(() => {
    const uniqueIPs = unlocks.map(u => u.ip);
    const today = new Date().toDateString();
    const todayUnlocks = unlocks.filter(u => new Date(u.timestamp).toDateString() === today);
    
    // Group by country
    const byCountry: Record<string, number> = {};
    unlocks.forEach(u => {
      if (u.country && u.country !== 'Unknown') {
        byCountry[u.country] = (byCountry[u.country] || 0) + 1;
      }
    });
    
    return {
      totalUsers: unlocks.length,
      todayUsers: todayUnlocks.length,
      byCountry: Object.entries(byCountry).sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  }, [unlocks]);

  return (
    <div className="card-apple p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Lock className="w-5 h-5 text-green-400" />
          AI Chat Paid Users
        </h3>
        <span className="text-sm text-gray-400">{unlocks.length} unique users</span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
          <p className="text-xs text-gray-400 mb-1">Total Paid Users</p>
          <p className="text-3xl font-bold text-green-400">{stats.totalUsers}</p>
          <p className="text-xs text-gray-500 mt-1">Unique IPs unlocked</p>
        </div>
        <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
          <p className="text-xs text-gray-400 mb-1">Today</p>
          <p className="text-3xl font-bold text-cyan-400">{stats.todayUsers}</p>
          <p className="text-xs text-gray-500 mt-1">New users today</p>
        </div>
      </div>

      {/* Warning if too many users */}
      {stats.totalUsers > 10 && (
        <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <p className="text-xs text-amber-400 flex items-center gap-2">
            ⚠️ {stats.totalUsers} unique users have accessed AI chat. 
            {stats.totalUsers > 20 ? ' Password may be leaked!' : ' Monitor for unusual activity.'}
          </p>
        </div>
      )}

      {/* Top Countries */}
      {stats.byCountry.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-gray-400 mb-2">Top Countries</p>
          <div className="flex flex-wrap gap-2">
            {stats.byCountry.map(([country, count]) => (
              <span key={country} className="px-2 py-1 rounded bg-white/5 text-xs text-gray-300">
                {country}: {count}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* User List */}
      <div className="space-y-2 max-h-[300px] overflow-y-auto">
        {unlocks.slice(-20).reverse().map((unlock, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="flex items-center justify-between p-3 rounded-lg bg-green-500/10 border border-green-500/20"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">✅</span>
              <div>
                <p className="text-sm text-white font-mono">{unlock.ip}</p>
                <p className="text-xs text-gray-500">
                  {getCountryFlag(unlock.countryCode)} {unlock.country}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">
                {new Date(unlock.timestamp).toLocaleDateString()}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(unlock.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {unlocks.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          No paid users yet
        </div>
      )}
    </div>
  );
}

// ========================================
// REAL-TIME FEED
// ========================================
function RealTimeFeed({ events }: { events: any[] }) {
  const recentEvents = events
    .slice(-20)
    .reverse()
    .map(e => {
      const timeAgo = getTimeAgo(e.timestamp);
      let icon = '🌐';
      let text = '';
      
      switch (e.type) {
        case 'page_view':
          icon = '🌐';
          text = `Page view: ${e.page || 'Unknown'}`;
          break;
        case 'compound_click':
          icon = '🔬';
          text = `Compound clicked: ${e.data}`;
          break;
        case 'protocol_view':
          icon = '📄';
          text = `Protocol viewed: ${e.data}`;
          break;
        case 'search':
          icon = '🔍';
          text = `Search: "${e.data}"`;
          break;
        case '3d_viewer':
          icon = '🎯';
          text = `3D Viewer: ${e.data}`;
          break;
        case 'tab_switch':
          icon = '📑';
          text = `Tab switch: ${e.data}`;
          break;
        case 'ai_chat_unlocked':
          icon = '🔓';
          text = `AI Chat unlocked: ${e.data}`;
          break;
        default:
          icon = '📌';
          text = `${e.type}: ${e.data || ''}`;
      }
      
      return { ...e, icon, text, timeAgo };
    });

  function getTimeAgo(timestamp: string): string {
    const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  return (
    <div className="card-apple p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Activity className="w-5 h-5 text-green-400 animate-pulse" />
          Live Activity Feed
        </h3>
        <span className="text-xs text-gray-500">Last 20 events</span>
      </div>
      
      <div className="space-y-2 max-h-[300px] overflow-y-auto">
        {recentEvents.map((e, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 p-2 rounded bg-white/5"
          >
            <span className="text-lg">{e.icon}</span>
            <span className="flex-1 text-sm text-gray-300">{e.text}</span>
            <span className="text-xs text-gray-500">{e.timeAgo}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ========================================
// MAIN ADMIN DASHBOARD
// ========================================
export default function AdminDashboard() {
  const [isAuthed, setIsAuthed] = useState(false);
  const [data, setData] = useState(getAnalyticsData());
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const authed = sessionStorage.getItem('atlabs_admin_auth') === 'true';
    setIsAuthed(authed);
  }, []);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setData(getAnalyticsData());
      setRefreshKey(k => k + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setData(getAnalyticsData());
    setRefreshKey(k => k + 1);
  };

  const handleClearData = (key?: string) => {
    if (confirm('Are you sure you want to clear this data? This cannot be undone.')) {
      clearAnalyticsData(key);
      handleRefresh();
    }
  };

  const handleExportVisitors = () => {
    exportToCSV(data.visitorLogs, 'atlabs_visitors');
  };

  // Calculate stats
  const stats = useMemo(() => {
    const logs = data.visitorLogs;
    const uniqueIPs = new Set(logs.map(l => l.ip)).size;
    const totalVisits = logs.length;
    
    const today = new Date().toDateString();
    const visitsToday = logs.filter(l => new Date(l.timestamp).toDateString() === today).length;
    
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const visitsThisWeek = logs.filter(l => new Date(l.timestamp).getTime() > weekAgo).length;
    
    const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const visitsThisMonth = logs.filter(l => new Date(l.timestamp).getTime() > monthAgo).length;
    
    const avgDuration = logs
      .filter(l => l.sessionDuration)
      .reduce((sum, l, _, arr) => sum + l.sessionDuration / arr.length, 0);
    
    const referrers: Record<string, number> = {};
    logs.forEach(l => {
      if (l.referrer) {
        referrers[l.referrer] = (referrers[l.referrer] || 0) + 1;
      }
    });
    const topReferrer = Object.entries(referrers).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Direct';
    
    return {
      uniqueIPs,
      totalVisits,
      visitsToday,
      visitsThisWeek,
      visitsThisMonth,
      avgDuration: Math.round(avgDuration),
      topReferrer,
    };
  }, [data.visitorLogs, refreshKey]);

  if (!isAuthed) {
    return <PasswordGate onUnlock={() => setIsAuthed(true)} />;
  }

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-white/5 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">ATLabs Analytics</h1>
            <p className="text-xs text-gray-500">Admin Dashboard • Hidden</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              <RefreshCw className="w-5 h-5 text-gray-400" />
            </button>
            <button
              onClick={() => handleClearData()}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* SECTION A - Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title="Unique Visitors"
            value={stats.uniqueIPs}
            icon={Users}
            color="cyan"
          />
          <StatCard
            title="Total Visits"
            value={stats.totalVisits}
            icon={Eye}
            color="green"
          />
          <StatCard
            title="Visits Today"
            value={stats.visitsToday}
            icon={Activity}
            color="purple"
          />
          <StatCard
            title="This Week"
            value={stats.visitsThisWeek}
            icon={TrendingUp}
            color="blue"
          />
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title="This Month"
            value={stats.visitsThisMonth}
            icon={Globe}
            color="amber"
          />
          <StatCard
            title="Avg Session"
            value={stats.avgDuration ? `${stats.avgDuration}s` : '-'}
            icon={Clock}
            color="cyan"
          />
          <StatCard
            title="Compound Clicks"
            value={data.compoundClicks.length}
            icon={MousePointer}
            color="green"
          />
          <StatCard
            title="Protocol Views"
            value={data.protocolViews.length}
            icon={Eye}
            color="purple"
          />
          <StatCard
            title="AI Chat Users"
            value={data.aiChatUnlocks?.length || 0}
            icon={Lock}
            color="green"
            subtitle="Paid users"
          />
        </div>

        {/* SECTION B - Visitor Log Table */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            Visitor Logs
          </h2>
          <VisitorLogTable logs={data.visitorLogs} onExport={handleExportVisitors} />
        </section>

        {/* SECTION C & D - Compound & Protocol Analytics */}
        <div className="grid md:grid-cols-2 gap-6">
          <section>
            <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <MousePointer className="w-5 h-5 text-green-400" />
              Compound Analytics
            </h2>
            <CompoundAnalytics stats={data.compoundStats} clicks={data.compoundClicks} />
          </section>
          
          <section>
            <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-purple-400" />
              Protocol Analytics
            </h2>
            <ProtocolAnalytics stats={data.protocolStats} views={data.protocolViews} />
          </section>
        </div>

        {/* SECTION E - Search Analytics */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <Search className="w-5 h-5 text-amber-400" />
            Search Analytics
          </h2>
          <SearchAnalytics queries={data.searchQueries} />
        </section>

        {/* SECTION F - Geo Map */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-400" />
            Geographic Distribution
          </h2>
          <GeoMap logs={data.visitorLogs} />
        </section>

        {/* SECTION G - Device/Browser Breakdown */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <Monitor className="w-5 h-5 text-cyan-400" />
            Device & Browser Breakdown
          </h2>
          <DeviceBreakdown logs={data.visitorLogs} />
        </section>

        {/* SECTION H - AI Chat Users */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <Lock className="w-5 h-5 text-green-400" />
            AI Chat Paid Users
          </h2>
          <AIChatUsersAnalytics unlocks={data.aiChatUnlocks || []} />
        </section>

        {/* SECTION I - Real-Time Feed */}
        <section>
          <RealTimeFeed events={data.sessionEvents} />
        </section>
      </div>
    </div>
  );
}
