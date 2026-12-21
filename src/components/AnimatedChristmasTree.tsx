const BULBS = [
  // Top tier
  { x: 96, y: 66, r: 4.4, fill: '#F7C948', glow: 'rgba(255,220,115,0.65)', cls: 'animate-twinkle-a' },
  { x: 118, y: 74, r: 5.2, fill: '#E84D43', glow: 'rgba(255,105,97,0.6)', cls: 'animate-twinkle-b' },
  { x: 132, y: 68, r: 3.8, fill: '#FCE7B2', glow: 'rgba(252,231,178,0.65)', cls: 'animate-twinkle-c' },

  // Second tier garland & ornaments
  { x: 78, y: 100, r: 4.4, fill: '#F7C948', glow: 'rgba(255,220,115,0.65)', cls: 'animate-twinkle-b' },
  { x: 98, y: 110, r: 4.6, fill: '#F7C948', glow: 'rgba(255,220,115,0.65)', cls: 'animate-twinkle-a' },
  { x: 119, y: 115, r: 5.8, fill: '#F4A9B8', glow: 'rgba(244,169,184,0.65)', cls: 'animate-twinkle-c' },
  { x: 138, y: 105, r: 4.3, fill: '#FCE7B2', glow: 'rgba(252,231,178,0.65)', cls: 'animate-twinkle-a' },
  { x: 86, y: 120, r: 5.8, fill: '#E84D43', glow: 'rgba(255,105,97,0.6)', cls: 'animate-twinkle-c' },

  // Third tier garland & ornaments
  { x: 64, y: 142, r: 5.2, fill: '#E84D43', glow: 'rgba(255,105,97,0.6)', cls: 'animate-twinkle-a' },
  { x: 84, y: 150, r: 4.6, fill: '#F7C948', glow: 'rgba(255,220,115,0.65)', cls: 'animate-twinkle-c' },
  { x: 108, y: 154, r: 6.0, fill: '#F7C948', glow: 'rgba(255,220,115,0.7)', cls: 'animate-twinkle-b' },
  { x: 132, y: 152, r: 4.4, fill: '#A7E8E8', glow: 'rgba(167,232,232,0.65)', cls: 'animate-twinkle-a' },
  { x: 152, y: 142, r: 5.4, fill: '#E84D43', glow: 'rgba(255,105,97,0.6)', cls: 'animate-twinkle-b' },

  // Bottom tier
  { x: 56, y: 184, r: 4.6, fill: '#FCE7B2', glow: 'rgba(252,231,178,0.65)', cls: 'animate-twinkle-c' },
  { x: 78, y: 192, r: 6.0, fill: '#F4A9B8', glow: 'rgba(244,169,184,0.68)', cls: 'animate-twinkle-b' },
  { x: 104, y: 195, r: 4.8, fill: '#A7E8E8', glow: 'rgba(167,232,232,0.65)', cls: 'animate-twinkle-a' },
  { x: 134, y: 192, r: 6.0, fill: '#E84D43', glow: 'rgba(255,105,97,0.62)', cls: 'animate-twinkle-c' },
  { x: 162, y: 182, r: 4.6, fill: '#F7C948', glow: 'rgba(255,220,115,0.65)', cls: 'animate-twinkle-a' },
];

