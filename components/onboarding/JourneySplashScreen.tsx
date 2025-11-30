import React, { useEffect, useState, FC } from 'react';
import { UserWithGraphIcon } from '../icons/UserWithGraphIcon';

interface JourneySplashScreenProps {
    onFinish: () => void;
}

const JourneySplashScreen: FC<JourneySplashScreenProps> = ({ onFinish }) => {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        const sequence = [
            setTimeout(() => handleExit(), 7500),  // Auto-advance
        ];
        return () => sequence.forEach(clearTimeout);
    }, []);

    const handleExit = () => {
        if (isExiting) return;
        setIsExiting(true);
        setTimeout(onFinish, 500);
    };

    return (
        <div 
            onClick={handleExit}
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-[#0a0f1f] to-black cursor-pointer transition-opacity duration-500 ${isExiting ? 'opacity-0' : 'opacity-100'}`}
        >
            <div className="relative w-full h-full max-w-md max-h-[80vh] flex items-center justify-center">

                {/* --- Scene 1: User + Text --- */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center animate-fade-in-out-sequence" style={{ animationDuration: '2.0s', animationDelay: '0s' }}>
                    <div className="relative">
                        <UserWithGraphIcon />
                        <div className="absolute inset-0 bg-sky-400/20 rounded-full blur-xl animate-pulse"></div>
                    </div>
                    <p className="mt-4 text-gray-300 text-lg">You want financial freedom?</p>
                </div>

                {/* --- Scene 2: Path + Particles --- */}
                <div className="absolute inset-0 animate-fade-in-out-sequence" style={{ animationDuration: '2.0s', animationDelay: '2.0s' }}>
                    <svg viewBox="0 0 300 300" className="w-full h-full">
                        <path id="journeyPath" d="M50 150 C 100 100, 200 200, 250 150" fill="none" stroke="#0ea5e9" strokeWidth="2" className="[stroke-dasharray:1000] [stroke-dashoffset:1000] animate-[draw-path-journey_1.5s_ease-out_forwards]" style={{ filter: 'drop-shadow(0 0 8px #0ea5e9)' }} />
                    </svg>
                </div>

                {/* --- Scene 3: Compounding Curve --- */}
                <div className="absolute inset-0 animate-fade-in-out-sequence" style={{ animationDuration: '2.0s', animationDelay: '4.0s' }}>
                    <svg viewBox="0 0 300 300" className="w-full h-full">
                         <path id="growthCurve" d="M50 250 C 100 250, 150 100, 250 80" fill="none" stroke="#38bdf8" strokeWidth="3" className="[stroke-dasharray:1000] [stroke-dashoffset:1000] animate-[draw-path-journey_1.5s_ease-out_forwards]" style={{ filter: 'drop-shadow(0 0 10px #38bdf8)' }} />
                    </svg>
                </div>

                {/* --- Scene 4: Dashboard, Text, Icons --- */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center animate-fade-in-out-sequence" style={{ animationDuration: '2.0s', animationDelay: '6.0s' }}>
                    <div className="w-48 h-32 border-2 border-sky-400/50 bg-sky-900/10 rounded-xl p-2 flex flex-col">
                        <div className="h-4 border-b border-sky-400/30"></div>
                        <div className="flex-1"></div>
                    </div>
                    <p className="mt-4 text-lg font-semibold tracking-wider text-gray-300">Track. Grow. Succeed.</p>
                </div>
            </div>
        </div>
    );
};

export default JourneySplashScreen;