
import React, { FC, useContext, useState } from 'react';
import { FinancialContext } from '../App';
import { AppSettings } from '../types';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';

// Local icon components for this screen
const UserCircleIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const PaintBrushIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.998 15.998 0 011.622-3.385m5.043.025a15.998 15.998 0 001.622-3.385m3.388 1.62a15.998 15.998 0 00-1.622-3.385m-5.043-.025a15.998 15.998 0 01-3.388-1.621m-5.043.025a15.998 15.998 0 00-3.388-1.622m5.043-.025a15.998 15.998 0 01-1.622-3.385" /></svg>;
const InfoCircleIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const ChevronRightIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>;
const ResetIcon: FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.667 0l3.181-3.183m-4.991-2.691L15 12" /></svg>;

// Enhanced Reusable Components
const SettingsCard: FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; className?: string; animationDelay?: number; }> = ({ title, icon, children, className, animationDelay = 0 }) => (
    <div className={`premium-glass !p-0 !rounded-3xl overflow-hidden animate-slide-up-fade-in ${className}`} style={{ animationDelay: `${animationDelay}ms` }}>
        <div className="px-6 py-5 flex items-center space-x-4 border-b border-white/5 bg-gradient-to-r from-white/5 to-transparent">
            <div className="p-2.5 bg-gradient-to-br from-gray-800 to-black rounded-2xl text-sky-400 border border-white/10 shadow-lg shadow-sky-500/10">
                {icon}
            </div>
            <h2 className="text-lg font-bold text-white tracking-wide font-montserrat">{title}</h2>
        </div>
        <div className="p-3 space-y-1">{children}</div>
    </div>
);

const SettingsRow: FC<{ label: string; description?: string; children: React.ReactNode; onClick?: () => void; warning?: boolean }> = ({ label, description, children, onClick, warning }) => (
    <div onClick={onClick} className={`group flex justify-between items-center p-4 rounded-2xl transition-all duration-300 ${onClick ? 'cursor-pointer hover:bg-white/5 active:scale-[0.98]' : 'hover:bg-white/5'}`}>
        <div className="flex flex-col justify-center">
            <p className={`font-semibold text-sm transition-colors ${warning ? 'text-red-400 group-hover:text-red-300' : 'text-gray-200 group-hover:text-white'}`}>{label}</p>
            {description && <p className="text-xs text-gray-500 mt-0.5 group-hover:text-gray-400 transition-colors">{description}</p>}
        </div>
        <div className="flex-shrink-0 text-gray-400 group-hover:text-white transition-colors">{children}</div>
    </div>
);

