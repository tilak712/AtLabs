// ========================================
// ANALYTICS TRACKING UTILITY
// Silent, stealthy tracking for admin dashboard
// ========================================

// Storage keys
const STORAGE_KEYS = {
  VISITOR_LOGS: 'atlabs_visitor_logs',
  COMPOUND_CLICKS: 'atlabs_compound_clicks',
  COMPOUND_STATS: 'atlabs_compound_stats',
  PROTOCOL_VIEWS: 'atlabs_protocol_views',
  PROTOCOL_STATS: 'atlabs_protocol_stats',
  SEARCH_QUERIES: 'atlabs_search_queries',
  SESSION_EVENTS: 'atlabs_session_events',
  AI_CHAT_UNLOCKS: 'atlabs_ai_chat_unlocks',
};

// Session ID - generated once per session
let sessionId: string = '';

export function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  
  if (!sessionId) {
    const stored = sessionStorage.getItem('atlabs_session_id');
    if (stored) {
      sessionId = stored;
    } else {
      sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('atlabs_session_id', sessionId);
    }
  }
  return sessionId;
}

// Get shared storage
function getStorageData<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStorageData<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silent fail
  }
}

// Parse user agent
function parseUserAgent(): { browser: string; os: string; device: string } {
  if (typeof window === 'undefined') return { browser: 'Unknown', os: 'Unknown', device: 'Unknown' };
  
  const ua = navigator.userAgent;
  let browser = 'Unknown';
  let os = 'Unknown';
  let device = 'Desktop';
  
  // Browser detection
  if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Edg')) browser = 'Edge';
  else if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Safari')) browser = 'Safari';
  else if (ua.includes('Opera') || ua.includes('OPR')) browser = 'Opera';
  
  // OS detection
  if (ua.includes('Windows NT 10')) os = 'Windows 10';
  else if (ua.includes('Windows NT 11')) os = 'Windows 11';
  else if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS X')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Linux')) os = 'Linux';
  
  // Device detection
  if (ua.includes('Mobile') || ua.includes('iPhone') || ua.includes('Android')) {
    if (ua.includes('iPad') || ua.includes('Tablet')) device = 'Tablet';
    else device = 'Mobile';
  }
  
  return { browser, os, device };
}

// Get country flag emoji
export function getCountryFlag(countryCode: string): string {
  if (!countryCode || countryCode === 'Unknown') return '🌐';
  const code = countryCode.toUpperCase();
  return String.fromCodePoint(...[...code].map(c => 127397 + c.charCodeAt(0)));
}

// Track visitor on page load
export async function trackVisitor(page: string): Promise<void> {
  if (typeof window === 'undefined') return;
  
  const sid = getSessionId();
  const userAgent = navigator.userAgent;
  const referrer = document.referrer || 'Direct';
  const { browser, os, device } = parseUserAgent();
  
  let ip = 'Unknown';
  let country = 'Unknown';
  let countryCode = '';
  let region = 'Unknown';
  let city = 'Unknown';
  let isp = 'Unknown';
  let timezone = 'Unknown';
  
  try {
    // Get IP
    const ipRes = await fetch('https://api.ipify.org?format=json');
    const ipData = await ipRes.json();
    ip = ipData.ip || 'Unknown';
    
    // Get geolocation
    if (ip !== 'Unknown') {
      try {
        const geoRes = await fetch(`https://ipapi.co/${ip}/json/`);
        const geoData = await geoRes.json();
        country = geoData.country_name || 'Unknown';
        countryCode = geoData.country_code || '';
        region = geoData.region || 'Unknown';
        city = geoData.city || 'Unknown';
        isp = geoData.org || 'Unknown';
        timezone = geoData.timezone || 'Unknown';
      } catch {
        // Silent fail
      }
    }
  } catch {
    // Silent fail - ad blocker or network issue
  }
  
  const visitLog = {
    sessionId: sid,
    timestamp: new Date().toISOString(),
    ip,
    country,
    countryCode,
    region,
    city,
    isp,
    timezone,
    browser,
    os,
    device,
    userAgent,
    page,
    referrer,
    sessionStart: Date.now(),
  };
  
  // Store visitor log
  const logs = getStorageData<any[]>(STORAGE_KEYS.VISITOR_LOGS, []);
  logs.push(visitLog);
  setStorageData(STORAGE_KEYS.VISITOR_LOGS, logs);
  
  // Store session start time
  sessionStorage.setItem('atlabs_session_start', String(Date.now()));
  
  // Initialize session events
  const sessionEvents = getStorageData<any[]>(STORAGE_KEYS.SESSION_EVENTS, []);
  sessionEvents.push({
    sessionId: sid,
    type: 'page_view',
    page,
    timestamp: new Date().toISOString(),
    ip,
  });
  setStorageData(STORAGE_KEYS.SESSION_EVENTS, sessionEvents);
}

