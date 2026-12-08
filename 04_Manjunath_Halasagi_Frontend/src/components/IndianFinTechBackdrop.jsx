import React from 'react';

/**
 * IndianFinTechBackdrop:
 * High-definition interactive SVG watermark illustration representing:
 * - Ashoka Chakra & India map cyber grid
 * - Indian Rupee (₹) cryptographic token nodes
 * - UPI / RuPay payment flow vector arcs
 * - Cyber Shield topology
 */
export default function IndianFinTechBackdrop({ variant = 'dashboard', className = '' }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden select-none z-0 ${className}`}>
      {/* Ambient Radial Mesh in Indian Saffron & Harita Green Tones */}
      <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-[#FF671F]/[0.035] dark:bg-[#FF671F]/[0.03] rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 -right-32 w-[650px] h-[650px] bg-[#046A38]/[0.035] dark:bg-[#046A38]/[0.03] rounded-full blur-3xl"></div>
      <div className="absolute -bottom-32 left-1/3 w-[550px] h-[550px] bg-[#06038D]/[0.025] dark:bg-[#38BDF8]/[0.02] rounded-full blur-3xl"></div>

      {/* Indian Vector Watermark Grid */}
      <svg
        className="w-full h-full opacity-40 dark:opacity-25"
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Subtle Linear Gradients */}
          <linearGradient id="saffronGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF671F" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FF671F" stopOpacity="0.05" />
          </linearGradient>

          <linearGradient id="greenGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#046A38" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#046A38" stopOpacity="0.05" />
          </linearGradient>

          <linearGradient id="navyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#256EEC" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#06038D" stopOpacity="0.02" />
          </linearGradient>

          <pattern id="indiaDotGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="currentColor" className="text-slate-400 dark:text-slate-600" opacity="0.3" />
          </pattern>
        </defs>

        {/* Global Dot Grid Overlay */}
        <rect width="1440" height="900" fill="url(#indiaDotGrid)" />

        {/* Stylized Cyber Shield with Ashoka 24-Spoke Chakra Motif in Center-Right */}
        <g transform="translate(1050, 180) scale(0.95)" className="opacity-75">
          {/* Outer Shield Outline */}
          <path
            d="M 150 0 C 250 15, 300 60, 300 160 C 300 280, 200 370, 150 410 C 100 370, 0 280, 0 160 C 0 60, 50 15, 150 0 Z"
            stroke="url(#navyGrad)"
            strokeWidth="2"
            fill="none"
            strokeDasharray="8 6"
          />

          {/* Chakra Circle */}
          <circle cx="150" cy="180" r="75" stroke="#FF671F" strokeWidth="1.5" strokeOpacity="0.35" fill="none" />
          <circle cx="150" cy="180" r="22" stroke="#046A38" strokeWidth="1.5" strokeOpacity="0.4" fill="none" />

          {/* 24 Chakra Spokes */}
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = (i * 15 * Math.PI) / 180;
            const x1 = 150 + 22 * Math.cos(angle);
            const y1 = 180 + 22 * Math.sin(angle);
            const x2 = 150 + 75 * Math.cos(angle);
            const y2 = 180 + 75 * Math.sin(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#256EEC"
                strokeWidth="1"
                strokeOpacity="0.25"
              />
            );
          })}

          {/* Indian Rupee ₹ Symbol In Center */}
          <text
            x="150"
            y="190"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="26"
            fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
            fontWeight="bold"
            fill="#FF671F"
            opacity="0.6"
          >
            ₹
          </text>
        </g>

        {/* UPI / Fast-Clear Arc Wave Transits */}
        <g className="attack-dash-animate opacity-60">
          <path
            d="M 120 780 Q 420 450, 720 540 T 1320 280"
            stroke="url(#saffronGrad)"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M 80 820 Q 520 620, 880 420 T 1400 360"
            stroke="url(#greenGrad)"
            strokeWidth="1.5"
            fill="none"
          />
        </g>

        {/* Major Indian FinTech Financial Nodes (BLR, BOM, DEL, HYD, MAA, CCU) */}
        <g className="text-[10px] font-mono font-bold">
          {/* Mumbai / RBI Node */}
          <circle cx="685" cy="480" r="6" fill="#FF671F" opacity="0.6" />
          <circle cx="685" cy="480" r="14" stroke="#FF671F" strokeWidth="1" opacity="0.3" strokeDasharray="3 3" />
          <text x="698" y="484" fill="currentColor" className="text-slate-600 dark:text-slate-400" opacity="0.7">
            MUMBAI (RBI HUB) • 14.2ms
          </text>

          {/* Bengaluru / NPCI Tech Node */}
          <circle cx="710" cy="560" r="5" fill="#046A38" opacity="0.6" />
          <circle cx="710" cy="560" r="12" stroke="#046A38" strokeWidth="1" opacity="0.3" />
          <text x="724" y="564" fill="currentColor" className="text-slate-600 dark:text-slate-400" opacity="0.7">
            BENGALURU (NPCI / UPI 2.0)
          </text>

          {/* New Delhi Node */}
          <circle cx="670" cy="320" r="5" fill="#256EEC" opacity="0.6" />
          <text x="684" y="324" fill="currentColor" className="text-slate-600 dark:text-slate-400" opacity="0.7">
            NEW DELHI (CERT-In)
          </text>

          {/* Connecting Quantum Telemetry Lines */}
          <line x1="685" y1="480" x2="710" y2="560" stroke="#FF671F" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
          <line x1="685" y1="480" x2="670" y2="320" stroke="#046A38" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
        </g>
      </svg>
    </div>
  );
}

