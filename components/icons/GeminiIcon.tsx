
import React from 'react';

export const GeminiIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className={className}>
        <path d="M12 3C13.6569 3 15 4.34315 15 6C15 7.65685 16.3431 9 18 9C19.6569 9 21 10.3431 21 12C21 13.6569 19.6569 15 18 15C16.3431 15 15 16.3431 15 18C15 19.6569 13.6569 21 12 21C10.3431 21 9 19.6569 9 18C9 16.3431 7.65685 15 6 15C4.34315 15 3 13.6569 3 12C3 10.3431 4.34315 9 6 9C7.65685 9 9 7.65685 9 6C9 4.34315 10.3431 3 12 3Z" fill="url(#gemini-gradient)" />
        <path d="M16 3L16.5 5.5L19 6L16.5 6.5L16 9L15.5 6.5L13 6L15.5 5.5L16 3Z" fill="url(#gemini-gradient)" opacity="0.5" transform="translate(2, -2) scale(0.6)"/>
        <defs>
            <linearGradient id="gemini-gradient" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
        </defs>
    </svg>
);
