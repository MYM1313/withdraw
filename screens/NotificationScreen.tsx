
import React, { useState, useContext, useMemo, FC, useRef, useEffect } from 'react';
import { FinancialContext } from '../App';
import { Notification, NotificationCategory } from '../types';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';

// --- HELPER FUNCTIONS & COMPONENTS ---

const timeSince = (date: string): string => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) {
        if (Math.floor(interval) === 1) return "Yesterday";
        return Math.floor(interval) + "d ago";
    }
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    return "Just now";
};

const EmptyState: FC = () => (
    <div className="flex flex-col items-center justify-center text-center py-32 animate-fade-in">
        <div className="relative w-32 h-32 mb-6">
            <div className="absolute inset-0 bg-sky-500/10 rounded-full animate-ping" style={{ animationDuration: '3s' }}></div>
            <div className="absolute inset-0 rounded-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 border border-white/5 shadow-2xl">
                <span className="text-5xl animate-float">🔔</span>
            </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-100">You're all caught up!</h2>
        <p className="text-gray-400 mt-3 max-w-xs text-sm leading-relaxed">No new notifications. Stay tuned for insights, reminders, and updates from your AI assistant.</p>
    </div>
);

// --- MAIN SCREEN & SUB-COMPONENTS ---

interface NotificationScreenProps {
    onBack: () => void;
    onNavigate: (view: string, params?: any) => void;
}

