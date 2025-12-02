import React from 'react';
import { Info, Heart, Github, Palette } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Profile = () => {
    const { theme, updateWallpaper, setCustomWallpaper, updateHeaderColor, updateFooterStyle } = useTheme();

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
                    <Info size={48} />
                </div>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>
                    About & Settings
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    LifePlanner v1.0.0
                </p>
            </header>

            {/* Customization Section */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Palette size={20} className="text-primary" />
                    Customize Layout
                </h3>

                {/* Wallpaper */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Wallpaper</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', gap: '0.5rem', marginBottom: '1rem' }}>
                        {['default', 'midnight', 'sunset', 'forest', 'ocean', 'custom'].map(bg => (
                            <button
                                key={bg}
                                onClick={() => updateWallpaper(bg)}
                                style={{
                                    padding: '0.5rem',
                                    borderRadius: '8px',
                                    border: theme.wallpaper === bg ? '2px solid var(--primary)' : '1px solid var(--border)',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'white',
                                    textTransform: 'capitalize',
                                    fontSize: '0.8rem',
                                    cursor: 'pointer',
                                    opacity: (bg === 'custom' && !theme.customWallpaper) ? 0.5 : 1
                                }}
                            >
                                {bg}
                            </button>
                        ))}
                    </div>

                    {/* Upload Custom Wallpaper */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            {theme.customWallpaper ? 'Update custom wallpaper (Max 2MB):' : 'Upload custom wallpaper to enable "Custom" option (Max 2MB):'}
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                    if (file.size > 2 * 1024 * 1024) {
                                        alert('File too large! Please choose an image under 2MB.');
                                        return;
                                    }
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                        setCustomWallpaper(reader.result);
                                    };
                                    reader.readAsDataURL(file);
                                }
                            }}
                            style={{
                                fontSize: '0.9rem',
                                color: 'var(--text-secondary)',
                                fileSelectorButton: {
                                    marginRight: '1rem',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border)',
                                    background: 'var(--surface)',
                                    color: 'white',
                                    cursor: 'pointer'
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Header Color */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Header Text Color</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <input
                            type="color"
                            value={theme.headerColor}
                            onChange={(e) => updateHeaderColor(e.target.value)}
                            style={{
                                width: '50px',
                                height: '40px',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                background: 'none'
                            }}
                        />
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{theme.headerColor}</span>
                        <button
                            onClick={() => updateHeaderColor('#ffffff')}
                            style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '4px', color: 'white', cursor: 'pointer' }}
                        >
                            Reset
                        </button>
                    </div>
                </div>

                {/* Footer Style */}
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Footer Style</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            onClick={() => updateFooterStyle('glass')}
                            style={{
                                flex: 1,
                                padding: '0.75rem',
                                borderRadius: '8px',
                                border: theme.footerStyle === 'glass' ? '2px solid var(--primary)' : '1px solid var(--border)',
                                background: 'rgba(255,255,255,0.05)',
                                color: 'white',
                                cursor: 'pointer'
                            }}
                        >
                            Glass (Default)
                        </button>
                        <button
                            onClick={() => updateFooterStyle('solid')}
                            style={{
                                flex: 1,
                                padding: '0.75rem',
                                borderRadius: '8px',
                                border: theme.footerStyle === 'solid' ? '2px solid var(--primary)' : '1px solid var(--border)',
                                background: '#1e293b',
                                color: 'white',
                                cursor: 'pointer'
                            }}
                        >
                            Solid Dark
                        </button>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginBottom: '1rem' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Heart size={20} className="text-primary" />
                    Mission
                </h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                    LifePlanner is designed to help you organize your day, track your habits, and achieve your goals.
                    Built with simplicity and focus in mind.
                </p>
            </div>

            <div className="card">
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Github size={20} className="text-primary" />
                    Open Source
                </h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '1rem' }}>
                    This project is built using modern web technologies:
                </p>
                <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                    <li>React & Vite</li>
                    <li>Supabase Database</li>
                    <li>PWA Capable</li>
                </ul>
            </div>

            <footer style={{ marginTop: '3rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                <p>© 2025 LifePlanner. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default Profile;
