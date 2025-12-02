import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        const savedTheme = localStorage.getItem('lifeplanner-theme');
        return savedTheme ? JSON.parse(savedTheme) : {
            wallpaper: 'default',
            customWallpaper: null,
            headerColor: '#ffffff',
            footerStyle: 'glass'
        };
    });

    useEffect(() => {
        localStorage.setItem('lifeplanner-theme', JSON.stringify(theme));
        applyTheme(theme);
    }, [theme]);

    const applyTheme = (currentTheme) => {
        const root = document.documentElement;

        // Apply Wallpaper
        if (currentTheme.wallpaper === 'custom' && currentTheme.customWallpaper) {
            root.style.setProperty('--bg-image', `url("${currentTheme.customWallpaper}")`);
            // Ensure background properties are set for image
            document.body.style.backgroundSize = 'cover';
            document.body.style.backgroundPosition = 'center';
            document.body.style.backgroundRepeat = 'no-repeat';
        } else {
            // Reset for gradients
            document.body.style.backgroundSize = '';
            document.body.style.backgroundPosition = '';
            document.body.style.backgroundRepeat = '';

            switch (currentTheme.wallpaper) {
                case 'midnight':
                    root.style.setProperty('--bg-image', 'linear-gradient(to bottom, #0f172a, #1e293b)');
                    break;
                case 'sunset':
                    root.style.setProperty('--bg-image', 'linear-gradient(to bottom, #4c1d95, #be185d)');
                    break;
                case 'forest':
                    root.style.setProperty('--bg-image', 'linear-gradient(to bottom, #064e3b, #065f46)');
                    break;
                case 'ocean':
                    root.style.setProperty('--bg-image', 'linear-gradient(to bottom, #0c4a6e, #0284c7)');
                    break;
                default: // default gradient
                    root.style.setProperty('--bg-image', `
                        radial-gradient(at 0% 0%, rgba(139, 92, 246, 0.15) 0px, transparent 50%),
                        radial-gradient(at 100% 0%, rgba(236, 72, 153, 0.15) 0px, transparent 50%),
                        radial-gradient(at 100% 100%, rgba(6, 182, 212, 0.15) 0px, transparent 50%),
                        radial-gradient(at 0% 100%, rgba(139, 92, 246, 0.15) 0px, transparent 50%)
                    `);
                    break;
            }
        }

        // Apply Header Color
        root.style.setProperty('--header-color', currentTheme.headerColor);

        // Apply Footer Style
        if (currentTheme.footerStyle === 'solid') {
            root.style.setProperty('--nav-bg', '#1e293b');
            root.style.setProperty('--nav-border', 'none');
            root.style.setProperty('--nav-backdrop', 'none');
        } else {
            // Glass (Default)
            root.style.setProperty('--nav-bg', 'rgba(15, 23, 42, 0.6)');
            root.style.setProperty('--nav-border', '1px solid rgba(255, 255, 255, 0.08)');
            root.style.setProperty('--nav-backdrop', 'blur(16px)');
        }
    };

    const updateWallpaper = (wallpaper) => setTheme(prev => ({ ...prev, wallpaper }));
    const setCustomWallpaper = (dataUrl) => setTheme(prev => ({ ...prev, customWallpaper: dataUrl, wallpaper: 'custom' }));
    const updateHeaderColor = (color) => setTheme(prev => ({ ...prev, headerColor: color }));
    const updateFooterStyle = (style) => setTheme(prev => ({ ...prev, footerStyle: style }));

    return (
        <ThemeContext.Provider value={{ theme, updateWallpaper, setCustomWallpaper, updateHeaderColor, updateFooterStyle }}>
            {children}
        </ThemeContext.Provider>
    );
};