const NotificationScreen: FC<NotificationScreenProps> = ({ onBack, onNavigate }) => {
    const { notifications, markNotificationAsRead, clearAllNotifications, deleteNotification, toggleNotificationReadStatus } = useContext(FinancialContext);
    const [filter, setFilter] = useState<NotificationCategory | 'All' | 'Unread'>('All');
    const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

    const filteredNotifications = useMemo(() => {
        let filtered = [...notifications].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        if (filter === 'Unread') return filtered.filter(n => !n.isRead);
        if (filter !== 'All') return filtered.filter(n => n.category === filter);
        return filtered;
    }, [notifications, filter]);

    const groupedNotifications = useMemo(() => {
        const groups: { [key: string]: Notification[] } = { Today: [], Yesterday: [], Earlier: [] };
        const today = new Date();
        const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);

        filteredNotifications.forEach(n => {
            const nDate = new Date(n.timestamp);
            if (nDate.toDateString() === today.toDateString()) groups.Today.push(n);
            else if (nDate.toDateString() === yesterday.toDateString()) groups.Yesterday.push(n);
            else groups.Earlier.push(n);
        });
        return groups;
    }, [filteredNotifications]);

    const handleClearAll = () => {
        if (window.confirm('Are you sure you want to clear all notifications? This action cannot be undone.')) {
            clearAllNotifications();
        }
    };

    const handleCardClick = (notification: Notification) => {
        setSelectedNotification(notification);
        if (!notification.isRead) markNotificationAsRead(notification.id);
    };

    const filters: (NotificationCategory | 'All' | 'Unread')[] = ['All', 'Unread', 'Insight', 'Reminder', 'AI Mentions', 'System'];
    const filterPillRef = useRef<HTMLDivElement>(null);
    const [pillStyle, setPillStyle] = useState({});

    useEffect(() => {
        const activeTab = filterPillRef.current?.querySelector(`[data-filter="${filter}"]`) as HTMLElement;
        if (activeTab) {
            setPillStyle({
                left: activeTab.offsetLeft,
                width: activeTab.offsetWidth,
            });
        }
    }, [filter]);

    return (
        <>
            <div className="h-full flex flex-col bg-[#0D1117] text-gray-200 animate-slide-in-bottom">
                <header className="sticky top-0 z-20 bg-[#0D1117]/90 backdrop-blur-xl border-b border-white/5">
                    <div className="p-4 pt-6 flex items-center justify-between">
                        <button onClick={onBack} className="p-2.5 -ml-2 text-gray-300 rounded-full hover:bg-white/10 transition-colors"><ChevronLeftIcon /></button>
                        <div className="text-center">
                            <h1 className="text-lg font-bold font-montserrat text-gray-100 tracking-wide">Notifications</h1>
                        </div>
                        <button onClick={handleClearAll} className="p-2 text-xs font-bold text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-all">Clear All</button>
                    </div>
                    
                    <div className="px-4 pb-4 overflow-x-auto no-scrollbar">
                        <div ref={filterPillRef} className="relative flex items-center bg-white/5 p-1 rounded-full border border-white/5 w-max">
                            <div className="absolute top-1 bottom-1 bg-sky-600 rounded-full transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] shadow-lg shadow-sky-900/50" style={pillStyle}></div>
                            {filters.map(f => (
                                <button key={f} data-filter={f} onClick={() => setFilter(f)} className={`relative z-10 px-4 py-1.5 text-xs font-bold rounded-full whitespace-nowrap transition-colors ${filter === f ? 'text-white' : 'text-gray-400 hover:text-gray-200'}`}>
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-8 pb-20">
                    {filteredNotifications.length === 0 ? <EmptyState /> : (
                        Object.entries(groupedNotifications).map(([groupTitle, groupItems]: [string, Notification[]]) => groupItems.length > 0 && (
                            <div key={groupTitle} className="animate-fade-in">
                                <h2 className="text-xs font-bold text-gray-500 mb-3 px-2 uppercase tracking-widest sticky top-0 z-10 mix-blend-plus-lighter">{groupTitle}</h2>
                                <div className="space-y-3">
                                    {groupItems.map((n, index) => <NotificationCard key={n.id} notification={n} onClick={() => handleCardClick(n)} onDelete={() => deleteNotification(n.id)} onToggleRead={() => toggleNotificationReadStatus(n.id)} style={{ animationDelay: `${index * 50}ms` }} />)}
                                </div>
                            </div>
                        ))
                    )}
                </main>
            </div>
            {selectedNotification && <NotificationDetailModal notification={selectedNotification} onClose={() => setSelectedNotification(null)} onNavigate={onNavigate} />}
        </>
    );
};

const NotificationCard: FC<{ notification: Notification; onClick: () => void; onDelete: () => void; onToggleRead: () => void; style?: React.CSSProperties }> = ({ notification, onClick, onDelete, onToggleRead, style }) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const startX = useRef(0);
    const currentX = useRef(0);
    const isSwiping = useRef(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const onTouchStart = (e: React.TouchEvent) => {
        isSwiping.current = true;
        startX.current = e.touches[0].clientX;
        if (cardRef.current) cardRef.current.style.transition = 'none';
    };

    const onTouchMove = (e: React.TouchEvent) => {
        if (!isSwiping.current) return;
        currentX.current = e.touches[0].clientX;
        const diff = Math.max(-100, Math.min(100, currentX.current - startX.current));
        if (Math.abs(currentX.current - startX.current) > 10) {
             if (cardRef.current) cardRef.current.style.transform = `translateX(${diff}px)`;
        }
    };

    const onTouchEnd = () => {
        if (!isSwiping.current) return;
        isSwiping.current = false;
        const diff = currentX.current - startX.current;

        if (cardRef.current) {
            cardRef.current.style.transition = 'all 0.3s cubic-bezier(0.25, 1, 0.5, 1)';
            if (diff < -80) { // Swipe left
                if (window.confirm('Delete this notification?')) {
                    setIsDeleting(true);
                    cardRef.current.style.transform = 'translateX(-120%)';
                    setTimeout(onDelete, 300);
                } else {
                    cardRef.current.style.transform = 'translateX(0)';
                }
            } else if (diff > 80) { // Swipe right
                onToggleRead();
                cardRef.current.style.transform = 'translateX(0)';
            } else {
                cardRef.current.style.transform = 'translateX(0)';
            }
        }
    };
    
    const categoryColors: Record<string, string> = {
        'Welcome': 'text-purple-300 bg-purple-500/20 border-purple-500/30',
        'Insight': 'text-sky-300 bg-sky-500/20 border-sky-500/30',
        'Reminder': 'text-amber-300 bg-amber-500/20 border-amber-500/30',
        'AI Mentions': 'text-emerald-300 bg-emerald-500/20 border-emerald-500/30',
        'System': 'text-gray-300 bg-gray-500/20 border-gray-500/30',
        'Achievement': 'text-yellow-300 bg-yellow-500/20 border-yellow-500/30'
    };

    const badgeStyle = categoryColors[notification.category] || categoryColors['System'];

    return (
        <div className={`relative overflow-hidden animate-fade-in rounded-2xl group ${isDeleting ? 'animate-slide-out-left-fade' : ''}`} style={style}>
            {/* Swipe Actions Background */}
            <div className="absolute inset-0 flex justify-between items-center px-6 rounded-2xl bg-black/40 border border-white/5">
                <div className="text-green-400 font-bold text-xs tracking-wider uppercase opacity-0 transition-opacity" style={{ opacity: Math.max(0, (currentX.current - startX.current) / 80 - 0.2) }}>
                    {notification.isRead ? 'Mark Unread' : 'Mark Read'}
                </div>
                <div className="text-red-400 font-bold text-xs tracking-wider uppercase opacity-0 transition-opacity" style={{ opacity: Math.max(0, (startX.current - currentX.current) / 80 - 0.2) }}>
                    Delete
                </div>
            </div>

            <div
                ref={cardRef}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onClick={onClick}
                className={`
                    relative p-4 flex items-start space-x-4 cursor-pointer rounded-2xl shadow-lg transition-all active:scale-[0.98]
                    bg-[#1C1C1E]/80 backdrop-blur-2xl border
                    ${!notification.isRead ? 'border-sky-500/40 shadow-sky-500/10 bg-[#1C1C1E]/95' : 'border-white/5 hover:border-white/10'}
                `}
            >
                {!notification.isRead && <div className="absolute top-4 right-4 w-2 h-2 bg-sky-400 rounded-full shadow-[0_0_8px_rgba(56,189,248,0.8)] animate-pulse"></div>}
                
                <div className={`text-2xl p-3 rounded-xl border backdrop-blur-md ${badgeStyle} flex-shrink-0 shadow-inner`}>{notification.icon}</div>
                
                <div className="flex-1 min-w-0 py-0.5">
                    <div className="flex justify-between items-start pr-4">
                        <p className={`font-bold text-sm ${!notification.isRead ? 'text-white' : 'text-gray-300'}`}>{notification.title}</p>
                    </div>
                    <p className={`text-xs mt-1.5 leading-relaxed ${!notification.isRead ? 'text-gray-300' : 'text-gray-500'} line-clamp-2`}>{notification.message}</p>
                    <div className="flex items-center justify-between mt-3">
                        <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wider bg-white/5 px-2 py-0.5 rounded-md">{notification.category}</span>
                        <span className="text-[10px] text-gray-600 font-mono">{timeSince(notification.timestamp)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const NotificationDetailModal: FC<{ notification: Notification; onClose: () => void; onNavigate: (view: string, params?: any) => void; }> = ({ notification, onClose, onNavigate }) => {
    const handleAction = () => {
        if (notification.action) {
            onNavigate(notification.action.view, notification.action.params);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-end justify-center z-[70]" onClick={onClose}>
            <div className="w-full bg-gradient-to-t from-[#10141b] to-[#1e1e1e] border-t border-white/10 rounded-t-[32px] p-6 pb-8 space-y-6 animate-slide-up shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex justify-center"><div className="w-12 h-1.5 bg-gray-700 rounded-full"></div></div>
                
                <div className="text-center space-y-4">
                    <div className="inline-block text-6xl bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-3xl border border-white/5 shadow-xl animate-float">{notification.icon}</div>
                    <div>
                        <h2 className="text-2xl font-bold text-white leading-tight">{notification.title}</h2>
                        <p className="text-xs font-medium text-gray-500 mt-2 uppercase tracking-widest">{new Date(notification.timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    </div>
                </div>
                
                <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                    <p className="text-gray-300 text-sm leading-relaxed text-center">{notification.message}</p>
                </div>

                {notification.action && (
                    <button onClick={handleAction} className="w-full py-4 bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-sky-500/20 hover:scale-[1.02] active:scale-95 transition-all">
                        {notification.action.label}
                    </button>
                )}
            </div>
        </div>
    );
};

export default NotificationScreen;
