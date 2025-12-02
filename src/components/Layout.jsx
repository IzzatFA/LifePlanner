import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

const Layout = () => {
    const [isOnline, setIsOnline] = React.useState(navigator.onLine);

    React.useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            syncPendingTasks();
        };
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Initial check
        if (navigator.onLine) {
            syncPendingTasks();
        }

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const syncPendingTasks = async () => {
        const pending = JSON.parse(localStorage.getItem('pending_tasks') || '[]');
        if (pending.length === 0) return;

        console.log('Syncing pending tasks...', pending);

        // Dynamic import to avoid circular dependency issues if any, 
        // or just use the global supabase client if available.
        // Assuming we can import it here.
        const { supabase } = await import('../lib/supabase');

        const remaining = [];

        for (const task of pending) {
            try {
                // Remove temporary fields
                const { id, _offline_pending, ...taskData } = task;

                const { error } = await supabase
                    .from('tasks')
                    .insert([taskData]);

                if (error) throw error;
            } catch (error) {
                console.error('Error syncing task:', task, error);
                remaining.push(task); // Keep in queue if failed
            }
        }

        localStorage.setItem('pending_tasks', JSON.stringify(remaining));

        // Sync pending history
        const pendingHistory = JSON.parse(localStorage.getItem('pending_history') || '[]');
        if (pendingHistory.length > 0) {
            console.log('Syncing pending history...', pendingHistory);
            const remainingHistory = [];

            for (const item of pendingHistory) {
                try {
                    const { id, _offline_pending, ...historyData } = item;
                    const { error } = await supabase
                        .from('history')
                        .insert([historyData]);

                    if (error) throw error;
                } catch (error) {
                    console.error('Error syncing history:', item, error);
                    remainingHistory.push(item);
                }
            }

            localStorage.setItem('pending_history', JSON.stringify(remainingHistory));
        }

        if (remaining.length < pending.length || pendingHistory.length > 0) {
            console.log('Sync complete. Reloading to refresh data...');
            window.location.reload();
        }
    };

    return (
        <>
            {!isOnline && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    background: '#ef4444',
                    color: 'white',
                    textAlign: 'center',
                    padding: '0.5rem',
                    zIndex: 1000,
                    fontSize: '0.875rem',
                    fontWeight: '500'
                }}>
                    You are currently offline. Some features may be limited.
                </div>
            )}
            <main className="container animate-fade-in" style={{ paddingTop: !isOnline ? '2.5rem' : '1.5rem' }}>
                <Outlet />
            </main>
            <BottomNav />
        </>
    );
};

export default Layout;
