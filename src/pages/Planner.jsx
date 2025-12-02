import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import TaskCard from '../components/TaskCard';
import { Plus } from 'lucide-react';

const Planner = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [newEvent, setNewEvent] = useState({
        title: '',
        due_date: new Date().toISOString().split('T')[0],
        type: 'deadline'
    });

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        // 1. If offline, load from cache immediately
        if (!navigator.onLine) {
            const cached = localStorage.getItem('planner_tasks_cache');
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
                .in('type', ['deadline', 'project'])
                .order('due_date', { ascending: true });

            if (error) throw error;

            if (data) {
                // Merge with pending tasks to ensure they don't disappear
                const pending = JSON.parse(localStorage.getItem('pending_tasks') || '[]');
                const pendingPlanner = pending.filter(t => ['deadline', 'project'].includes(t.type));

                // Combine DB data with pending tasks (pending first)
                const combined = [...pendingPlanner, ...data];

                setTasks(combined);
                localStorage.setItem('planner_tasks_cache', JSON.stringify(combined));
            }
        } catch (error) {
            console.error('Error fetching planner tasks:', error);
            const cached = localStorage.getItem('planner_tasks_cache');
            if (cached) {
                setTasks(JSON.parse(cached));
            }
        } finally {
            setLoading(false);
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
                    due_date: task.due_date,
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
            setTasks(tasks.filter(t => t.id !== task.id));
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
                due_date: task.due_date,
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
            localStorage.setItem('planner_tasks_cache', JSON.stringify(updatedTasks));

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

    const handleAddEvent = async (e) => {
        e.preventDefault();
        if (!newEvent.title || !newEvent.due_date) return;

        const user = (await supabase.auth.getUser()).data.user;

        const taskData = {
            title: newEvent.title,
            due_date: newEvent.due_date,
            type: newEvent.type,
            is_completed: false,
            user_id: user ? user.id : null
        };

        // Explicit offline check
        if (!navigator.onLine) {
            createOfflineEvent(taskData);
            return;
        }

        try {
            const { data, error } = await supabase
                .from('tasks')
                .insert([taskData])
                .select();

            if (error) throw error;
            if (data) {
                const updatedTasks = [...tasks, data[0]];
                setTasks(updatedTasks);
                localStorage.setItem('planner_tasks_cache', JSON.stringify(updatedTasks));
            }
        } catch (error) {
            console.log('Using local fallback for new event');
            createOfflineEvent(taskData);
        } finally {
            setIsFormOpen(false);
            setNewEvent({
                title: '',
                due_date: new Date().toISOString().split('T')[0],
                type: 'deadline'
            });
        }
    };

    const createOfflineEvent = (taskData) => {
        // Create offline task
        const offlineTask = {
            ...taskData,
            id: Date.now(),
            _offline_pending: true
        };

        // 1. Update local state
        const updatedTasks = [...tasks, offlineTask];
        setTasks(updatedTasks);

        // 2. Save to pending queue
        const pending = JSON.parse(localStorage.getItem('pending_tasks') || '[]');
        pending.push(offlineTask);
        localStorage.setItem('pending_tasks', JSON.stringify(pending));

        // 3. Update view cache
        localStorage.setItem('planner_tasks_cache', JSON.stringify(updatedTasks));

        setIsFormOpen(false);
        setNewEvent({
            title: '',
            due_date: new Date().toISOString().split('T')[0],
            type: 'deadline'
        });

        if (!navigator.onLine) {
            alert('Event saved offline. It will sync when you are back online.');
        }
    };

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>
                    Planner 📅
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Upcoming deadlines and long-term goals.
                </p>
            </header>

            <div className="card" style={{ marginBottom: '2rem', textAlign: 'center', borderStyle: 'dashed' }}>
                {!isFormOpen ? (
                    <>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Add a new deadline</p>
                        <button className="btn btn-primary" onClick={() => setIsFormOpen(true)}>
                            <Plus size={20} style={{ marginRight: '0.5rem' }} /> Add Event
                        </button>
                    </>
                ) : (
                    <form onSubmit={handleAddEvent} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Title</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="e.g., Submit Report"
                                value={newEvent.title}
                                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                                required
                            />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Due Date</label>
                                <input
                                    type="date"
                                    className="input"
                                    value={newEvent.due_date}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={(e) => setNewEvent({ ...newEvent, due_date: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Type</label>
                                <select
                                    className="input"
                                    value={newEvent.type}
                                    onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                                >
                                    <option value="deadline">Deadline</option>
                                    <option value="project">Project</option>
                                </select>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Plan</button>
                            <button type="button" className="btn" onClick={() => setIsFormOpen(false)} style={{ background: 'var(--bg-secondary)', flex: 1 }}>Cancel</button>
                        </div>
                    </form>
                )}
            </div>

            <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Upcoming</h2>
                {tasks.map(task => (
                    <TaskCard key={task.id} task={task} onComplete={completeTask} onDelete={deleteTask} />
                ))}
            </div>
        </div>
    );
};

export default Planner;
