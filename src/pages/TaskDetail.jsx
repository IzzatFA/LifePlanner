import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Calendar, Trash2, CheckCircle2 } from 'lucide-react';

const TaskDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTask = async () => {
            // Mock fetch if no ID or error
            if (!id) return;

            try {
                const { data, error } = await supabase
                    .from('tasks')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) throw error;
                setTask(data);
            } catch (error) {
                console.error('Error fetching task details:', error);
                // Mock data
                // No mock data
                setTask(null);
            } finally {
                setLoading(false);
            }
        };

        fetchTask();
    }, [id]);

    const handleSave = async () => {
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
                .eq('id', id);

            if (deleteError) throw deleteError;

            navigate(-1);
        } catch (error) {
            console.error('Error saving task:', error);
            alert('Error saving to history');
        }
    };

    const deleteTask = async () => {
        if (confirm('Are you sure you want to delete this task?')) {
            try {
                await supabase.from('tasks').delete().eq('id', id);
                navigate(-1);
            } catch (error) {
                console.error('Error deleting task:', error);
                navigate(-1);
            }
        }
    };

    if (loading) return <div className="container">Loading...</div>;
    if (!task) return <div className="container">Task not found</div>;

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '6rem' }}>
            <button
                onClick={() => navigate(-1)}
                className="btn"
                style={{ paddingLeft: 0, marginBottom: '1rem', color: 'var(--text-secondary)' }}
            >
                <ArrowLeft size={20} style={{ marginRight: '0.5rem' }} /> Back
            </button>

            <div className="card">
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                    {task.title}
                </h1>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    <Calendar size={16} />
                    <span>
                        {task.due_date
                            ? (task.type === 'daily'
                                ? new Date(task.due_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                : new Date(task.due_date).toLocaleDateString())
                            : 'No due date'
                        }
                    </span>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Description</h3>
                    <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '1rem' }}>
                        {task.description || 'No description provided.'}
                    </p>
                    {task.created_at && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                            Created on: {new Date(task.created_at).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    )}
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={handleSave}
                        className="btn"
                        style={{
                            flex: 1,
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            color: 'white',
                            boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)',
                            border: 'none'
                        }}
                    >
                        <CheckCircle2 size={20} style={{ marginRight: '0.5rem' }} /> Simpan
                    </button>
                    <button
                        onClick={deleteTask}
                        className="btn"
                        style={{
                            flex: 1,
                            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                            color: 'white',
                            boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)',
                            border: 'none'
                        }}
                    >
                        <Trash2 size={20} style={{ marginRight: '0.5rem' }} /> Buang
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TaskDetail;
