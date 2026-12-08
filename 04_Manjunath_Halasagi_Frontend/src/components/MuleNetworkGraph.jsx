import React, { useState } from 'react';

export default function MuleNetworkGraph({ selectedTx, onNodeSelect }) {
  const [activeNode, setActiveNode] = useState(null);
  const [filterCluster, setFilterCluster] = useState('ALL');

  // Multi-tier Indian Banking Mule Syndicate Nodes
  const nodes = [
    {
      id: 'VICTIM-01',
      label: 'Victim Account',
      bank: 'HDFC Bank - Bengaluru Core',
      acc: 'A/C: ****4910',
      type: 'victim',
      x: 80,
      y: 190,
      amount: '₹1,95,000',
      risk: '0.02',
      details: 'Legitimate account compromised via fake UPI QR merchant invoice.',
      city: 'Bengaluru, KA',
    },
    {
      id: 'MULE-L1-01',
      label: 'L1 Mule Hub (Aggregator)',
      bank: 'Kotak - Jamtara Rural Branch',
      acc: 'mule_p2p_994@ybl',
      type: 'mule_l1',
      x: 320,
      y: 190,
      amount: '₹1,95,000',
      risk: '0.96',
      details: 'Dormant account activated 4 hours prior. Rapid pass-through wallet.',
      city: 'Jamtara, JH',
      flag: 'Rapid Pass-Through',
    },
    {
      id: 'MULE-L2-01',
      label: 'L2 Mule Node A (Split)',
      bank: 'Paytm Payments Bank',
      acc: 'vpa.split.44@paytm',
      type: 'mule_l2',
      x: 580,
      y: 100,
      amount: '₹95,000',
      risk: '0.91',
      details: 'Smurfed tranche below ₹1,00,000 RBI AML monitoring threshold.',
      city: 'Mewat, HR',
      flag: 'Structured Smurfing',
    },
    {
      id: 'MULE-L2-02',
      label: 'L2 Mule Node B (Split)',
      bank: 'Airtel Payments Bank',
      acc: 'drain.wallet.12@airtel',
      type: 'mule_l2',
      x: 580,
      y: 280,
      amount: '₹1,00,000',
      risk: '0.94',
      details: 'Offshore proxy IP logged during UPI PIN reset attempt.',
      city: 'Bharatpur, RJ',
      flag: 'Proxy IP Login',
    },
    {
      id: 'CASHOUT-01',
      label: 'Micro-ATM Cashout',
      bank: 'AePS Correspondent PoS',
      acc: 'Terminal #BC-9912',
      type: 'cashout',
      x: 830,
      y: 100,
      amount: '₹95,000',
      risk: '0.98',
      details: 'Sequential Aadhaar biometric withdrawals at rural kiosk in 6 minutes.',
      city: 'Alwar, RJ',
      flag: 'AePS Biometric Drain',
    },
    {
      id: 'CASHOUT-02',
      label: 'Crypto P2P Cashout',
      bank: 'Offshore P2P Escrow',
      acc: 'USDT/INR Peer Bridge',
      type: 'cashout',
      x: 830,
      y: 280,
      amount: '₹1,00,000',
      risk: '0.99',
      details: 'Converted to USDT within 120 seconds of inward NEFT settlement.',
      city: 'Offshore Gateway',
      flag: 'Crypto Flight',
    },
  ];

  // Links representing the money flow hops
  const links = [
    { from: 'VICTIM-01', to: 'MULE-L1-01', label: 'UPI P2P: ₹1,95,000', latency: '1.2s', status: 'INTERCEPTED' },
    { from: 'MULE-L1-01', to: 'MULE-L2-01', label: 'IMPS Split: ₹95,000', latency: '3.4s', status: 'FROZEN' },
    { from: 'MULE-L1-01', to: 'MULE-L2-02', label: 'IMPS Split: ₹1,00,000', latency: '4.1s', status: 'FROZEN' },
    { from: 'MULE-L2-01', to: 'CASHOUT-01', label: 'AePS PoS Drain', latency: '6.2m', status: 'BLOCKED' },
    { from: 'MULE-L2-02', to: 'CASHOUT-02', label: 'P2P Crypto Swapped', latency: '2.0m', status: 'FLAGGED' },
  ];

  const handleNodeClick = (node) => {
    setActiveNode(node);
    if (onNodeSelect) onNodeSelect(node);
  };

  const getNodeColor = (type) => {
    switch (type) {
      case 'victim':
        return { fill: '#3b82f6', bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-500' };
      case 'mule_l1':
        return { fill: '#f97316', bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-500' };
      case 'mule_l2':
        return { fill: '#eab308', bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-500' };
      case 'cashout':
        return { fill: '#ef4444', bg: 'bg-rose-500/10', border: 'border-rose-500/30', text: 'text-rose-500' };
      default:
        return { fill: '#06b6d4', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-500' };
    }
  };

  const getNodeCoordinates = (id) => {
    const node = nodes.find((n) => n.id === id);
    return node ? { x: node.x, y: node.y } : { x: 0, y: 0 };
  };

  return (
    <div className="rounded-3xl bg-surface-container-low/60 dark:bg-dark-surface/60 backdrop-blur-2xl p-6 shadow-xl border border-surface-container-high/40 dark:border-dark-border flex flex-col relative overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-surface-container-high/40 dark:border-dark-border">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500">
            <span className="material-symbols-outlined text-[22px]">account_tree</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-primary dark:text-white">
                Mule Account Syndicate Link Analysis
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-500 text-[10px] font-bold font-mono">
                Cluster #IN-MULE-08
              </span>
            </div>
            <p className="text-xs text-on-surface-variant dark:text-slate-400">
              Automated multi-hop fund dispersal tracing via NPCI Switch Graph ML
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 flex-wrap text-[11px] font-semibold">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span> Victim
          </span>
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-500/10 text-orange-500 border border-orange-500/20">
            <span className="w-2 h-2 rounded-full bg-orange-500"></span> L1 Hub
          </span>
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span> L2 Split
          </span>
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span> Cashout
          </span>
        </div>
      </div>

      {/* Interactive SVG Graph Area */}
      <div className="relative w-full h-[380px] bg-surface-container-lowest/70 dark:bg-dark-surface-elevated/60 rounded-2xl border border-surface-container-high/30 dark:border-dark-border overflow-hidden select-none">
        {/* Graph background grid dots */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #4cd7f6 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        ></div>

        <svg className="w-full h-full" viewBox="0 0 940 380">
          <defs>
            {/* Arrow marker */}
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="22"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#06b6d4" />
            </marker>
            <linearGradient id="flowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Links / Edges with Animated Dash Flow */}
          {links.map((link, idx) => {
            const from = getNodeCoordinates(link.from);
            const to = getNodeCoordinates(link.to);

            // Calculate midpoint for label
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;

            return (
              <g key={idx}>
                {/* Connection Line */}
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="url(#flowGrad)"
                  strokeWidth="2.5"
                  strokeDasharray="6,4"
                  className="animate-flow"
                  markerEnd="url(#arrow)"
                />
                {/* Edge Label Badge */}
                <rect
                  x={midX - 55}
                  y={midY - 11}
                  width="110"
                  height="22"
                  rx="6"
                  className="fill-slate-900/90 stroke-cyan-500/30"
                  strokeWidth="1"
                />
                <text
                  x={midX}
                  y={midY + 4}
                  textAnchor="middle"
                  className="fill-cyan-300 text-[10px] font-mono font-bold select-none pointer-events-none"
                >
                  {link.label}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const colors = getNodeColor(node.type);
            const isSelected = activeNode?.id === node.id;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => handleNodeClick(node)}
                className="cursor-pointer group"
              >
                {/* Pulsing ring on high risk */}
                {parseFloat(node.risk) >= 0.90 && (
                  <circle
                    r="28"
                    fill="none"
                    stroke={colors.fill}
                    strokeWidth="1.5"
                    className="animate-ping opacity-30"
                  />
                )}

                {/* Outer Selection Highlight */}
                <circle
                  r={isSelected ? '26' : '22'}
                  fill={isSelected ? colors.fill : '#0f172a'}
                  stroke={colors.fill}
                  strokeWidth={isSelected ? '3' : '2'}
                  className="transition-all duration-200 group-hover:scale-110"
                />

                {/* Inner Icon / Node Symbol */}
                <text
                  textAnchor="middle"
                  dy="4"
                  className="fill-white font-mono text-[11px] font-bold select-none pointer-events-none"
                >
                  {node.type === 'victim' ? 'VIC' : node.type === 'cashout' ? 'CASH' : 'MULE'}
                </text>

                {/* Node Title & Bank */}
                <text
                  textAnchor="middle"
                  y="36"
                  className="fill-slate-900 dark:fill-white font-sans text-[11px] font-bold select-none"
                >
                  {node.label}
                </text>
                <text
                  textAnchor="middle"
                  y="48"
                  className="fill-slate-500 dark:fill-slate-400 font-mono text-[9px] select-none"
                >
                  {node.amount} • {node.city}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Node Hover / Selection Dossier Drawer Overlay */}
        {activeNode && (
          <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 sm:w-80 rounded-2xl bg-surface-container-lowest/95 dark:bg-dark-surface/95 p-4 shadow-2xl border border-surface-container-high dark:border-dark-border backdrop-blur-xl animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${getNodeColor(activeNode.type).bg} ${getNodeColor(activeNode.type).text}`}>
                {activeNode.id} • Risk {Math.round(parseFloat(activeNode.risk) * 100)}%
              </span>
              <button
                onClick={() => setActiveNode(null)}
                className="text-slate-400 hover:text-white"
                type="button"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>

            <h4 className="text-sm font-bold text-primary dark:text-white">{activeNode.label}</h4>
            <div className="font-mono text-xs text-slate-500 dark:text-slate-400 mb-2">
              {activeNode.bank} • {activeNode.acc}
            </div>

            <p className="text-xs text-on-surface-variant dark:text-slate-300 mb-2">
              {activeNode.details}
            </p>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-surface-container-high/40 dark:border-dark-border">
              <span className="text-slate-400 font-sans">Hop Liquidity:</span>
              <span className="font-mono font-bold text-rose-500">{activeNode.amount}</span>
            </div>
          </div>
        )}
      </div>

      {/* Explanatory Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-3 border-t border-surface-container-high/40 dark:border-dark-border text-xs text-on-surface-variant dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-cyan-500 text-[18px]">verified_user</span>
          <span>
            <strong>Smurfing Detection:</strong> Splits funds across multiple tranches below ₹1 Lakh to evade automatic bank AML thresholds.
          </span>
        </div>
        <span className="text-rose-500 font-mono font-semibold">
          Section 91 CrPC Escrow Freeze In Effect
        </span>
      </div>
    </div>
  );
}