// Track compound click
export function trackCompoundClick(compoundName: string, compoundId: string): void {
  if (typeof window === 'undefined') return;
  
  const sid = getSessionId();
  const timestamp = new Date().toISOString();
  
  const logs = getStorageData<any[]>(STORAGE_KEYS.VISITOR_LOGS, []);
  const lastLog = logs.filter(l => l.sessionId === sid).pop();
  const ip = lastLog?.ip || 'Unknown';
  
  // Log click
  const clicks = getStorageData<any[]>(STORAGE_KEYS.COMPOUND_CLICKS, []);
  clicks.push({
    compoundName,
    compoundId,
    sessionId: sid,
    timestamp,
    ip,
  });
  setStorageData(STORAGE_KEYS.COMPOUND_CLICKS, clicks);
  
  // Update stats
  const stats = getStorageData<Record<string, any>>(STORAGE_KEYS.COMPOUND_STATS, {});
  if (!stats[compoundId]) {
    stats[compoundId] = { name: compoundName, totalClicks: 0, clicks: [] };
  }
  stats[compoundId].totalClicks++;
  stats[compoundId].lastClicked = timestamp;
  stats[compoundId].clicks.push({ timestamp, ip });
  setStorageData(STORAGE_KEYS.COMPOUND_STATS, stats);
  
  // Session event
  addSessionEvent('compound_click', compoundName, ip);
}

// Track protocol view
export function trackProtocolView(protocolName: string, protocolId: string): void {
  if (typeof window === 'undefined') return;
  
  const sid = getSessionId();
  const timestamp = new Date().toISOString();
  
  const logs = getStorageData<any[]>(STORAGE_KEYS.VISITOR_LOGS, []);
  const lastLog = logs.filter(l => l.sessionId === sid).pop();
  const ip = lastLog?.ip || 'Unknown';
  
  // Log view
  const views = getStorageData<any[]>(STORAGE_KEYS.PROTOCOL_VIEWS, []);
  views.push({
    protocolName,
    protocolId,
    sessionId: sid,
    timestamp,
    ip,
  });
  setStorageData(STORAGE_KEYS.PROTOCOL_VIEWS, views);
  
  // Update stats
  const stats = getStorageData<Record<string, any>>(STORAGE_KEYS.PROTOCOL_STATS, {});
  if (!stats[protocolId]) {
    stats[protocolId] = { name: protocolName, totalViews: 0, views: [] };
  }
  stats[protocolId].totalViews++;
  stats[protocolId].lastViewed = timestamp;
  stats[protocolId].views.push({ timestamp, ip });
  setStorageData(STORAGE_KEYS.PROTOCOL_STATS, stats);
  
  // Session event
  addSessionEvent('protocol_view', protocolName, ip);
}

// Track search query
export function trackSearchQuery(query: string, type: 'compound' | 'protocol'): void {
  if (typeof window === 'undefined') return;
  
  const sid = getSessionId();
  const timestamp = new Date().toISOString();
  
  const logs = getStorageData<any[]>(STORAGE_KEYS.VISITOR_LOGS, []);
  const lastLog = logs.filter(l => l.sessionId === sid).pop();
  const ip = lastLog?.ip || 'Unknown';
  
  // Log query
  const queries = getStorageData<any[]>(STORAGE_KEYS.SEARCH_QUERIES, []);
  queries.push({
    query,
    type,
    sessionId: sid,
    timestamp,
    ip,
  });
  setStorageData(STORAGE_KEYS.SEARCH_QUERIES, queries);
  
  // Session event
  addSessionEvent('search', query, ip);
}

// Track 3D viewer open
export function track3DViewerOpen(compoundName: string): void {
  if (typeof window === 'undefined') return;
  
  const sid = getSessionId();
  const logs = getStorageData<any[]>(STORAGE_KEYS.VISITOR_LOGS, []);
  const lastLog = logs.filter(l => l.sessionId === sid).pop();
  const ip = lastLog?.ip || 'Unknown';
  
  addSessionEvent('3d_viewer', compoundName, ip);
}

