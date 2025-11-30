
import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
    onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        // Auto-advance after 3 seconds (+ exit animation time handled internally)
        const timer = setTimeout(() => {
            handleExit();
        }, 3000);

        return () => clearTimeout(timer);
    }, []);

    const handleExit = () => {
        if (isExiting) return;
        setIsExiting(true);
        // Allow exit animation to play (fade out / scale up)
        setTimeout(() => {
            onFinish();
        }, 600); 
    };

    return (
        <div 
            onClick={handleExit}
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0D1117] cursor-pointer transition-all duration-700 ease-in-out ${isExiting ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100'}`}
        >
            {/* Background Ambient Glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '4s' }}></div>
            </div>

            <div className="relative z-10 flex flex-col items-center">
                {/* Animated Logo Container */}
                <div className="relative w-32 h-32 mb-8">
                    {/* Abstract Geometric Logo */}
                    <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="animate-float">
                        <defs>
                            <linearGradient id="splash-gradient" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#38BDF8" />
                                <stop offset="0.5" stopColor="#818CF8" />
                                <stop offset="1" stopColor="#C084FC" />
                            </linearGradient>
                            <filter id="glow">
                                <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                                <feMerge>
                                    <feMergeNode in="coloredBlur"/>
                                    <feMergeNode in="SourceGraphic"/>
                                </feMerge>
                            </filter>
                        </defs>
                        
                        {/* Logo Background Shape */}
                        <rect x="10" y="10" width="80" height="80" rx="20" fill="#1E293B" fillOpacity="0.5" className="animate-scale-in" style={{ transformOrigin: 'center', animationDuration: '0.8s' }} />
                        <rect x="10" y="10" width="80" height="80" rx="20" stroke="white" strokeOpacity="0.1" strokeWidth="1" />

                        {/* Animated M / Graph Path */}
                        <path 
                            d="M25 65 V35 L40 50 L60 30 V65" 
                            stroke="url(#splash-gradient)" 
                            strokeWidth="6" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                            filter="url(#glow)"
                            className="splash-draw-path"
                        />
                        
                        {/* Growth Dot */}
                        <circle cx="60" cy="30" r="4" fill="#FBBF24" className="animate-ping" style={{ animationDuration: '2s', animationDelay: '1.5s' }} />
                        <circle cx="60" cy="30" r="3" fill="#FBBF24" className="animate-fade-in" style={{ animationDelay: '1.2s' }} />
                    </svg>
                </div>

                {/* Text Animations */}
                <div className="text-center space-y-2 overflow-hidden">
                    <h1 className="text-4xl font-bold font-montserrat text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-400 tracking-widest animate-slide-up-fade-in" style={{ animationDelay: '0.5s' }}>
                        MYM
                    </h1>
                    <div className="h-6 overflow-hidden">
                        <p className="text-xs font-medium text-sky-400 uppercase tracking-[0.3em] animate-slide-up-fade-in" style={{ animationDelay: '1s' }}>
                            Manage Your Money
                        </p>
                    </div>
                </div>
                
                {/* Tagline */}
                <div className="mt-12 h-8 overflow-hidden">
                    <p className="text-sm text-gray-400 font-light italic animate-fade-in" style={{ animationDelay: '1.8s', animationDuration: '1s' }}>
                        Your Path to Financial Freedom
                    </p>
                </div>
            </div>

            {/* CSS Styles for specific animations in this component */}
            <style>{`
                .splash-draw-path {
                    stroke-dasharray: 200;
                    stroke-dashoffset: 200;
                    animation: draw 1.5s ease-out forwards 0.3s;
                }
                @keyframes draw {
                    to { stroke-dashoffset: 0; }
                }
                .animate-scale-in {
                    animation: scaleIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                    transform: scale(0);
                    opacity: 0;
                }
                @keyframes scaleIn {
                    to { transform: scale(1); opacity: 1; }
                }
            `}</style>
        </div>
    );
};

export default SplashScreen;
