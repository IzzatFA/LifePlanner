import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import TaskCard from '../components/TaskCard';
import { Plus } from 'lucide-react';

const Home = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newTask, setNewTask] = useState('');
    const [newTime, setNewTime] = useState('');

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        // 1. If offline, load from cache immediately
        if (!navigator.onLine) {
            const cached = localStorage.getItem('daily_tasks_cache');
            if (cached) {
                setTasks(JSON.parse(cached));
            }
            setLoading(false);
            return;
        }

        // 2. If online, fetch from DB
        try {
            const { data, error } = await supabase
                .from('tasks')
                .select('*')
                .eq('type', 'daily')
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (data) {
                // Merge with pending tasks to ensure they don't disappear
                const pending = JSON.parse(localStorage.getItem('pending_tasks') || '[]');
                const pendingDaily = pending.filter(t => t.type === 'daily');

                // Combine DB data with pending tasks (pending first)
                const combined = [...pendingDaily, ...data];

                setTasks(combined);
                // Update cache with the combined view
                localStorage.setItem('daily_tasks_cache', JSON.stringify(combined));
            }
        } catch (error) {
            console.error('Error fetching tasks:', error.message);
            // Fallback to cache on error
            const cached = localStorage.getItem('daily_tasks_cache');
            if (cached) {
                setTasks(JSON.parse(cached));
            }
        } finally {
            setLoading(false);
        }
    };

    const addTask = async (e) => {
        e.preventDefault();
        if (!newTask.trim()) return;

        // Validate time
        if (!newTime) {
            alert('Please select a time for your daily task.');
            return;
        }

        const today = new Date().toISOString().split('T')[0];
        const dueDateObj = new Date(`${today}T${newTime}:00`);
        const now = new Date();

        if (dueDateObj < now) {
            alert('You cannot set a task for a time in the past.');
            return;
        }

        // Explicit offline check
        if (!navigator.onLine) {
            createOfflineTask(dueDateObj);
            return;
        }

        try {
            const user = (await supabase.auth.getUser()).data.user;

            const { data, error } = await supabase
                .from('tasks')
                .insert([{
                    title: newTask,
                    type: 'daily',
                    due_date: dueDateObj.toISOString(),
                    user_id: user ? user.id : null
                }])
                .select();

            if (error) throw error;
            if (data) {
                const updatedTasks = [data[0], ...tasks];
                localStorage.setItem('daily_tasks_cache', JSON.stringify(updatedTasks));
            }
            setNewTask('');
            setNewTime('');
        } catch (error) {
            console.error('Error adding task:', error);
            createOfflineTask(dueDateObj);
        }
    };

    const createOfflineTask = async (dueDateObj) => {
        // Create offline task
        const offlineTask = {
            id: Date.now(), // Temporary ID
            title: newTask,
            is_completed: false,
            type: 'daily',
            due_date: dueDateObj.toISOString(),
            user_id: (await supabase.auth.getUser()).data.user?.id,
            _offline_pending: true // Flag for UI
        };

        // 1. Update local state
        const updatedTasks = [offlineTask, ...tasks];
        setTasks(updatedTasks);

        // 2. Save to pending queue for sync
        const pending = JSON.parse(localStorage.getItem('pending_tasks') || '[]');
        pending.push(offlineTask);
        localStorage.setItem('pending_tasks', JSON.stringify(pending));

        // 3. Update view cache so it persists on reload
        localStorage.setItem('daily_tasks_cache', JSON.stringify(updatedTasks));

        setNewTask('');
        setNewTime('');

        // Notify user
        if (!navigator.onLine) {
            alert('Task saved offline. It will sync when you are back online.');
        }
    };

    const completeTask = async (task) => {
        try {
            // 1. Add to history
            const { error: insertError } = await supabase
                .from('history')
                .insert([{
                    title: task.title,
                    type: task.type,
                    description: task.description,
                    original_task_id: task.id,
                    user_id: task.user_id
                }]);

            if (insertError) throw insertError;

            // 2. Delete from tasks
            const { error: deleteError } = await supabase
                .from('tasks')
                .delete()
                .eq('id', task.id);

            if (deleteError) throw deleteError;

            // 3. Update local state
            const updatedTasks = tasks.filter(t => t.id !== task.id);
            setTasks(updatedTasks);
            localStorage.setItem('daily_tasks_cache', JSON.stringify(updatedTasks));
        } catch (error) {
            console.error('Error completing task:', error);

            // Offline fallback for history
            const historyItem = {
                id: Date.now(), // Temp ID
                title: task.title,
                type: task.type,
                description: task.description,
                original_task_id: task.id,
                user_id: task.user_id,
                completed_at: new Date().toISOString(),
                _offline_pending: true
            };

            // 1. Save to pending history
            const pendingHistory = JSON.parse(localStorage.getItem('pending_history') || '[]');
            pendingHistory.push(historyItem);
            localStorage.setItem('pending_history', JSON.stringify(pendingHistory));

            // 2. Update local tasks state (remove completed task)
            const updatedTasks = tasks.filter(t => t.id !== task.id);
            setTasks(updatedTasks);
            localStorage.setItem('daily_tasks_cache', JSON.stringify(updatedTasks));

            if (!navigator.onLine) {
                alert('Task marked as completed offline. History will sync when online.');
            }
        }
    };

    const deleteTask = async (id) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        try {
            const { error } = await supabase
                .from('tasks')
                .delete()
                .eq('id', id);

            if (error) throw error;
            setTasks(tasks.filter(t => t.id !== id));
        } catch (error) {
            console.error('Error deleting task:', error);
            setTasks(tasks.filter(t => t.id !== id));
        }
    };

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>
                    Good Morning! ☀️
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                    {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
                <p style={{ color: 'var(--text-secondary)' }}>
                    You have {tasks.filter(t => !t.is_completed).length} tasks for today.
                </p>
            </header>

            <form onSubmit={addTask} style={{ marginBottom: '2rem', display: 'flex', gap: '0.5rem' }}>
                <div style={{ flex: 1, display: 'flex', gap: '0.5rem' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder="Add a new task..."
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        style={{ flex: 2 }}
                    />
                    <input
                        type="time"
                        className="input"
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        style={{
                            flex: 1,
                            minWidth: '130px',
                            cursor: 'pointer',
                            colorScheme: 'dark'
                        }}
                        required
                    />
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem' }}>
                    <Plus size={24} />
                </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
                {loading ? (
                    <p>Loading tasks...</p>
                ) : (
                    tasks.map(task => (
                        <TaskCard key={task.id} task={task} onComplete={completeTask} onDelete={deleteTask} />
                    ))
                )}
            </div>
        </div>
    );
};

export default Home;