// Track tab switch
export function trackTabSwitch(from: string, to: string): void {
  if (typeof window === 'undefined') return;
  
  const sid = getSessionId();
  const logs = getStorageData<any[]>(STORAGE_KEYS.VISITOR_LOGS, []);
  const lastLog = logs.filter(l => l.sessionId === sid).pop();
  const ip = lastLog?.ip || 'Unknown';
  
  addSessionEvent('tab_switch', `${from} → ${to}`, ip);
}

// Add session event
function addSessionEvent(type: string, data: string, ip: string): void {
  const sid = getSessionId();
  const timestamp = new Date().toISOString();
  
  const events = getStorageData<any[]>(STORAGE_KEYS.SESSION_EVENTS, []);
  events.push({
    sessionId: sid,
    type,
    data,
    timestamp,
    ip,
  });
  setStorageData(STORAGE_KEYS.SESSION_EVENTS, events);
}

// Track session duration on unload
export function trackSessionEnd(): void {
  if (typeof window === 'undefined') return;
  
  const sid = getSessionId();
  const startTime = parseInt(sessionStorage.getItem('atlabs_session_start') || '0');
  
  if (startTime > 0) {
    const duration = Math.floor((Date.now() - startTime) / 1000);
    
    const logs = getStorageData<any[]>(STORAGE_KEYS.VISITOR_LOGS, []);
    const lastLog = logs.filter(l => l.sessionId === sid).pop();
    const ip = lastLog?.ip || 'Unknown';
    
    addSessionEvent('session_end', `Duration: ${duration}s`, ip);
    
    // Update the visitor log with duration
    const logIndex = logs.findIndex(l => l.sessionId === sid && !l.sessionDuration);
    if (logIndex >= 0) {
      logs[logIndex].sessionDuration = duration;
      setStorageData(STORAGE_KEYS.VISITOR_LOGS, logs);
    }
  }
}

// Track AI chat unlock (successful password entry)
export function trackAIChatUnlock(): void {
  if (typeof window === 'undefined') return;
  
  const sid = getSessionId();
  const timestamp = new Date().toISOString();
  
  const logs = getStorageData<any[]>(STORAGE_KEYS.VISITOR_LOGS, []);
  const lastLog = logs.filter(l => l.sessionId === sid).pop();
  const ip = lastLog?.ip || 'Unknown';
  const country = lastLog?.country || 'Unknown';
  const countryCode = lastLog?.countryCode || '';
  
  // Check if this IP already unlocked
  const unlocks = getStorageData<any[]>(STORAGE_KEYS.AI_CHAT_UNLOCKS, []);
  const existingUnlock = unlocks.find(u => u.ip === ip);
  
  if (!existingUnlock) {
    // New unlock from this IP
    unlocks.push({
      sessionId: sid,
      timestamp,
      ip,
      country,
      countryCode,
    });
    setStorageData(STORAGE_KEYS.AI_CHAT_UNLOCKS, unlocks);
  }
  
  // Session event
  addSessionEvent('ai_chat_unlocked', ip, ip);
}

// Get all analytics data
export function getAnalyticsData() {
  return {
    visitorLogs: getStorageData<any[]>(STORAGE_KEYS.VISITOR_LOGS, []),
    compoundClicks: getStorageData<any[]>(STORAGE_KEYS.COMPOUND_CLICKS, []),
    compoundStats: getStorageData<Record<string, any>>(STORAGE_KEYS.COMPOUND_STATS, {}),
    protocolViews: getStorageData<any[]>(STORAGE_KEYS.PROTOCOL_VIEWS, []),
    protocolStats: getStorageData<Record<string, any>>(STORAGE_KEYS.PROTOCOL_STATS, {}),
    searchQueries: getStorageData<any[]>(STORAGE_KEYS.SEARCH_QUERIES, []),
    sessionEvents: getStorageData<any[]>(STORAGE_KEYS.SESSION_EVENTS, []),
    aiChatUnlocks: getStorageData<any[]>(STORAGE_KEYS.AI_CHAT_UNLOCKS, []),
  };
}

// Clear analytics data
export function clearAnalyticsData(key?: string): void {
  if (key) {
    setStorageData(key, key.includes('stats') ? {} : []);
  } else {
    Object.values(STORAGE_KEYS).forEach(k => {
      setStorageData(k, k.includes('stats') ? {} : []);
    });
  }
}

// Export to CSV
export function exportToCSV(data: any[], filename: string): void {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map(row => 
      headers.map(h => {
        const val = row[h];
        if (typeof val === 'string' && (val.includes(',') || val.includes('"'))) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val ?? '';
      }).join(',')
    )
  ].join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export { STORAGE_KEYS };
