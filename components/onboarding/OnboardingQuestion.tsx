
import React, { FC, ReactNode, useState, useEffect } from 'react';

interface OnboardingQuestionProps {
    children: ReactNode;
    animationKey: number;
    direction: 'forward' | 'backward';
}

const OnboardingQuestion: FC<OnboardingQuestionProps> = ({ children, animationKey, direction }) => {
    const [currentChildren, setCurrentChildren] = useState(children);
    const [currentKey, setCurrentKey] = useState(animationKey);
    const [animationClass, setAnimationClass] = useState('animate-complex-fade-in');

    useEffect(() => {
        if (animationKey === currentKey) {
            setCurrentChildren(children);
            return;
        }

        const outAnimation = 'animate-complex-fade-out';
        
        setAnimationClass(outAnimation);

        const timer = setTimeout(() => {
            setCurrentChildren(children);
            setCurrentKey(animationKey);
            const inAnimation = 'animate-complex-fade-in';
            setAnimationClass(inAnimation);
        }, 400); // Match this with animation duration in index.html

        return () => clearTimeout(timer);
    }, [children, animationKey, direction, currentKey]);

    return (
        <div key={currentKey} className={`absolute inset-0 p-6 flex flex-col justify-center ${animationClass}`}>
            {currentChildren}
        </div>
    );
};

export default OnboardingQuestion;
