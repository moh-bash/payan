import React from 'react';

export const BayanLogoMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="currentColor" className="text-[#103240] dark:text-[#1D3E4C]" />
    <path
      d="M9 14.5C9 12.843 10.343 11.5 12 11.5H16.5C18.433 11.5 20 13.067 20 15V28C20 26.619 18.881 25.5 17.5 25.5H11C9.895 25.5 9 24.605 9 23.5V14.5Z"
      fill="#F5F6F7"
    />
    <path
      d="M31 14.5C31 12.843 29.657 11.5 28 11.5H23.5C21.567 11.5 20 13.067 20 15V28C20 26.619 21.119 25.5 22.5 25.5H29C30.105 25.5 31 24.605 31 23.5V14.5Z"
      fill="#DAE6E3"
    />
    <path d="M20 6.5L22.6 9.1L20 11.7L17.4 9.1L20 6.5Z" fill="#C85A38" />
    <path d="M12.2 16.5H17M12.2 19.6H15.8M23 16.5H27.8M24.2 19.6H27.8" stroke="#103240" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const HeroEditorialIllustration: React.FC<{ className?: string }> = ({ className = 'w-full h-auto' }) => (
  <svg viewBox="0 0 560 400" fill="none" className={className} role="img" aria-label="Bilingual dialogue between Arabic and English scripts">
    <rect width="560" height="400" rx="20" className="fill-[#EEF1F3] dark:fill-[#14222C]" />
    {/* Subtle architectural grid lines */}
    <path d="M60 80H500M60 160H500M60 240H500M60 320H500" className="stroke-[#DCE2E7] dark:stroke-[#1E313D]" strokeWidth="1" />
    <path d="M140 40V360M280 40V360M420 40V360" className="stroke-[#DCE2E7] dark:stroke-[#1E313D]" strokeWidth="1" />

    {/* Connecting bridge arc */}
    <path d="M180 218C225 148 335 148 380 218" stroke="#C85A38" strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />
    <circle cx="280" cy="166" r="6" fill="#C85A38" />

    {/* Left Arabic Folio Card */}
    <g>
      <rect x="64" y="106" width="184" height="206" rx="14" className="fill-white dark:fill-[#0F1B22] stroke-[#D2DAE0] dark:stroke-[#263946]" strokeWidth="1.5" />
      <rect x="84" y="128" width="44" height="6" rx="3" fill="#32645A" />
      <text x="228" y="196" textAnchor="end" className="fill-[#103240] dark:fill-[#EAF0F3]" style={{ fontFamily: 'IBM Plex Sans Arabic, sans-serif', fontSize: '42px', fontWeight: 600 }}>
        بَيَانٌ
      </text>
      <text x="228" y="232" textAnchor="end" className="fill-[#32645A] dark:fill-[#67B0A1]" style={{ fontFamily: 'IBM Plex Sans Arabic, sans-serif', fontSize: '15px' }}>
        وُضُوحٌ وَتَوَاصُلٌ
      </text>
      <line x1="84" y1="258" x2="228" y2="258" className="stroke-[#E6ECEF] dark:stroke-[#22333F]" />
      <text x="84" y="284" className="fill-[#667985] dark:fill-[#8DA2AF]" style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '12px' }}>
        /ba.jaːn/ · RTL
      </text>
    </g>

    {/* Right English Folio Card */}
    <g>
      <rect x="312" y="106" width="184" height="206" rx="14" className="fill-white dark:fill-[#0F1B22] stroke-[#D2DAE0] dark:stroke-[#263946]" strokeWidth="1.5" />
      <rect x="332" y="128" width="44" height="6" rx="3" fill="#236486" />
      <text x="332" y="194" className="fill-[#103240] dark:fill-[#EAF0F3]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '36px', fontWeight: 700, letterSpacing: '-0.02em' }}>
        Clarity
      </text>
      <text x="332" y="232" className="fill-[#236486] dark:fill-[#65A9CC]" style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '15px' }}>
        Expression &amp; dialogue
      </text>
      <line x1="332" y1="258" x2="476" y2="258" className="stroke-[#E6ECEF] dark:stroke-[#22333F]" />
      <text x="332" y="284" className="fill-[#667985] dark:fill-[#8DA2AF]" style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '12px' }}>
        /ˈklær.ɪ.ti/ · LTR
      </text>
    </g>

    {/* Bottom architectural legend strip */}
    <rect x="134" y="336" width="292" height="34" rx="8" className="fill-[#103240] dark:fill-[#1D3542]" />
    <text x="280" y="357" textAnchor="middle" fill="#F5F6F7" style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '11px', letterSpacing: '0.04em' }}>
      A0 · A1 · A2 · B1 · B2 · C1 · C2
    </text>
  </svg>
);

