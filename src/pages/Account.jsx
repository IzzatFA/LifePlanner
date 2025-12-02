import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Shield } from 'lucide-react';

const Account = () => {
    const { user, signOut } = useAuth();

    // Extract username from fake email
    const username = user?.email?.split('@')[0] || 'User';

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
                <div style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    background: 'var(--gradient-primary)',
                    margin: '0 auto 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                }}>
                    <User size={48} />
                </div>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>
                    {username}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Account Settings
                </p>
            </header>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Shield size={20} className="text-primary" />
                    Security
                </h3>

                <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', marginBottom: '1rem' }}>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Email / Username</p>
                    <p style={{ fontWeight: '600' }}>{user?.email}</p>
                </div>

                <button
                    onClick={signOut}
                    className="btn"
                    style={{
                        width: '100%',
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: '#ef4444',
                        border: '1px solid rgba(239, 68, 68, 0.2)'
                    }}
                >
                    <LogOut size={20} />
                    Sign Out
                </button>
            </div>
        </div>
    );
};

export default Account;
