import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function AttackOriginMap({ setCurrentPage, setSelectedTransaction }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('all'); // 'all' | 'threats' | 'cleared'
  const [selectedNode, setSelectedNode] = useState(null);

  // Central Gateway (National Shield Hub in Mumbai / Bengaluru)
  const hub = { x: 685, y: 235, label: 'FraudShield National Hub (Mumbai / RBI Gateway)' };

  const nodes = [
    {
      id: 'TH-01',
      city: 'Lagos',
      country: 'Nigeria',
      flag: '🇳🇬',
      ip: '197.210.226.44',
      type: 'threat',
      x: 505,
      y: 265,
      riskScore: 0.94,
      amount: '₹3,95,000.00',
      status: 'Blocked',
      pattern: 'Rapid Card Testing Burst',
      details: '7 card verification attempts in under 12 seconds targeting Indian merchant gateways.',
      timestamp: '2 mins ago',
    },
    {
      id: 'TH-02',
      city: 'St. Petersburg',
      country: 'Russia',
      flag: '🇷🇺',
      ip: '185.220.101.5',
      type: 'threat',
      x: 585,
      y: 125,
      riskScore: 0.91,
      amount: '₹10,50,000.00',
      status: 'Blocked',
      pattern: 'Tor Exit Relay & Credential Stuffing',
      details: 'Traffic routed through a known darknet Tor exit node attempting automated account takeover.',
      timestamp: '4 mins ago',
    },
    {
      id: 'TH-03',
      city: 'Panama City',
      country: 'Panama',
      flag: '🇵🇦',
      ip: '190.140.88.19',
      type: 'threat',
      x: 275,
      y: 245,
      riskScore: 0.88,
      amount: '₹6,80,000.00',
      status: 'Blocked',
      pattern: 'High-Velocity Shell Merchant',
      details: 'Sudden spike in high-denomination wire attempts from newly incorporated entity.',
      timestamp: '8 mins ago',
    },
    {
      id: 'TH-04',
      city: 'Singapore',
      country: 'Singapore (Proxy)',
      flag: '🇸🇬',
      ip: '103.253.25.10',
      type: 'threat',
      x: 755,
      y: 270,
      riskScore: 0.86,
      amount: '₹5,15,000.00',
      status: 'Blocked',
      pattern: 'VPN Geo-Spoofing & Camouflage',
      details: 'Browser timezone mismatched with IP ASN geolocation header by +8 hours.',
      timestamp: '11 mins ago',
    },
    {
      id: 'TH-05',
      city: 'Bucharest',
      country: 'Romania',
      flag: '🇷🇴',
      ip: '86.120.44.112',
      type: 'threat',
      x: 555,
      y: 155,
      riskScore: 0.79,
      amount: '₹2,60,000.00',
      status: 'Blocked',
      pattern: 'Distributed Botnet Cycling',
      details: 'Signature matches automated script testing stolen RuPay/Visa card batches.',
      timestamp: '15 mins ago',
    },
    {
      id: 'CL-01',
      city: 'Bengaluru',
      country: 'India (Karnataka)',
      flag: '🇮🇳',
      ip: '106.51.72.18',
      type: 'cleared',
      x: 692,
      y: 242,
      riskScore: 0.02,
      amount: '₹1,450.00',
      status: 'Approved',
      pattern: 'UPI P2M Payment (Verified)',
      details: 'Known smartphone device, verified residential ISP, matching cardholder PIN code.',
      timestamp: '1 min ago',
    },
    {
      id: 'CL-02',
      city: 'Mumbai',
      country: 'India (Maharashtra)',
      flag: '🇮🇳',
      ip: '115.240.10.88',
      type: 'cleared',
      x: 685,
      y: 235,
      riskScore: 0.04,
      amount: '₹4,890.00',
      status: 'Approved',
      pattern: 'RuPay 2-Factor OTP Cleared',
      details: 'Verified OTP on domestic mobile banking app with zero dispute history.',
      timestamp: '3 mins ago',
    },
    {
      id: 'CL-03',
      city: 'New Delhi',
      country: 'India (NCR)',
      flag: '🇮🇳',
      ip: '122.161.45.2',
      type: 'cleared',
      x: 688,
      y: 215,
      riskScore: 0.03,
      amount: '₹2,840.00',
      status: 'Approved',
      pattern: 'IRCTC Railway Booking',
      details: 'Government railway ticketing reservation with instant bank authorization.',
      timestamp: '6 mins ago',
    },
    {
      id: 'CL-04',
      city: 'Hyderabad',
      country: 'India (Telangana)',
      flag: '🇮🇳',
      ip: '14.139.69.1',
      type: 'cleared',
      x: 695,
      y: 238,
      riskScore: 0.03,
      amount: '₹650.00',
      status: 'Approved',
      pattern: 'QR Code Fast-Scan',
      details: 'Merchant QR scan at verified local retail supermarket.',
      timestamp: '9 mins ago',
    },
    {
      id: 'CL-05',
      city: 'London',
      country: 'United Kingdom',
      flag: '🇬🇧',
      ip: '82.165.197.1',
      type: 'cleared',
      x: 480,
      y: 145,
      riskScore: 0.05,
      amount: '₹7,200.00',
      status: 'Approved',
      pattern: 'International Remittance',
      details: 'NRI student maintenance fund transfer with verified SWIFT & IFSC matching.',
      timestamp: '14 mins ago',
    },
    {
      id: 'CL-06',
      city: 'Tokyo',
      country: 'Japan',
      flag: '🇯🇵',
      ip: '133.242.18.2',
      type: 'cleared',
      x: 840,
      y: 185,
      riskScore: 0.04,
      amount: '₹3,420.00',
      status: 'Approved',
      pattern: 'Chip & PIN Cross-Border',
      details: 'Physical in-person terminal tap during verified customer travel.',
      timestamp: '18 mins ago',
    },
  ];

  const visibleNodes = nodes.filter((n) => {
    if (filter === 'threats') return n.type === 'threat';
    if (filter === 'cleared') return n.type === 'cleared';
    return true;
  });

  const activeThreatsCount = nodes.filter((n) => n.type === 'threat').length;
  const clearedCount = nodes.filter((n) => n.type === 'cleared').length;

  const handleInspectInConsole = (node) => {
    if (setSelectedTransaction) {
      setSelectedTransaction({
        id: `#TX-GEO-${node.id}`,
        time: node.timestamp,
        entity: `${node.city} (${node.country})`,
        amt: node.amount,
        status: node.status === 'Blocked' ? 'Fraudulent' : 'Legitimate',
        score: node.riskScore,
        reason: node.pattern,
        details: node.details,
      });
    }
    if (setCurrentPage) {
      setCurrentPage('transaction-analysis');
    }
  };

  return (
    <div className="bg-surface-container-lowest dark:bg-dark-surface rounded-xl p-5 shadow-sm border border-surface-container-high dark:border-dark-border mb-6">
      {/* Header bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-surface-container-high/40 dark:border-dark-border">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary dark:text-sky-400 text-xl">
              public
            </span>
            <h2 className="text-base font-bold text-primary dark:text-white">
              Global Attack Origin & IP Geolocation Radar
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-[11px] font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-error"></span>
              </span>
              <span>Live Defense Active</span>
            </span>
          </div>
          <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-1">
            Real-time geolocation mapping of intercepted fraud vectors and verified legitimate transactions worldwide.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              filter === 'all'
                ? 'bg-primary text-white dark:bg-secondary dark:text-white shadow-sm'
                : 'bg-surface-container dark:bg-dark-surface-elevated text-on-surface dark:text-slate-300 hover:bg-surface-container-high'
            }`}
          >
            All Live Locations ({nodes.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('threats')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              filter === 'threats'
                ? 'bg-error text-white shadow-sm'
                : 'bg-error-container text-on-error-container hover:opacity-90'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
            <span>Blocked Threats ({activeThreatsCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('cleared')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              filter === 'cleared'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 hover:opacity-90'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>Cleared Nodes ({clearedCount})</span>
          </button>
        </div>
      </div>

      {/* Main Map Canvas Area */}
      <div className="relative mt-4 bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-inner">
        {/* Radar Background Grid */}
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
          backgroundImage: `
            radial-gradient(circle at 50% 50%, rgba(37, 110, 236, 0.25) 0%, transparent 65%),
            linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 40px 40px, 40px 40px',
        }} />

        {/* SVG Map Canvas */}
        <svg
          viewBox="0 0 1000 440"
          className="w-full h-auto min-h-[340px] max-h-[460px] select-none"
        >
          <defs>
            {/* Linear gradient for threat arcs */}
            <linearGradient id="threatArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.2" />
            </linearGradient>

            {/* Linear gradient for cleared arcs */}
            <linearGradient id="clearedArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.2" />
            </linearGradient>

            {/* Radar scanner gradient */}
            <radialGradient id="radarSweepGrad">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Latitude & Longitude Reference Lines */}
          <g stroke="#1e293b" strokeWidth="0.8" strokeDasharray="3 3">
            <line x1="0" y1="110" x2="1000" y2="110" />
            <line x1="0" y1="220" x2="1000" y2="220" />
            <line x1="0" y1="330" x2="1000" y2="330" />
            <line x1="250" y1="0" x2="250" y2="440" />
            <line x1="500" y1="0" x2="500" y2="440" />
            <line x1="750" y1="0" x2="750" y2="440" />
          </g>

          {/* World Landmass Silhouettes (Simplified schematic vector paths) */}
          <g fill="#1e293b" opacity="0.65" stroke="#334155" strokeWidth="0.8">
            {/* North America */}
            <path d="M 160 80 Q 240 60 310 90 Q 300 150 250 180 Q 210 220 270 240 Q 260 260 230 230 Q 180 200 150 160 Q 120 120 160 80 Z" />
            {/* South America */}
            <path d="M 280 250 Q 340 270 360 320 Q 330 390 300 420 Q 270 380 280 320 Q 270 280 280 250 Z" />
            {/* Europe */}
            <path d="M 460 90 Q 540 85 580 115 Q 560 160 510 165 Q 460 170 450 130 Q 440 100 460 90 Z" />
            {/* Africa */}
            <path d="M 470 180 Q 560 175 580 230 Q 570 330 520 370 Q 470 340 460 270 Q 450 220 470 180 Z" />
            {/* Asia */}
            <path d="M 590 80 Q 760 60 880 120 Q 860 200 780 230 Q 710 240 670 190 Q 610 170 590 80 Z" />
            {/* Australia */}
            <path d="M 810 310 Q 890 300 910 340 Q 880 390 830 380 Q 790 350 810 310 Z" />
            {/* UK / Islands */}
            <circle cx="475" cy="120" r="14" />
            {/* Japan */}
            <path d="M 860 150 Q 880 180 870 210 Q 855 190 860 150 Z" />
          </g>

          {/* Central FraudShield Hub Gateway in Frankfurt */}
          <g>
            {/* Pulse ripple */}
            <circle cx={hub.x} cy={hub.y} r="26" fill="none" stroke="#3b82f6" strokeWidth="1" opacity="0.4">
              <animate attributeName="r" values="12;32" dur="3s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.6;0" dur="3s" repeatCount="indefinite" />
            </circle>
            <circle cx={hub.x} cy={hub.y} r="8" fill="#256eec" stroke="#ffffff" strokeWidth="2" />
            <text x={hub.x + 14} y={hub.y - 8} fill="#93c5fd" fontSize="10" fontFamily="sans-serif" fontWeight="bold">
              FraudShield AI Gateway
            </text>
            <text x={hub.x + 14} y={hub.y + 6} fill="#64748b" fontSize="8" fontFamily="monospace">
              Mumbai / RBI Hub &bull; 12ms avg latency
            </text>
          </g>

          {/* Incoming Attack & Transaction Arcs */}
          {visibleNodes.map((n) => {
            const isThreat = n.type === 'threat';
            // Midpoint control point for curve
            const cx = (n.x + hub.x) / 2;
            const cy = Math.min(n.y, hub.y) - 40;

            return (
              <g key={`arc-${n.id}`}>
                <path
                  d={`M ${n.x} ${n.y} Q ${cx} ${cy} ${hub.x} ${hub.y}`}
                  fill="none"
                  stroke={isThreat ? 'url(#threatArcGrad)' : 'url(#clearedArcGrad)'}
                  strokeWidth={isThreat ? 1.8 : 1.2}
                  className={isThreat ? 'attack-dash-animate' : ''}
                  opacity={selectedNode && selectedNode.id !== n.id ? 0.25 : 0.85}
                />
              </g>
            );
          })}

          {/* Interactive Geolocation Nodes */}
          {visibleNodes.map((n) => {
            const isThreat = n.type === 'threat';
            const isSelected = selectedNode?.id === n.id;

            return (
              <g
                key={n.id}
                className="cursor-pointer transition-transform duration-200"
                onClick={() => setSelectedNode(n)}
              >
                {/* Outer animated radar ring for threats */}
                {isThreat ? (
                  <>
                    <circle cx={n.x} cy={n.y} r="18" fill="none" stroke="#ef4444" strokeWidth="1.5" opacity="0.6">
                      <animate attributeName="r" values="8;24" dur="2s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.8;0" dur="2s" repeatCount="indefinite" />
                    </circle>
                    <circle cx={n.x} cy={n.y} r="6" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                  </>
                ) : (
                  <>
                    <circle cx={n.x} cy={n.y} r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
                    <circle cx={n.x} cy={n.y} r="12" fill="none" stroke="#10b981" strokeWidth="1" opacity="0.3">
                      <animate attributeName="r" values="6;16" dur="3s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.5;0" dur="3s" repeatCount="indefinite" />
                    </circle>
                  </>
                )}

                {/* Node Label Pill */}
                <g transform={`translate(${n.x + 10}, ${n.y - 12})`}>
                  <rect
                    x="0"
                    y="0"
                    width={n.city.length * 7 + 36}
                    height="18"
                    rx="4"
                    fill={isSelected ? '#1e293b' : '#0f172a'}
                    stroke={isSelected ? (isThreat ? '#ef4444' : '#10b981') : '#334155'}
                    strokeWidth={isSelected ? '1.5' : '1'}
                    opacity="0.95"
                  />
                  <text x="5" y="12" fontSize="9" fill={isThreat ? '#fca5a5' : '#a7f3d0'} fontFamily="sans-serif" fontWeight="bold">
                    {n.flag} {n.city}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Selected Node Floating Intel Card (Overlay) */}
        {selectedNode && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md bg-slate-900/95 backdrop-blur-md border border-slate-700 p-4 rounded-xl shadow-2xl text-white card-pop-animate z-20">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">{selectedNode.flag}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">
                      {selectedNode.city}, {selectedNode.country}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        selectedNode.type === 'threat'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {selectedNode.status}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-slate-400">
                    IP: {selectedNode.ip} &bull; {selectedNode.timestamp}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                className="text-slate-400 hover:text-white text-xs p-1"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Vector Pattern</span>
                <span className="font-semibold text-slate-200">{selectedNode.pattern}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[11px]">Intercepted Amount</span>
                <span className="font-mono font-bold text-slate-100">{selectedNode.amount}</span>
              </div>
            </div>

            <div className="mt-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {selectedNode.details}
              </p>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">
                  Risk Score:{' '}
                  <strong className={selectedNode.type === 'threat' ? 'text-red-400' : 'text-emerald-400'}>
                    {(selectedNode.riskScore * 100).toFixed(0)}%
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleInspectInConsole(selectedNode)}
                  className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-semibold"
                >
                  <span>Inspect in Console</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Live Attack Intercept Ticker at Bottom */}
        <div className="bg-slate-900/90 border-t border-slate-800 px-4 py-2 flex items-center justify-between gap-4 text-xs text-slate-400 overflow-x-auto">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="material-symbols-outlined text-red-400 text-[16px] animate-pulse">
              shield
            </span>
            <span className="text-slate-300 font-medium">Latest Intercept:</span>
            <span className="font-mono text-red-300">
              [Lagos 197.210.226.44] Velocity Burst ($4,820.00) Blocked in 18ms
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400 whitespace-nowrap">
            <span>Threats Intercepted Today: <strong className="text-white">1,492</strong></span>
            <span>Origin Countries: <strong className="text-white">18</strong></span>
            <span>Uptime: <strong className="text-emerald-400">99.99%</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}

