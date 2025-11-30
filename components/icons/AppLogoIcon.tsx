import React from 'react';

export const AppLogoIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className={className}>
        <defs>
            <linearGradient id="appLogoBarFace" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#5B8DEA"/>
                <stop offset="100%" stopColor="#3A6AC1"/>
            </linearGradient>
            <linearGradient id="appLogoBarTop" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#7CA3EE"/>
                <stop offset="100%" stopColor="#5B8DEA"/>
            </linearGradient>
            <filter id="appLogoStarGlow">
                <feGaussianBlur in="SourceGraphic" stdDeviation="1.5"/>
            </filter>
            <linearGradient id="appLogoSwoosh" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="white" />
                <stop offset="100%" stopColor="#E0E0E0" />
            </linearGradient>
        </defs>
        
        <g transform="translate(0, 5)">
            <rect x="22" y="40" width="14" height="45" fill="url(#appLogoBarFace)"/>
            <path d="M22 40 L25 37 L39 37 L36 40 Z" fill="url(#appLogoBarTop)" />
            <rect x="40" y="53" width="14" height="32" fill="url(#appLogoBarFace)"/>
            <path d="M40 53 L43 50 L57 50 L54 53 Z" fill="url(#appLogoBarTop)" />
            <rect x="58" y="35" width="14" height="50" fill="url(#appLogoBarFace)"/>
            <path d="M58 35 L61 32 L75 32 L72 35 Z" fill="url(#appLogoBarTop)" />
            <rect x="76" y="25" width="14" height="60" fill="url(#appLogoBarFace)"/>
            <path d="M76 25 L79 22 L93 22 L90 25 Z" fill="url(#appLogoBarTop)" />
        </g>

        {/* Swoosh Path */}
        <path d="M15 80 C 40 98, 70 70, 85 55 L 98 48 L 92 58 C 75 75, 45 92, 20 75 Z" fill="url(#appLogoSwoosh)" />

        <g fill="white" filter="url(#appLogoStarGlow)">
            <path transform="translate(30 25) scale(0.5)" d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" />
            <path transform="translate(48 18) scale(0.65)" d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" />
            <path transform="translate(68 22) scale(0.6)" d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" />
            <path transform="translate(82 17) scale(0.4)" d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" />
        </g>
    </svg>
);