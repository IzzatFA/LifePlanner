import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import TaskCard from '../components/TaskCard';

const History = () => {
    const [completedTasks, setCompletedTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        // 1. If offline, load from cache immediately
        if (!navigator.onLine) {
            const cached = localStorage.getItem('history_cache');
            let localData = cached ? JSON.parse(cached) : [];

            // Merge with pending history (tasks completed offline)
            const pendingHistory = JSON.parse(localStorage.getItem('pending_history') || '[]');
            // Combine, prioritizing pending (newest)
            const combined = [...pendingHistory, ...localData];

            setCompletedTasks(combined);
            setLoading(false);
            return;
        }

        // 2. If online, fetch from DB
        try {
            const { data, error } = await supabase
                .from('history')
                .select('*')
                .order('completed_at', { ascending: false });

            if (error) throw error;

            if (data) {
                // Merge with pending history to ensure they don't disappear before sync
                const pendingHistory = JSON.parse(localStorage.getItem('pending_history') || '[]');

                // Combine DB data with pending tasks
                const combined = [...pendingHistory, ...data];

                setCompletedTasks(combined);
                localStorage.setItem('history_cache', JSON.stringify(combined));
            }
        } catch (error) {
            console.error('Error fetching history:', error);
            const cached = localStorage.getItem('history_cache');
            if (cached) {
                setCompletedTasks(JSON.parse(cached));
            }
        } finally {
            setLoading(false);
        }
    };

    // Group tasks by type
    const groupedTasks = completedTasks.reduce((acc, task) => {
        const type = task.type || 'other';
        if (!acc[type]) acc[type] = [];
        acc[type].push(task);
        return acc;
    }, {});

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>
                    History 📂
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Your completed tasks and achievements.
                </p>
            </header>

            {loading ? (
                <p>Loading history...</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {Object.keys(groupedTasks).length === 0 && <p>No completed tasks yet.</p>}

                    {Object.entries(groupedTasks).map(([type, tasks]) => (
                        <div key={type}>
                            <h2 style={{ textTransform: 'capitalize', marginBottom: '1rem', fontSize: '1.2rem', color: 'var(--primary)' }}>
                                {type}
                            </h2>
                            <div>
                                {tasks.map(task => (
                                    <TaskCard key={task.id} task={task} onToggle={() => { }} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default History;
