import React from 'react';
import { CheckCircle2, Circle, Clock, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TaskCard = ({ task, onComplete, onDelete }) => {
    const navigate = useNavigate();

    return (
        <div
            className="card"
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '1rem',
                cursor: 'pointer',
                opacity: task.is_completed ? 0.6 : 1,
                transform: task.is_completed ? 'scale(0.98)' : 'scale(1)',
                background: task.is_completed ? 'rgba(30, 41, 59, 0.4)' : 'var(--surface)',
            }}
            onClick={() => navigate(`/task/${task.id}`)}
        >
            <div style={{ flex: 1 }}>
                <h3 style={{
                    textDecoration: task.is_completed ? 'line-through' : 'none',
                    marginBottom: '0.25rem',
                    fontSize: '1.1rem',
                    color: task.is_completed ? 'var(--text-secondary)' : 'var(--text-primary)',
                    transition: 'color 0.3s'
                }}>
                    {task.title}
                    {task._offline_pending && (
                        <span style={{
                            fontSize: '0.7rem',
                            marginLeft: '0.5rem',
                            padding: '0.1rem 0.4rem',
                            borderRadius: '1rem',
                            background: 'var(--accent)',
                            color: 'white'
                        }}>
                            Syncing...
                        </span>
                    )}
                </h3>
                {task.due_date && (
                    <div style={{
                        display: 'flex',
                        gap: '0.35rem',
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)'
                    }}>
                        <Clock size={14} />
                        <span>
                            {task.type === 'daily'
                                ? new Date(task.due_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                : new Date(task.due_date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
                            }
                        </span>
                    </div>
                )}
            </div>

            {!task.is_completed ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onComplete(task);
                        }}
                        style={{
                            background: 'rgba(16, 185, 129, 0.1)',
                            border: '1px solid rgba(16, 185, 129, 0.2)',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            color: '#10b981',
                            padding: '0.4rem',
                            transition: 'all 0.2s',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#10b981';
                            e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(16, 185, 129, 0.1)';
                            e.currentTarget.style.color = '#10b981';
                        }}
                        title="Simpan"
                    >
                        <CheckCircle2 size={20} />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onDelete) onDelete(task.id);
                        }}
                        style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            color: '#ef4444',
                            padding: '0.4rem',
                            transition: 'all 0.2s',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#ef4444';
                            e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                            e.currentTarget.style.color = '#ef4444';
                        }}
                        title="Buang"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
            ) : (
                <button
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'default',
                        color: 'var(--text-secondary)',
                        padding: '0.5rem',
                    }}
                >
                    <CheckCircle2 size={24} />
                </button>
            )}

            <div style={{
                width: '4px',
                height: '40px',
                borderRadius: '2px',
                background: task.type === 'deadline' ? 'var(--secondary)' : 'var(--primary)',
                opacity: 0.5
            }} />
        </div>
    );
};

export default TaskCard;