export function AnimatedChristmasTree() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-0 right-1 z-25 select-none sm:right-5"
    >
      {/* Soft warm glow behind the plush 3D tree */}
      <div className="absolute bottom-4 left-1/2 h-44 w-48 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(252,231,178,0.26)_0%,rgba(244,169,184,0.16)_42%,transparent_75%)] sm:h-64 sm:w-64" />

      <svg
        viewBox="0 0 220 250"
        className="animate-tree-sway relative h-40 w-36 drop-shadow-[0_14px_28px_rgba(0,0,0,0.42)] sm:h-60 sm:w-52"
        fill="none"
      >
        <defs>
          {/* Soft plump 3D clay-green gradients matching reference style */}
          <radialGradient id="plushGreenTop" cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#6BB95B" />
            <stop offset="58%" stopColor="#458D42" />
            <stop offset="100%" stopColor="#2B5E2D" />
          </radialGradient>
          <radialGradient id="plushGreenMid" cx="40%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#5FAF51" />
            <stop offset="60%" stopColor="#3E823D" />
            <stop offset="100%" stopColor="#245327" />
          </radialGradient>
          <radialGradient id="plushGreenBot" cx="42%" cy="25%" r="78%">
            <stop offset="0%" stopColor="#539E48" />
            <stop offset="62%" stopColor="#357335" />
            <stop offset="100%" stopColor="#1E4621" />
          </radialGradient>
          <radialGradient id="plushStar" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFF0A8" />
            <stop offset="55%" stopColor="#F5BD38" />
            <stop offset="100%" stopColor="#C98A1A" />
          </radialGradient>
          <radialGradient id="starAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF4BE" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FCE7B2" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FCE7B2" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="snowBall" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F7EEE3" />
            <stop offset="100%" stopColor="#DFCFC0" />
          </radialGradient>
          <linearGradient id="giftRed" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F26357" />
            <stop offset="100%" stopColor="#BD362D" />
          </linearGradient>
          <linearGradient id="giftGreen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#65B05A" />
            <stop offset="100%" stopColor="#336E34" />
          </linearGradient>
        </defs>

        {/* Soft snow ground shadow */}
        <ellipse cx="110" cy="232" rx="82" ry="11" fill="#0B1020" fillOpacity="0.28" />

        {/* Sturdy rounded tree trunk */}
        <rect x="96" y="200" width="28" height="30" rx="8" fill="#7D4E3B" />

        {/* Tier 4 (Bottom scalloped plump tier) */}
        <path
          d="M110 132 C84 132, 34 176, 36 196 C38 209, 54 206, 65 200 C74 214, 93 215, 110 205 C127 215, 146 214, 155 200 C166 206, 182 209, 184 196 C186 176, 136 132, 110 132 Z"
          fill="url(#plushGreenBot)"
        />
        {/* Subtle drop shadow under tier 3 */}
        <path
          d="M54 166 Q110 184 166 166"
          stroke="#18381B"
          strokeOpacity="0.35"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Tier 3 (Lower-mid scalloped plump tier) */}
        <path
          d="M110 98 C86 98, 46 138, 48 156 C50 168, 66 165, 76 159 C86 172, 98 172, 110 163 C122 172, 134 172, 144 159 C154 165, 170 168, 172 156 C174 138, 134 98, 110 98 Z"
          fill="url(#plushGreenMid)"
        />
        <path
          d="M68 128 Q110 144 152 128"
          stroke="#1C4220"
          strokeOpacity="0.32"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Tier 2 (Upper-mid scalloped plump tier) */}
        <path
          d="M110 66 C92 66, 60 100, 62 117 C64 128, 78 126, 88 120 C95 130, 103 130, 110 123 C117 130, 125 130, 132 120 C142 126, 156 128, 158 117 C160 100, 128 66, 110 66 Z"
          fill="url(#plushGreenTop)"
        />
        <path
          d="M84 94 Q110 106 136 94"
          stroke="#234F27"
          strokeOpacity="0.28"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Tier 1 (Top rounded cone cap) */}
        <path
          d="M110 34 C98 34, 78 68, 80 82 C82 91, 93 90, 100 86 C106 93, 114 93, 120 86 C127 90, 138 91, 140 82 C142 68, 122 34, 110 34 Z"
          fill="url(#plushGreenTop)"
        />

        {/* Garlands draping smoothly like reference image */}
        <path
          d="M86 68 Q112 80 135 66"
          stroke="#224524"
          strokeOpacity="0.55"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M72 104 Q110 122 146 102"
          stroke="#224524"
          strokeOpacity="0.55"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M56 146 Q110 164 162 142"
          stroke="#224524"
          strokeOpacity="0.52"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M46 184 Q110 206 172 180"
          stroke="#224524"
          strokeOpacity="0.5"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Glowing twinkling bulbs & glossy baubles */}
        {BULBS.map((b, i) => (
          <g key={i} className={b.cls}>
            <circle cx={b.x} cy={b.y} r={b.r * 2.2} fill={b.glow} />
            <circle cx={b.x} cy={b.y} r={b.r} fill={b.fill} />
            <circle
              cx={b.x - b.r * 0.3}
              cy={b.y - b.r * 0.32}
              r={b.r * 0.34}
              fill="#FFFFFF"
              fillOpacity="0.88"
            />
          </g>
        ))}

        {/* Rising pastel stardust */}
        <circle cx="48" cy="116" r="2.2" fill="#FCE7B2" className="animate-stardust-a" />
        <circle cx="174" cy="110" r="2.4" fill="#FBD3DC" className="animate-stardust-b" />
        <circle cx="184" cy="158" r="2" fill="#A7E8E8" className="animate-stardust-a" />

        {/* Cute plump smiling snowman peeking in front-center-right */}
        <g transform="translate(110, 200)">
          <circle cx="0" cy="11" r="19" fill="url(#snowBall)" />
          <circle cx="0" cy="-12" r="13.5" fill="url(#snowBall)" />
          {/* Buttons */}
          <circle cx="0" cy="9" r="2.1" fill="#6E4A3A" />
          <circle cx="0" cy="16.5" r="2.1" fill="#6E4A3A" />
          {/* Red knit scarf */}
          <rect x="-11" y="-2.5" width="22" height="5.5" rx="2.7" fill="#E84D43" />
          <rect x="4" y="-1" width="5.5" height="12" rx="2.4" fill="#E84D43" />
          {/* Cute face */}
          <circle cx="-4.5" cy="-14" r="1.5" fill="#2A2422" />
          <circle cx="4.5" cy="-14" r="1.5" fill="#2A2422" />
          <circle cx="-7.5" cy="-10.5" r="2.2" fill="#F4A9B8" fillOpacity="0.6" />
          <circle cx="7.5" cy="-10.5" r="2.2" fill="#F4A9B8" fillOpacity="0.6" />
          <circle cx="0" cy="-11.5" r="1.8" fill="#E86E34" />
          <path d="M-3.5 -8 Q0 -4.8 3.5 -8" stroke="#4D3630" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          {/* Cozy red Santa hat */}
          <path d="M-12.5 -19 C-10 -33, 6 -34, 15 -22 L12.5 -19 Z" fill="#E84D43" />
          <rect x="-13.5" y="-21" width="27" height="5" rx="2.5" fill="#FFF8F0" />
          <circle cx="15" cy="-21" r="3.6" fill="#FFF8F0" />
        </g>

        {/* Plump wrapped gift boxes at base (red + green matching reference) */}
        <g transform="translate(56, 204)">
          <rect x="0" y="4" width="28" height="24" rx="5" fill="url(#giftRed)" />
          <rect x="11.5" y="4" width="5" height="24" fill="#F7C948" />
          <rect x="0" y="13" width="28" height="5" fill="#F7C948" />
          <ellipse cx="10" cy="2" rx="5.5" ry="3.2" fill="#F7C948" transform="rotate(-18 10 2)" />
          <ellipse cx="18" cy="2" rx="5.5" ry="3.2" fill="#F7C948" transform="rotate(18 18 2)" />
        </g>

        <g transform="translate(138, 205)">
          <rect x="0" y="4" width="27" height="23" rx="5" fill="url(#giftGreen)" />
          <rect x="11" y="4" width="5" height="23" fill="#F7C948" />
          <rect x="0" y="13" width="27" height="4.8" fill="#F7C948" />
          <ellipse cx="9.5" cy="2" rx="5.2" ry="3" fill="#F7C948" transform="rotate(-18 9.5 2)" />
          <ellipse cx="17.5" cy="2" rx="5.2" ry="3" fill="#F7C948" transform="rotate(18 17.5 2)" />
        </g>

        {/* Plump rounded golden star topper with radiant pulse & rays */}
        <circle cx="110" cy="24" r="28" fill="url(#starAura)" className="animate-star-pulse" />
        <g className="animate-ray-spin" opacity="0.65">
          <line x1="110" y1="0" x2="110" y2="48" stroke="#FFF0B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="86" y1="24" x2="134" y2="24" stroke="#FFF0B8" strokeWidth="1.4" strokeLinecap="round" />
        </g>
        <path
          d="M110 7 C112.5 7, 114.5 16.5, 116.5 18 C118.5 19.5, 128 19, 128.5 21.5 C129 24, 120.5 28.5, 119.5 31 C118.5 33.5, 122 42, 119.5 43.2 C117 44.5, 112 37.5, 110 37.5 C108 37.5, 103 44.5, 100.5 43.2 C98 42, 101.5 33.5, 100.5 31 C99.5 28.5, 91 24, 91.5 21.5 C92 19, 101.5 19.5, 103.5 18 C105.5 16.5, 107.5 7, 110 7 Z"
          fill="url(#plushStar)"
          className="animate-star-pulse"
        />
      </svg>
    </div>
  );
}
