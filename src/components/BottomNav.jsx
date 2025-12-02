import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Calendar, History, Info, User } from 'lucide-react';

const BottomNav = () => {
    const navItems = [
        { icon: Home, label: 'Daily', path: '/' },
        { icon: Calendar, label: 'Planner', path: '/planner' },
        { icon: History, label: 'History', path: '/history' },
        { icon: Info, label: 'About', path: '/profile' },
        { icon: User, label: 'Account', path: '/account' },
    ];

    return (
        <nav className="glass" style={{
            position: 'fixed',
            bottom: '1.5rem',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'calc(100% - 3rem)',
            maxWidth: '500px',
            padding: '0.75rem 1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 50,
            borderRadius: '2rem',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.2)',
        }}>
            {navItems.map(({ icon: Icon, label, path }) => (
                <NavLink
                    key={path}
                    to={path}
                    className={({ isActive }) => `
            flex flex-col items-center gap-1 transition-all duration-300
          `}
                    style={({ isActive }) => ({
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textDecoration: 'none',
                        color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        transform: isActive ? 'translateY(-2px)' : 'none',
                        position: 'relative',
                        width: '4rem',
                        height: '3.5rem'
                    })}
                >
                    {({ isActive }) => (
                        <>
                            <div style={{
                                position: 'relative',
                                zIndex: 1,
                                padding: '0.5rem',
                                borderRadius: '50%',
                                background: isActive ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                                transition: 'all 0.3s'
                            }}>
                                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                            </div>
                            {isActive && (
                                <span style={{
                                    fontSize: '0.7rem',
                                    fontWeight: '600',
                                    position: 'absolute',
                                    bottom: '0',
                                    opacity: 1,
                                    transform: 'scale(1)',
                                    transition: 'all 0.3s'
                                }}>
                                    {label}
                                </span>
                            )}
                        </>
                    )}
                </NavLink>
            ))}
        </nav>
    );
};

export default BottomNav;
