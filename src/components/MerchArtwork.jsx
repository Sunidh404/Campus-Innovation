import React from 'react';

export default function MerchArtwork({
  type = 'hoodie',
  primaryColor = '#0f172a',
  accentColor = '#10b981',
  className = 'w-full h-36',
}) {
  return (
    <svg
      viewBox="0 0 240 160"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${type} merch illustration`}
    >
      <defs>
        <radialGradient id={`glow-${type}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
          <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`shimmer-${type}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      <rect width="240" height="160" rx="14" fill="rgba(6,10,19,0.55)" />
      <circle cx="120" cy="78" r="68" fill={`url(#glow-${type})`} />

      {type === 'hoodie' && (
        <g>
          {/* Sleeves & Body */}
          <path
            d="M72 44 L44 74 L56 90 L74 72 L74 134 C74 138 77 141 81 141 L159 141 C163 141 166 138 166 134 L166 72 L184 90 L196 74 L168 44 L145 34 C138 43 102 43 95 34 Z"
            fill={primaryColor}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Hood */}
          <path
            d="M92 35 C92 18 148 18 148 35 C144 48 96 48 92 35 Z"
            fill={primaryColor}
            stroke={accentColor}
            strokeOpacity="0.7"
            strokeWidth="2"
          />
          {/* Drawstrings */}
          <line x1="112" y1="45" x2="112" y2="66" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
          <line x1="128" y1="45" x2="128" y2="66" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
          {/* Kangaroo Pocket */}
          <path
            d="M93 98 L147 98 L153 125 L87 125 Z"
            fill="rgba(255,255,255,0.05)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Chest Emblem */}
          <polygon
            points="139,58 147,62 139,66 131,62"
            fill={accentColor}
            fillOpacity="0.9"
          />
          <rect x="82" y="135" width="76" height="5" rx="2" fill="rgba(255,255,255,0.1)" />
        </g>
      )}

      {type === 'tee' && (
        <g>
          <path
            d="M78 34 L46 56 L58 76 L76 66 L76 136 L164 136 L164 66 L182 76 L194 56 L162 34 L140 28 C134 40 106 40 100 28 Z"
            fill={primaryColor}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Collar Rib */}
          <path
            d="M100 28 C106 43 134 43 140 28"
            fill="none"
            stroke={accentColor}
            strokeWidth="2.2"
          />
          {/* Minimal Telemetry Crest */}
          <rect
            x="130"
            y="55"
            width="18"
            height="10"
            rx="3"
            fill={accentColor}
            fillOpacity="0.22"
            stroke={accentColor}
            strokeWidth="1.4"
          />
          <circle cx="135" cy="60" r="2" fill={accentColor} />
          {/* Back Telemetry Lines Preview */}
          <line x1="94" y1="96" x2="146" y2="96" stroke="rgba(255,255,255,0.14)" strokeWidth="2" strokeLinecap="round" />
          <line x1="102" y1="105" x2="138" y2="105" stroke={accentColor} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {type === 'sunglasses' && (
        <g>
          {/* Temple Arms */}
          <path d="M36 74 L68 58 L76 62" stroke="rgba(255,255,255,0.28)" strokeWidth="4" strokeLinecap="round" />
          <path d="M204 74 L172 58 L164 62" stroke="rgba(255,255,255,0.28)" strokeWidth="4" strokeLinecap="round" />
          {/* Left & Right Frames */}
          <rect
            x="48"
            y="62"
            width="62"
            height="42"
            rx="12"
            fill={primaryColor}
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="2.5"
          />
          <rect
            x="130"
            y="62"
            width="62"
            height="42"
            rx="12"
            fill={primaryColor}
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="2.5"
          />
          {/* Bridge */}
          <path d="M110 73 Q120 66 130 73" stroke="rgba(255,255,255,0.4)" strokeWidth="3.5" strokeLinecap="round" />
          {/* Polarized Cyan Lens Sheen */}
          <rect x="53" y="67" width="52" height="32" rx="8" fill={accentColor} fillOpacity="0.22" />
          <rect x="135" y="67" width="52" height="32" rx="8" fill={accentColor} fillOpacity="0.22" />
          <path d="M60 93 L84 71" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M142 93 L166 71" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="185" cy="70" r="2.2" fill={accentColor} />
        </g>
      )}

      {type === 'jeans' && (
        <g>
          {/* Denim Silhouette */}
          <path
            d="M84 26 L156 26 L166 140 L132 140 L120 76 L108 140 L74 140 Z"
            fill={primaryColor}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Waistband & Fly */}
          <rect x="84" y="26" width="72" height="10" rx="2" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
          <line x1="120" y1="36" x2="120" y2="58" stroke="rgba(255,255,255,0.24)" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Pockets & Rivets */}
          <path d="M86 42 Q98 52 104 38" stroke={accentColor} strokeOpacity="0.65" strokeWidth="1.6" fill="none" />
          <path d="M154 42 Q142 52 136 38" stroke={accentColor} strokeOpacity="0.65" strokeWidth="1.6" fill="none" />
          <circle cx="104" cy="39" r="1.8" fill="#fbbf24" />
          <circle cx="136" cy="39" r="1.8" fill="#fbbf24" />
          {/* Woven Brand Patch */}
          <rect x="134" y="27" width="16" height="8" rx="1.5" fill={accentColor} fillOpacity="0.85" />
          {/* Cuffs */}
          <rect x="74" y="131" width="34" height="9" rx="1" fill="rgba(255,255,255,0.06)" />
          <rect x="132" y="131" width="34" height="9" rx="1" fill="rgba(255,255,255,0.06)" />
        </g>
      )}

      {type === 'sticker-pack' && (
        <g>
          {/* Woven Lanyard Loop */}
          <path
            d="M66 26 C52 50 58 84 74 102 C82 110 86 112 90 100 C94 84 82 48 66 26 Z"
            fill="none"
            stroke={accentColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="69" y="102" width="12" height="24" rx="3" fill="#1e293b" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
          {/* Die-cut Sticker 1 (Hex Badge) */}
          <polygon
            points="138,32 164,47 164,77 138,92 112,77 112,47"
            fill={primaryColor}
            stroke={accentColor}
            strokeWidth="2.5"
          />
          <polygon points="138,48 150,62 138,76 126,62" fill={accentColor} fillOpacity="0.85" />
          {/* Die-cut Sticker 2 (MMMUT Pill) */}
          <rect
            x="122"
            y="84"
            width="68"
            height="28"
            rx="14"
            transform="rotate(-8 156 98)"
            fill="#090f1d"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <circle cx="136" cy="99" r="4" fill="#10b981" />
          <line x1="145" y1="96" x2="177" y2="92" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="146" y1="103" x2="169" y2="100" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {type === 'swag-box' && (
        <g>
          {/* Isometric Collector Box */}
          <polygon points="62,64 120,38 178,64 120,90" fill="rgba(255,255,255,0.06)" stroke={accentColor} strokeWidth="2" />
          <polygon points="62,64 120,90 120,138 62,112" fill={primaryColor} stroke="rgba(255,255,255,0.22)" strokeWidth="1.8" />
          <polygon points="178,64 120,90 120,138 178,112" fill="#090f1d" stroke="rgba(255,255,255,0.22)" strokeWidth="1.8" />
          {/* Open Lid Flaps */}
          <polygon points="62,64 120,38 96,24 44,48" fill="rgba(16,185,129,0.16)" stroke="#10b981" strokeWidth="1.5" />
          <polygon points="178,64 120,38 144,24 196,48" fill="rgba(99,102,241,0.18)" stroke="#818cf8" strokeWidth="1.5" />
          {/* Inner Certificate & Crest Glow */}
          <rect x="98" y="48" width="44" height="28" rx="4" fill="#060a13" stroke={accentColor} strokeWidth="1.8" />
          <circle cx="120" cy="62" r="6" fill={accentColor} fillOpacity="0.9" />
          <polygon points="120,104 128,114 120,124 112,114" fill={accentColor} fillOpacity="0.8" />
        </g>
      )}
    </svg>
  );
}
