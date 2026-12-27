import React from 'react';

const HOODIE_THEME_META = {
  doom: {
    badge: 'DOOM EDITION',
    trim: '#cbd5e1',
    glow: '#10b981',
    stroke: 'rgba(203,213,225,0.45)',
    isLight: false,
  },
  'doom-white': {
    badge: 'DOOM · EMPEROR',
    trim: '#eab308',
    glow: '#facc15',
    stroke: 'rgba(234,179,8,0.65)',
    isLight: true,
  },
  'doom-black': {
    badge: 'DOOM · STEALTH',
    trim: '#34d399',
    glow: '#10b981',
    stroke: 'rgba(52,211,153,0.5)',
    isLight: false,
  },
  stark: {
    badge: 'STARK TECH',
    trim: '#fbbf24',
    glow: '#22d3ee',
    stroke: 'rgba(251,191,36,0.55)',
    isLight: false,
  },
  spider: {
    badge: 'SPIDER STEALTH',
    trim: '#f43f5e',
    glow: '#f43f5e',
    stroke: 'rgba(244,63,94,0.55)',
    isLight: false,
  },
  wakanda: {
    badge: 'WAKANDA',
    trim: '#a78bfa',
    glow: '#a78bfa',
    stroke: 'rgba(167,139,250,0.55)',
    isLight: false,
  },
  classic: {
    badge: 'TECHSRIJAN',
    trim: '#10b981',
    glow: '#06b6d4',
    stroke: 'rgba(255,255,255,0.24)',
    isLight: false,
  },
};

