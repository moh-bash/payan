import React from 'react';

export const BayanLogoMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="currentColor" className="text-[#0f5c63] dark:text-[#1d4652]" />
    <path
      d="M9 14.5C9 12.843 10.343 11.5 12 11.5H16.5C18.433 11.5 20 13.067 20 15V28C20 26.619 18.881 25.5 17.5 25.5H11C9.895 25.5 9 24.605 9 23.5V14.5Z"
      fill="#F5F7F8"
    />
    <path
      d="M31 14.5C31 12.843 29.657 11.5 28 11.5H23.5C21.567 11.5 20 13.067 20 15V28C20 26.619 21.119 25.5 22.5 25.5H29C30.105 25.5 31 24.605 31 23.5V14.5Z"
      fill="#D7E7E6"
    />
    <path d="M20 6.5L22.6 9.1L20 11.7L17.4 9.1L20 6.5Z" fill="#C85A38" />
    <path d="M12.2 16.5H17M12.2 19.6H15.8M23 16.5H27.8M24.2 19.6H27.8" stroke="#0f5c63" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const HeroEditorialIllustration: React.FC<{ className?: string }> = ({ className = 'w-full h-auto' }) => (
  <svg viewBox="0 0 560 400" fill="none" className={className} role="img" aria-label="Bilingual dialogue between Arabic and English scripts">
    <rect width="560" height="400" rx="20" className="fill-[#EEF3F4] dark:fill-[#132028]" />
    <path d="M60 80H500M60 160H500M60 240H500M60 320H500" className="stroke-[#DAE3E7] dark:stroke-[#1E313D]" strokeWidth="1" />
    <path d="M140 40V360M280 40V360M420 40V360" className="stroke-[#DAE3E7] dark:stroke-[#1E313D]" strokeWidth="1" />
    <path d="M180 218C225 148 335 148 380 218" stroke="#C85A38" strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />
    <circle cx="280" cy="166" r="6" fill="#C85A38" />
    <g>
      <rect x="64" y="106" width="184" height="206" rx="14" className="fill-white dark:fill-[#0F1B22] stroke-[#D0DCE2] dark:stroke-[#263946]" strokeWidth="1.5" />
      <rect x="84" y="128" width="44" height="6" rx="3" fill="#0F6A73" />
      <text x="228" y="196" textAnchor="end" className="fill-[#0F232E] dark:fill-[#EAF0F3]" style={{ fontFamily: 'Tajawal, IBM Plex Sans Arabic, sans-serif', fontSize: '42px', fontWeight: 700 }}>
        بَيَانٌ
      </text>
      <text x="228" y="232" textAnchor="end" className="fill-[#0F6A73] dark:fill-[#53BAC4]" style={{ fontFamily: 'Tajawal, IBM Plex Sans Arabic, sans-serif', fontSize: '15px' }}>
        وُضُوحٌ وَتَوَاصُلٌ
      </text>
      <line x1="84" y1="258" x2="228" y2="258" className="stroke-[#E6ECEF] dark:stroke-[#22333F]" />
      <text x="84" y="284" className="fill-[#667985] dark:fill-[#8DA2AF]" style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '12px' }}>
        /ba.jaːn/ · RTL
      </text>
    </g>
    <g>
      <rect x="312" y="106" width="184" height="206" rx="14" className="fill-white dark:fill-[#0F1B22] stroke-[#D0DCE2] dark:stroke-[#263946]" strokeWidth="1.5" />
      <rect x="332" y="128" width="44" height="6" rx="3" fill="#1E6C93" />
      <text x="332" y="194" className="fill-[#0F232E] dark:fill-[#EAF0F3]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '36px', fontWeight: 700, letterSpacing: '-0.02em' }}>
        Clarity
      </text>
      <text x="332" y="232" className="fill-[#1E6C93] dark:fill-[#70B7DC]" style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '15px' }}>
        Expression &amp; dialogue
      </text>
      <line x1="332" y1="258" x2="476" y2="258" className="stroke-[#E6ECEF] dark:stroke-[#22333F]" />
      <text x="332" y="284" className="fill-[#667985] dark:fill-[#8DA2AF]" style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '12px' }}>
        /ˈklær.ɪ.ti/ · LTR
      </text>
    </g>
    <rect x="134" y="336" width="292" height="34" rx="8" className="fill-[#0F232E] dark:fill-[#1D3542]" />
    <text x="280" y="357" textAnchor="middle" fill="#F5F6F7" style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '11px', letterSpacing: '0.04em' }}>
      A0 · A1 · A2 · B1 · B2 · C1 · C2
    </text>
  </svg>
);