export const SceneIllustration: React.FC<{ scene?: string; className?: string }> = ({
  scene = 'study',
  className = 'w-14 h-14',
}) => {
  if (scene === 'alphabet') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect width="64" height="64" rx="14" className="fill-[#EAF2F7] dark:fill-[#152834]" />
        <text x="41" y="39" textAnchor="middle" className="fill-[#103240] dark:fill-[#E6EFF3]" style={{ fontFamily: 'IBM Plex Sans Arabic, sans-serif', fontSize: '26px', fontWeight: 700 }}>
          ع
        </text>
        <text x="21" y="38" textAnchor="middle" fill="#C85A38" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '22px', fontWeight: 700 }}>
          A
        </text>
      </svg>
    );
  }
  if (scene === 'greeting') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect width="64" height="64" rx="14" className="fill-[#E9F2F0] dark:fill-[#152D28]" />
        <rect x="12" y="16" width="26" height="18" rx="6" fill="#32645A" />
        <path d="M18 34L15 41L24 34" fill="#32645A" />
        <rect x="26" y="28" width="26" height="18" rx="6" className="fill-[#103240] dark:fill-[#65A9CC]" />
        <path d="M46 46L49 52L40 46" className="fill-[#103240] dark:fill-[#65A9CC]" />
        <path d="M18 25H32M32 37H46" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (scene === 'cafe') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect width="64" height="64" rx="14" className="fill-[#FBF0EC] dark:fill-[#2D1D18]" />
        <path d="M18 26H42V38C42 44.627 36.627 50 30 50C23.373 50 18 44.627 18 38V26Z" fill="#C85A38" />
        <path d="M42 30H46C48.209 30 50 31.791 50 34C50 36.209 48.209 38 46 38H42" stroke="#C85A38" strokeWidth="3" />
        <path d="M25 19C25 16 27 16 27 13M33 19C33 16 35 16 35 13" stroke="#103240" className="dark:stroke-[#EAF0F3]" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (scene === 'travel') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect width="64" height="64" rx="14" className="fill-[#EAF2F7] dark:fill-[#152834]" />
        <circle cx="32" cy="32" r="18" stroke="#236486" strokeWidth="2.5" />
        <path d="M14 32H50M32 14C37 19 37 45 32 50M32 14C27 19 27 45 32 50" stroke="#236486" strokeWidth="2" />
      </svg>
    );
  }
  if (scene === 'breakfast') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect width="64" height="64" rx="14" className="fill-[#FBF2E6] dark:fill-[#2B2016]" />
        <ellipse cx="32" cy="40" rx="19" ry="7" fill="#E8DCC8" />
        <circle cx="26" cy="34" r="7" fill="#C85A38" />
        <circle cx="38" cy="31" r="6" fill="#32645A" />
        <path d="M18 24H30V29C30 32.3 27.3 35 24 35C20.7 35 18 32.3 18 29V24Z" className="fill-[#103240] dark:fill-[#65A9CC]" />
        <path d="M40 20V25M44 18V24" stroke="#C85A38" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (scene === 'school') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect width="64" height="64" rx="14" className="fill-[#EAF2F0] dark:fill-[#152826]" />
        <rect x="13" y="16" width="38" height="24" rx="4" fill="#32645A" />
        <path d="M20 25H44M20 31H36" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <rect x="20" y="44" width="24" height="4" rx="2" fill="#C85A38" />
        <path d="M16 48H48" className="stroke-[#103240] dark:stroke-[#9EB6C2]" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (scene === 'library') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect width="64" height="64" rx="14" className="fill-[#EEF1F3] dark:fill-[#182731]" />
        <rect x="14" y="16" width="10" height="32" rx="2" fill="#103240" />
        <rect x="26" y="20" width="10" height="28" rx="2" fill="#32645A" />
        <rect x="38" y="14" width="11" height="34" rx="2" fill="#C85A38" />
        <path d="M12 49H52" className="stroke-[#103240] dark:stroke-[#9EB6C2]" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-[#EEF1F3] dark:fill-[#182731]" />
      <rect x="14" y="18" width="17" height="28" rx="3" fill="#103240" />
      <rect x="33" y="18" width="17" height="28" rx="3" fill="#32645A" />
      <path d="M18 25H27M18 31H25M37 25H46M37 31H44" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

