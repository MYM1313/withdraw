
import React, { useEffect, useState, useMemo } from 'react';
import { AppLogoIcon } from '../icons/AppLogoIcon';

interface PremiumIntroAnimationProps {
    onFinish: () => void;
}

const PremiumIntroAnimation: React.FC<PremiumIntroAnimationProps> = ({ onFinish }) => {
    // Animation phases
    const [showLogo, setShowLogo] = useState(false);
    const [showTitle, setShowTitle] = useState(false);
    const [showSubtitle, setShowSubtitle] = useState(false);
    const [showTagline, setShowTagline] = useState(false);
    const [isExiting, setIsExiting] = useState(false);

    // Generate random particles for background ambiance
    const particles = useMemo(() => Array.from({ length: 20 }).map((_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: `${Math.random() * 2}s`,
        duration: `${3 + Math.random() * 3}s`,
        size: `${2 + Math.random() * 3}px`
    })), []);

    useEffect(() => {
        // 3-Second Animation Timeline
        const timers = [
            // 0.1s: Logo Reveal (Scale Up + Fade In)
            setTimeout(() => setShowLogo(true), 100), 
            
            // 0.8s: "MYM" Title (Slide Up)
            setTimeout(() => setShowTitle(true), 800),

            // 1.4s: "Manage Your Money" (Slide Up)
            setTimeout(() => setShowSubtitle(true), 1400),

            // 2.0s: Tagline (Fade In)
            setTimeout(() => setShowTagline(true), 2000),

            // 2.7s: Start Exit Transition (Fade Out + Blur)
            setTimeout(() => setIsExiting(true), 2700),

            // 3.0s: Complete & Unmount
            setTimeout(() => onFinish(), 3000)
        ];

        return () => timers.forEach(clearTimeout);
    }, [onFinish]);

    return (
        <div 
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] overflow-hidden transition-all duration-500 ease-in-out ${isExiting ? 'opacity-0 scale-95 filter blur-sm' : 'opacity-100'}`}
        >
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#020408] via-[#080c16] to-[#0f1420] opacity-90"></div>
            
            {/* Animated Particles */}
            <div className="absolute inset-0 pointer-events-none">
                {particles.map((p) => (
                    <div 
                        key={p.id}
                        className="absolute bg-sky-500/20 rounded-full animate-pulse"
                        style={{
                            left: p.left,
                            top: p.top,
                            width: p.size,
                            height: p.size,
                            animationDelay: p.delay,
                            animationDuration: p.duration,
                            filter: 'blur(1px)'
                        }}
                    />
                ))}
            </div>

            {/* Subtle Flowing Lines */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
                 <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-500 to-transparent animate-scanline" style={{ animationDuration: '3s' }}></div>
                 <div className="absolute top-1/2 left-0 w-full h-64 bg-gradient-to-r from-sky-900/0 via-sky-500/5 to-sky-900/0 transform -skew-y-12 translate-y-1/2"></div>
            </div>

            {/* Ambient Glow Center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-sky-600/10 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '4s' }}></div>

            <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                
                {/* 1. Logo Container */}
                <div 
                    className={`transform transition-all duration-1000 cubic-bezier(0.34, 1.56, 0.64, 1) ${showLogo ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-50 translate-y-4'}`}
                >
                    <div className="w-24 h-24 relative drop-shadow-[0_0_30px_rgba(56,189,248,0.4)]">
                        <div className="absolute inset-0 bg-sky-500/20 rounded-full blur-xl animate-pulse"></div>
                        <AppLogoIcon className="w-full h-full relative z-10" />
                    </div>
                </div>

                {/* Text Container (Vertical Stack) */}
                <div className="flex flex-col items-center">
                    
                    {/* 2. MYM Title */}
                    <h1 
                        className={`text-5xl font-black text-white font-montserrat tracking-widest transition-all duration-700 ease-out transform mb-2 ${showTitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                        style={{ textShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                    >
                        MYM
                    </h1>

                    {/* 3. Manage Your Money */}
                    <h2 
                        className={`text-lg font-medium text-sky-100/90 font-montserrat tracking-wide transition-all duration-700 ease-out transform mb-3 ${showSubtitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                    >
                        Manage Your Money
                    </h2>

                    {/* 4. Tagline */}
                    <div className={`overflow-hidden transition-all duration-1000 ease-out ${showTagline ? 'opacity-100 max-h-10' : 'opacity-0 max-h-0'}`}>
                        <p 
                            className="text-xs font-light text-gray-400 tracking-[0.2em] uppercase bg-gradient-to-r from-transparent via-white/10 to-transparent py-1 px-4 rounded-full"
                        >
                            Helping you achieve financial freedom
                        </p>
                    </div>

                </div>
            </div>
            
            <style>{`
                @keyframes scanline {
                    0% { transform: translateY(-100vh); opacity: 0; }
                    50% { opacity: 1; }
                    100% { transform: translateY(100vh); opacity: 0; }
                }
                .animate-scanline {
                    animation: scanline 3s linear infinite;
                }
            `}</style>
        </div>
    );
};

export default PremiumIntroAnimation;