export const SceneIllustration: React.FC<{ scene?: string; className?: string }> = ({
  scene = 'study',
  className = 'w-14 h-14',
}) => {
  switch (scene) {
    case 'alphabet':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#E7F1F3] dark:fill-[#142931]" />
          <text x="41" y="39" textAnchor="middle" className="fill-[#0F232E] dark:fill-[#E6EFF3]" style={{ fontFamily: 'Tajawal, sans-serif', fontSize: '26px', fontWeight: 700 }}>
            ع
          </text>
          <text x="21" y="38" textAnchor="middle" fill="#C85A38" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '22px', fontWeight: 700 }}>
            A
          </text>
        </svg>
      );
    case 'greeting':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#E6F3F1] dark:fill-[#132B27]" />
          <rect x="11" y="15" width="27" height="18" rx="6" fill="#0F6A73" />
          <path d="M17 33L14 40L23 33" fill="#0F6A73" />
          <rect x="26" y="29" width="27" height="18" rx="6" className="fill-[#0F232E] dark:fill-[#53BAC4]" />
          <path d="M47 47L50 53L41 47" className="fill-[#0F232E] dark:fill-[#53BAC4]" />
          <path d="M18 24H31M33 38H46" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'family':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#FBF0EA] dark:fill-[#2B1F1A]" />
          <circle cx="22" cy="24" r="6" fill="#0F6A73" />
          <path d="M12 46C12 39.4 16.5 34 22 34C27.5 34 32 39.4 32 46" fill="#0F6A73" />
          <circle cx="42" cy="24" r="6" fill="#C85A38" />
          <path d="M32 46C32 39.4 36.5 34 42 34C47.5 34 52 39.4 52 46" fill="#C85A38" />
          <circle cx="32" cy="30" r="4.5" className="fill-[#0F232E] dark:fill-[#70B7DC]" />
          <path d="M24 49C24 43.5 27.6 39 32 39C36.4 39 40 43.5 40 49" className="fill-[#0F232E] dark:fill-[#70B7DC]" />
        </svg>
      );
    case 'housing':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EAF2F4] dark:fill-[#16272F]" />
          <path d="M12 31L32 15L52 31" stroke="#C85A38" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="17" y="29" width="30" height="22" rx="3" fill="#0F6A73" />
          <rect x="27" y="38" width="10" height="13" rx="2" fill="#FBF0EA" />
          <rect x="21" y="33" width="6" height="5" rx="1" fill="#D7ECEC" />
          <rect x="37" y="33" width="6" height="5" rx="1" fill="#D7ECEC" />
        </svg>
      );
    case 'daily-life':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EEF3F0] dark:fill-[#172824]" />
          <circle cx="32" cy="32" r="18" className="fill-white dark:fill-[#0F1B22]" stroke="#0F6A73" strokeWidth="2.5" />
          <path d="M32 21V32L40 36" stroke="#C85A38" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="2.2" fill="#0F232E" />
          <path d="M32 17V19M32 45V47M17 32H19M45 32H47" stroke="#0F6A73" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'food':
    case 'breakfast':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#FBF2E6] dark:fill-[#2B2016]" />
          <ellipse cx="32" cy="40" rx="19" ry="7" fill="#E8DCC8" />
          <circle cx="26" cy="34" r="7" fill="#C85A38" />
          <circle cx="38" cy="31" r="6" fill="#0F6A73" />
          <path d="M18 24H30V29C30 32.3 27.3 35 24 35C20.7 35 18 32.3 18 29V24Z" className="fill-[#0F232E] dark:fill-[#65A9CC]" />
          <path d="M40 20V25M44 18V24" stroke="#C85A38" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'prayer':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#E7F2F1] dark:fill-[#132929]" />
          <path d="M32 14C24 21 19 26 19 34H45C45 26 40 21 32 14Z" fill="#0F6A73" />
          <rect x="16" y="34" width="32" height="16" rx="2" className="fill-[#0F232E] dark:fill-[#1E4B53]" />
          <path d="M27 50V42C27 39.2 29.2 37 32 37C34.8 37 37 39.2 37 42V50" fill="#F5F7F8" />
          <circle cx="32" cy="11" r="2.2" fill="#C85A38" />
          <rect x="49" y="22" width="4" height="28" rx="1.5" fill="#0F6A73" />
          <rect x="11" y="22" width="4" height="28" rx="1.5" fill="#0F6A73" />
        </svg>
      );
    case 'school':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EAF2F0] dark:fill-[#152826]" />
          <rect x="13" y="16" width="38" height="24" rx="4" fill="#0F6A73" />
          <path d="M20 25H44M20 31H36" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <rect x="20" y="44" width="24" height="4" rx="2" fill="#C85A38" />
          <path d="M16 48H48" className="stroke-[#0F232E] dark:stroke-[#9EB6C2]" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'work':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EBF0F4] dark:fill-[#16232D]" />
          <rect x="23" y="16" width="18" height="8" rx="3" stroke="#0F6A73" strokeWidth="2.5" />
          <rect x="13" y="22" width="38" height="26" rx="5" className="fill-[#0F232E] dark:fill-[#1D4E59]" />
          <path d="M13 33H51" stroke="#C85A38" strokeWidth="2.5" />
          <rect x="28" y="30" width="8" height="6" rx="1.5" fill="#F5F7F8" />
        </svg>
      );
    case 'shopping':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#FBF0EC] dark:fill-[#2B1D19]" />
          <path d="M17 24H47L44 49H20L17 24Z" fill="#C85A38" />
          <path d="M24 24V20C24 15.6 27.6 12 32 12C36.4 12 40 15.6 40 20V24" stroke="#0F232E" className="dark:stroke-[#E6EFF3]" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M26 35H38" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'weather':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EAF2F8] dark:fill-[#152532]" />
          <circle cx="24" cy="24" r="8" fill="#E69A3A" />
          <path d="M22 41H44C47.9 41 51 37.9 51 34C51 30.4 48.3 27.4 44.8 27C43.7 22.9 40 20 35.5 20C30.3 20 26 24.2 26 29.4C26 29.6 26 29.8 26 30C22.6 30.5 20 33.4 20 37C20 39.2 20.9 41 22 41Z" fill="#0F6A73" />
          <path d="M26 46L24 50M34 46L32 50M42 46L40 50" stroke="#1E6C93" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'places':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EBF3F1] dark:fill-[#152A28]" />
          <path d="M32 13C24.3 13 18 19.3 18 27C18 37.5 32 51 32 51C32 51 46 37.5 46 27C46 19.3 39.7 13 32 13Z" fill="#0F6A73" />
          <circle cx="32" cy="27" r="6" fill="#FBF0EA" />
          <circle cx="32" cy="27" r="2.5" fill="#C85A38" />
        </svg>
      );
    case 'hobbies':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#F3EEF6] dark:fill-[#241E2B]" />
          <path d="M18 46L34 18L46 25L30 53L18 46Z" fill="#0F6A73" />
          <path d="M34 18L41 12L49 17L46 25" fill="#C85A38" />
          <path d="M18 46L15 54L24 51" fill="#0F232E" />
          <circle cx="24" cy="22" r="4" fill="#E69A3A" />
        </svg>
      );
    case 'hajj':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#F6F1E6] dark:fill-[#272116]" />
          <rect x="19" y="20" width="26" height="28" rx="2" fill="#182228" />
          <rect x="19" y="26" width="26" height="4.5" fill="#D4A24C" />
          <rect x="33" y="34" width="6" height="10" rx="1" fill="#D4A24C" />
          <path d="M13 51H51" stroke="#0F6A73" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'health':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#ECF5F3] dark:fill-[#142B27]" />
          <rect x="15" y="19" width="34" height="28" rx="6" fill="white" className="dark:fill-[#0F1B22]" stroke="#0F6A73" strokeWidth="2.4" />
          <path d="M32 26V40M25 33H39" stroke="#C85A38" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'vacation':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EAF4F7] dark:fill-[#142730]" />
          <circle cx="44" cy="18" r="6" fill="#E69A3A" />
          <path d="M12 42C20 38 28 46 36 42C44 38 48 42 52 40V50H12V42Z" fill="#0F6A73" />
          <path d="M24 41V21L38 35H24" fill="#C85A38" />
          <path d="M24 41H16L20 45H36L40 41H24Z" className="fill-[#0F232E] dark:fill-[#E6EFF3]" />
        </svg>
      );
    case 'cafe':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#FBF0EC] dark:fill-[#2D1D18]" />
          <path d="M18 26H42V38C42 44.627 36.627 50 30 50C23.373 50 18 44.627 18 38V26Z" fill="#C85A38" />
          <path d="M42 30H46C48.209 30 50 31.791 50 34C50 36.209 48.209 38 46 38H42" stroke="#C85A38" strokeWidth="3" />
          <path d="M25 19C25 16 27 16 27 13M33 19C33 16 35 16 35 13" stroke="#0F232E" className="dark:stroke-[#EAF0F3]" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'travel':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EAF2F7] dark:fill-[#152834]" />
          <circle cx="32" cy="32" r="18" stroke="#1E6C93" strokeWidth="2.5" />
          <path d="M14 32H50M32 14C37 19 37 45 32 50M32 14C27 19 27 45 32 50" stroke="#1E6C93" strokeWidth="2" />
        </svg>
      );
    case 'library':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EEF2F4] dark:fill-[#182731]" />
          <rect x="14" y="16" width="10" height="32" rx="2" fill="#0F232E" />
          <rect x="26" y="20" width="10" height="28" rx="2" fill="#0F6A73" />
          <rect x="38" y="14" width="11" height="34" rx="2" fill="#C85A38" />
          <path d="M12 49H52" className="stroke-[#0F232E] dark:stroke-[#9EB6C2]" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" className="fill-[#EEF2F4] dark:fill-[#182731]" />
          <rect x="14" y="18" width="17" height="28" rx="3" fill="#0F232E" />
          <rect x="33" y="18" width="17" height="28" rx="3" fill="#0F6A73" />
          <path d="M18 25H27M18 31H25M37 25H46M37 31H44" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};