const SegmentedControl: FC<{ options: string[]; value: string; onSelect: (val: string) => void; }> = ({ options, value, onSelect }) => (
    <div className="flex gap-1 bg-black/40 p-1 rounded-xl border border-white/10 shadow-inner">
        {options.map(opt => (
            <button key={opt} onClick={() => onSelect(opt)} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 ${value === opt ? 'bg-gradient-to-r from-gray-700 to-gray-800 text-white shadow-md border border-white/10' : 'text-gray-500 hover:text-gray-300'}`}>
                {opt}
            </button>
        ))}
    </div>
);

const ConfirmationModal: FC<{ title: string; message: string; onConfirm: () => void; onCancel: () => void; confirmText?: string; confirmClass?: string; }> = ({ title, message, onConfirm, onCancel, confirmText = "Confirm", confirmClass="bg-red-600 hover:bg-red-500" }) => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-6 animate-fade-in" onClick={onCancel}>
        <div className="bg-[#161b22] border border-white/10 w-full max-w-sm rounded-3xl p-8 shadow-2xl relative overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-orange-500"></div>
            <h3 className="text-xl font-bold text-white mb-2 font-montserrat">{title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-8">{message}</p>
            <div className="flex gap-3">
                <button onClick={onCancel} className="flex-1 py-3.5 bg-white/5 text-gray-300 font-bold rounded-2xl hover:bg-white/10 transition-all border border-white/5">Cancel</button>
                <button onClick={onConfirm} className={`flex-1 py-3.5 text-white font-bold rounded-2xl transition-all shadow-lg active:scale-95 ${confirmClass}`}>{confirmText}</button>
            </div>
        </div>
    </div>
);

const Toast: FC<{ message: string; show: boolean; }> = ({ message, show }) => (
    <div className={`fixed top-24 left-1/2 -translate-x-1/2 z-[100] transition-all duration-500 ${show ? 'animate-slide-in-from-top opacity-100' : 'animate-slide-out-to-top opacity-0 pointer-events-none'}`}>
        <div className="bg-[#1C1C1E]/90 backdrop-blur-md border border-green-500/30 text-green-400 font-semibold py-3 px-6 rounded-2xl shadow-2xl flex items-center space-x-3">
            <span>✅</span>
            <span>{message}</span>
        </div>
    </div>
);


const SettingsScreen: FC<{ onBack: () => void; onNavigate: (view: string, params?: any) => void; }> = ({ onBack, onNavigate }) => {
    const { appSettings, setAppSettings, resetAppSettings } = useContext(FinancialContext);
    const [confirmAction, setConfirmAction] = useState<null | 'reset'>(null);
    const [toastMessage, setToastMessage] = useState('');

    const showToast = (message: string) => {
        setToastMessage(message);
        setTimeout(() => setToastMessage(''), 3000);
    };

    const updateSetting = <K extends keyof AppSettings, V extends keyof AppSettings[K]>(category: K, key: V, value: AppSettings[K][V]) => {
        setAppSettings(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [key]: value,
            }
        }));
        showToast("Settings updated");
    };

    const handleReset = () => {
        resetAppSettings();
        setConfirmAction(null);
        showToast("All settings have been reset to default.");
    };

    return (
        <>
            <Toast message={toastMessage} show={!!toastMessage} />
            {confirmAction === 'reset' && <ConfirmationModal title="Reset All Settings?" message="This will restore all settings to their original defaults. Are you sure?" onConfirm={handleReset} onCancel={() => setConfirmAction(null)} confirmText="Reset" confirmClass="bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-600 hover:to-orange-600 text-white shadow-orange-900/20" />}
            
            <div className="h-full flex flex-col bg-[#0D1117] text-white relative overflow-hidden">
                {/* Background gradients */}
                <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-900/20 to-transparent pointer-events-none" />
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
                
                <header className="sticky top-0 z-20 p-6 bg-[#0D1117]/80 backdrop-blur-xl border-b border-white/5">
                    <div className="flex items-center">
                        <button onClick={onBack} className="p-3 -ml-3 text-gray-400 rounded-full hover:bg-white/10 hover:text-white transition-colors group">
                            <ChevronLeftIcon />
                        </button>
                        <div className="text-center flex-1">
                            <h1 className="text-xl font-bold text-white tracking-wide font-montserrat">Settings</h1>
                        </div>
                        <div className="w-8"></div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar relative z-10">
                    
                    <SettingsCard title="Account & Profile" icon={<UserCircleIcon />} animationDelay={0}>
                        <SettingsRow label="Edit Profile" description="Manage your personal details" onClick={() => onNavigate('editProfile')}>
                            <ChevronRightIcon />
                        </SettingsRow>
                    </SettingsCard>

                    <SettingsCard title="Appearance" icon={<PaintBrushIcon />} animationDelay={100}>
                        <SettingsRow label="Theme Mode">
                            <SegmentedControl options={['Light', 'Dark', 'Auto']} value={appSettings.appearance.theme} onSelect={v => updateSetting('appearance', 'theme', v as typeof appSettings.appearance.theme)} />
                        </SettingsRow>
                        <SettingsRow label="Font Size">
                            <SegmentedControl options={['Small', 'Medium', 'Large']} value={appSettings.appearance.fontSize} onSelect={v => updateSetting('appearance', 'fontSize', v as typeof appSettings.appearance.fontSize)} />
                        </SettingsRow>
                    </SettingsCard>
                    
                    <SettingsCard title="About" icon={<InfoCircleIcon />} animationDelay={200}>
                        <SettingsRow label="App Version">
                            <span className="text-[10px] font-mono font-bold text-sky-400 bg-sky-900/30 px-2.5 py-1 rounded-lg border border-sky-500/20 shadow-inner">v1.0.0</span>
                        </SettingsRow>
                    </SettingsCard>

                     <div className="text-center pt-4 pb-10 animate-slide-up-fade-in" style={{ animationDelay: '300ms' }}>
                        <button onClick={() => setConfirmAction('reset')} className="group flex items-center justify-center space-x-2.5 text-sm font-bold text-amber-500 bg-amber-900/10 border border-amber-500/20 px-8 py-4 rounded-2xl hover:bg-amber-900/20 transition-all active:scale-95 mx-auto w-full max-w-xs shadow-lg hover:shadow-amber-900/10">
                            <ResetIcon />
                            <span>Reset All Settings</span>
                        </button>
                        <p className="text-[10px] text-gray-600 mt-6 font-mono uppercase tracking-[0.2em]">Manage Your Money</p>
                    </div>
                </main>
            </div>
        </>
    );
};

export default SettingsScreen;