export default function MerchArtwork({
  type = 'hoodie',
  primaryColor = '#0f172a',
  accentColor = '#10b981',
  themeKey = 'classic',
  className = 'w-full h-36',
}) {
  const hoodieTheme = HOODIE_THEME_META[themeKey] || HOODIE_THEME_META.classic;
  const activeGlow = type === 'hoodie' ? hoodieTheme.glow : accentColor;
  const gradId = `glow-${type}-${themeKey}`;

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
        <radialGradient id={gradId} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={activeGlow} stopOpacity="0.32" />
          <stop offset="100%" stopColor={activeGlow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`metal-${themeKey}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.92" />
          <stop offset="50%" stopColor={hoodieTheme.trim} stopOpacity="0.88" />
          <stop offset="100%" stopColor="#475569" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <rect width="240" height="160" rx="14" fill="rgba(6,10,19,0.58)" />
      <circle cx="120" cy="78" r="70" fill={`url(#${gradId})`} />

      {type === 'hoodie' && (
        <g>
          {/* Corner Theme Micro-Badge */}
          <rect
            x="10"
            y="10"
            width={hoodieTheme.badge.length * 5.6 + 14}
            height="16"
            rx="5"
            fill="rgba(6,10,19,0.8)"
            stroke={hoodieTheme.trim}
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text
            x="17"
            y="21"
            fill={hoodieTheme.trim}
            fontSize="8"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            {hoodieTheme.badge}
          </text>

          {/* Sleeves & Oversized Body */}
          <path
            d="M72 44 L42 75 L55 92 L74 72 L74 135 C74 139 77 142 81 142 L159 142 C163 142 166 139 166 135 L166 72 L185 92 L198 75 L168 44 L145 34 C138 43 102 43 95 34 Z"
            fill={primaryColor}
            stroke={hoodieTheme.stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Armored V-Hood Drape */}
          <path
            d="M90 35 C90 16 150 16 150 35 L138 49 L120 42 L102 49 Z"
            fill={primaryColor}
            stroke={hoodieTheme.trim}
            strokeOpacity="0.85"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Sleeve Patch */}
          <rect
            x="53"
            y="66"
            width="12"
            height="7"
            rx="2"
            transform="rotate(-38 59 69)"
            fill={hoodieTheme.trim}
            fillOpacity="0.85"
          />

          {/* Drawstrings */}
          <line
            x1="111"
            y1="46"
            x2="111"
            y2="67"
            stroke={hoodieTheme.trim}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="129"
            y1="46"
            x2="129"
            y2="67"
            stroke={hoodieTheme.trim}
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Kangaroo Pocket */}
          <path
            d="M93 99 L147 99 L153 125 L87 125 Z"
            fill={hoodieTheme.isLight ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.06)'}
            stroke={hoodieTheme.trim}
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Unique Theme Chest Emblem */}
          {(themeKey === 'doom' || themeKey === 'doom-white' || themeKey === 'doom-black') && (
            <g>
              {/* Faceted Silver/Gold Armored Mask-Inspired Crest */}
              <polygon
                points="120,56 132,64 129,82 120,88 111,82 108,64"
                fill={`url(#metal-${themeKey})`}
                stroke="#0f172a"
                strokeWidth="1"
              />
              <line x1="113" y1="68" x2="118" y2="70" stroke="#060a13" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="127" y1="68" x2="122" y2="70" stroke="#060a13" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="120" y1="57" x2="120" y2="87" stroke="#060a13" strokeOpacity="0.4" strokeWidth="1" />
              {/* Cloak Clasps */}
              <circle cx="98" cy="52" r="3.2" fill={`url(#metal-${themeKey})`} />
              <circle cx="142" cy="52" r="3.2" fill={`url(#metal-${themeKey})`} />
            </g>
          )}

          {themeKey === 'stark' && (
            <g>
              {/* Glowing Cyan Hex Arc-Reactor Core */}
              <polygon
                points="120,58 131,64 131,78 120,84 109,78 109,64"
                fill="#083344"
                stroke="#22d3ee"
                strokeWidth="2"
              />
              <circle cx="120" cy="71" r="5" fill="#67e8f9" />
              <line x1="94" y1="52" x2="105" y2="61" stroke="#fbbf24" strokeWidth="1.8" />
              <line x1="146" y1="52" x2="135" y2="61" stroke="#fbbf24" strokeWidth="1.8" />
            </g>
          )}

          {themeKey === 'spider' && (
            <g>
              {/* Crimson Angular Web Crest */}
              <polygon
                points="120,58 126,68 120,84 114,68"
                fill="#f43f5e"
              />
              <path d="M106 60 L116 68 L106 78" stroke="#f43f5e" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M134 60 L124 68 L134 78" stroke="#f43f5e" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          )}

          {themeKey === 'wakanda' && (
            <g>
              {/* Vibranium Collar Chevron */}
              <path
                d="M96 52 L120 68 L144 52"
                stroke="#a78bfa"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polygon points="120,70 126,77 120,84 114,77" fill="#c4b5fd" />
            </g>
          )}

          {themeKey === 'classic' && (
            <g>
              <polygon
                points="139,58 147,62 139,66 131,62"
                fill={accentColor}
                fillOpacity="0.92"
              />
              <line x1="96" y1="74" x2="144" y2="74" stroke="#06b6d4" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}

          <rect x="82" y="136" width="76" height="5" rx="2" fill="rgba(255,255,255,0.12)" />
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
          <path d="M100 28 C106 43 134 43 140 28" fill="none" stroke={accentColor} strokeWidth="2.2" />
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
          <line x1="94" y1="96" x2="146" y2="96" stroke="rgba(255,255,255,0.14)" strokeWidth="2" strokeLinecap="round" />
          <line x1="102" y1="105" x2="138" y2="105" stroke={accentColor} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {type === 'sunglasses' && (
        <g>
          <path d="M36 74 L68 58 L76 62" stroke="rgba(255,255,255,0.28)" strokeWidth="4" strokeLinecap="round" />
          <path d="M204 74 L172 58 L164 62" stroke="rgba(255,255,255,0.28)" strokeWidth="4" strokeLinecap="round" />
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
          <path d="M110 73 Q120 66 130 73" stroke="rgba(255,255,255,0.4)" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="53" y="67" width="52" height="32" rx="8" fill={accentColor} fillOpacity="0.22" />
          <rect x="135" y="67" width="52" height="32" rx="8" fill={accentColor} fillOpacity="0.22" />
          <path d="M60 93 L84 71" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M142 93 L166 71" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="185" cy="70" r="2.2" fill={accentColor} />
        </g>
      )}

      {type === 'jeans' && (
        <g>
          <path
            d="M84 26 L156 26 L166 140 L132 140 L120 76 L108 140 L74 140 Z"
            fill={primaryColor}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="84" y="26" width="72" height="10" rx="2" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
          <line x1="120" y1="36" x2="120" y2="58" stroke="rgba(255,255,255,0.24)" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M86 42 Q98 52 104 38" stroke={accentColor} strokeOpacity="0.65" strokeWidth="1.6" fill="none" />
          <path d="M154 42 Q142 52 136 38" stroke={accentColor} strokeOpacity="0.65" strokeWidth="1.6" fill="none" />
          <circle cx="104" cy="39" r="1.8" fill="#fbbf24" />
          <circle cx="136" cy="39" r="1.8" fill="#fbbf24" />
          <rect x="134" y="27" width="16" height="8" rx="1.5" fill={accentColor} fillOpacity="0.85" />
          <rect x="74" y="131" width="34" height="9" rx="1" fill="rgba(255,255,255,0.06)" />
          <rect x="132" y="131" width="34" height="9" rx="1" fill="rgba(255,255,255,0.06)" />
        </g>
      )}

      {type === 'sticker-pack' && (
        <g>
          <path
            d="M66 26 C52 50 58 84 74 102 C82 110 86 112 90 100 C94 84 82 48 66 26 Z"
            fill="none"
            stroke={accentColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="69" y="102" width="12" height="24" rx="3" fill="#1e293b" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
          <polygon
            points="138,32 164,47 164,77 138,92 112,77 112,47"
            fill={primaryColor}
            stroke={accentColor}
            strokeWidth="2.5"
          />
          <polygon points="138,48 150,62 138,76 126,62" fill={accentColor} fillOpacity="0.85" />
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
          <polygon points="62,64 120,38 178,64 120,90" fill="rgba(255,255,255,0.06)" stroke={accentColor} strokeWidth="2" />
          <polygon points="62,64 120,90 120,138 62,112" fill={primaryColor} stroke="rgba(255,255,255,0.22)" strokeWidth="1.8" />
          <polygon points="178,64 120,90 120,138 178,112" fill="#090f1d" stroke="rgba(255,255,255,0.22)" strokeWidth="1.8" />
          <polygon points="62,64 120,38 96,24 44,48" fill="rgba(16,185,129,0.16)" stroke="#10b981" strokeWidth="1.5" />
          <polygon points="178,64 120,38 144,24 196,48" fill="rgba(99,102,241,0.18)" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="98" y="48" width="44" height="28" rx="4" fill="#060a13" stroke={accentColor} strokeWidth="1.8" />
          <circle cx="120" cy="62" r="6" fill={accentColor} fillOpacity="0.9" />
          <polygon points="120,104 128,114 120,124 112,114" fill={accentColor} fillOpacity="0.8" />
        </g>
      )}
    </svg>
  );
}
