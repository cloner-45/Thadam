import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, LogOut, ChevronDown, Settings } from 'lucide-react';

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAuthenticated = !!token;

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getDashboardLink = () => {
        switch (user?.role) {
            case 'admin': return '/admin';
            case 'manager': return '/manager';
            case 'driver': return '/driver';
            case 'collector': return '/collector';
            default: return '/login';
        }
    };

    const publicLinks = [
        { path: '/', label: 'Home' },
        { path: '/platform', label: 'Platform' },
        { path: '/fairness', label: 'Fairness' },
        { path: '/contact', label: 'Contact' }
    ];

    const isHomePage = location.pathname === '/';
    const navBackground = scrolled ? 'rgba(255, 255, 255, 0.98)' : 'transparent';
    const textColor = 'var(--text-main)';

    return (
        <>
            <motion.nav
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.3 }}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 1000,
                    background: navBackground,
                    backdropFilter: scrolled || !isHomePage ? 'blur(12px)' : 'none',
                    borderBottom: scrolled || !isHomePage ? '1px solid var(--border-color)' : 'none',
                    transition: 'all 0.3s ease',
                    boxShadow: scrolled ? 'var(--shadow-sm)' : 'none'
                }}
            >
                <div style={{
                    maxWidth: '1280px',
                    margin: '0 auto',
                    padding: 'clamp(0.75rem, 2vw, 1rem) clamp(1rem, 4vw, 2rem)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    {/* Logo */}
                    <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <img
                            src="/Logo - Thadam.png"
                            alt="Thadam"
                            style={{ height: 'clamp(32px, 5vw, 40px)', borderRadius: '10px' }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <span style={{
                            fontSize: 'clamp(1.1rem, 3vw, 1.25rem)',
                            fontWeight: 700,
                            color: textColor,
                            display: 'none'
                        }}>
                            THADAM
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        {publicLinks.map(link => (
                            <Link
                                key={link.path}
                                to={link.path}
                                style={{
                                    textDecoration: 'none',
                                    color: location.pathname === link.path ? 'var(--primary)' : textColor,
                                    fontWeight: 500,
                                    fontSize: '0.95rem',
                                    transition: 'color 0.2s',
                                    position: 'relative'
                                }}
                                onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                                onMouseLeave={(e) => e.target.style.color = location.pathname === link.path ? 'var(--primary)' : textColor}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Auth Section */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {isAuthenticated ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                {/* Dashboard Link */}
                                <Link
                                    to={getDashboardLink()}
                                    className="desktop-only"
                                    style={{
                                        textDecoration: 'none',
                                        color: 'var(--primary)',
                                        fontWeight: 600,
                                        fontSize: '0.95rem'
                                    }}
                                >
                                    Dashboard
                                </Link>

                                <div style={{ position: 'relative' }}>
                                    {/* Avatar Trigger */}
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                                        style={{
                                            background: 'none',
                                            border: '2px solid var(--primary)',
                                            borderRadius: '50%',
                                            padding: '2px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: '40px',
                                            height: '40px',
                                            overflow: 'hidden'
                                        }}
                                    >
                                        {user?.avatar ? (
                                            <img
                                                src={user.avatar}
                                                alt="Profile"
                                                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <div style={{ width: '100%', height: '100%', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                                                <User size={24} color="#6b7280" />
                                            </div>
                                        )}
                                    </motion.button>

                                    <AnimatePresence>
                                        {userMenuOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                style={{
                                                    position: 'absolute',
                                                    top: '120%',
                                                    right: 0,
                                                    background: 'white',
                                                    borderRadius: '12px',
                                                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                                    minWidth: '220px',
                                                    overflow: 'hidden',
                                                    zIndex: 1001,
                                                    padding: '0.5rem 0'
                                                }}
                                            >
                                                {/* User Info Header */}
                                                <div style={{ padding: '0.75rem 1.25rem' }}>
                                                    <p style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1f2937', marginBottom: '0.25rem' }}>
                                                        {user?.name || 'User'}
                                                    </p>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6b7280', fontSize: '0.85rem' }}>
                                                        <Settings size={14} />
                                                        <span style={{ textTransform: 'capitalize' }}>{user?.role || 'User'}</span>
                                                    </div>
                                                </div>

                                                <div style={{ height: '1px', background: '#e5e7eb', margin: '0.25rem 0' }} />

                                                {/* Menu Items */}
                                                <Link
                                                    to="/profile"
                                                    onClick={() => setUserMenuOpen(false)}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.75rem',
                                                        padding: '0.75rem 1.25rem',
                                                        textDecoration: 'none',
                                                        color: '#374151',
                                                        fontSize: '0.9rem',
                                                        transition: 'background 0.2s'
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.background = '#f3f4f6'}
                                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    <User size={16} /> Profile
                                                </Link>

                                                <button
                                                    onClick={handleLogout}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.75rem',
                                                        padding: '0.75rem 1.25rem',
                                                        width: '100%',
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#ef4444',
                                                        fontSize: '0.9rem',
                                                        cursor: 'pointer',
                                                        textAlign: 'left',
                                                        transition: 'background 0.2s'
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.background = '#fef2f2'}
                                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    <LogOut size={16} /> Logout
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        ) : (
                            <div className="desktop-only" style={{ display: 'flex', gap: '0.75rem' }}>
                                <Link to="/login">
                                    <motion.button
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="btn-secondary"
                                        style={{
                                            padding: '0.6rem 1.25rem',
                                            fontSize: '0.9rem',
                                            background: 'transparent',
                                            borderColor: 'var(--border-color)',
                                            color: textColor
                                        }}
                                    >
                                        Login
                                    </motion.button>
                                </Link>
                                <Link to="/register">
                                    <motion.button
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="btn-primary"
                                        style={{ padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}
                                    >
                                        Get Started
                                    </motion.button>
                                </Link>
                            </div>
                        )}

                        {/* Mobile Menu Toggle */}
                        <button
                            className="mobile-only"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: textColor,
                                cursor: 'pointer',
                                padding: '8px',
                                display: 'flex'
                            }}
                        >
                            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </motion.nav >

            {/* Mobile Menu */}
            < AnimatePresence >
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="mobile-only"
                        style={{
                            position: 'fixed',
                            top: '60px',
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: 'var(--bg-card)',
                            zIndex: 999,
                            padding: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem'
                        }}
                    >
                        {publicLinks.map(link => (
                            <Link
                                key={link.path}
                                to={link.path}
                                style={{
                                    padding: '1rem',
                                    textDecoration: 'none',
                                    color: location.pathname === link.path ? 'var(--primary)' : 'var(--text-main)',
                                    fontWeight: 500,
                                    fontSize: '1.1rem',
                                    borderRadius: '10px',
                                    background: location.pathname === link.path ? 'var(--primary-light)' : 'transparent'
                                }}
                            >
                                {link.label}
                            </Link>
                        ))}

                        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {isAuthenticated ? (
                                <>
                                    <Link to={getDashboardLink()} className="btn-primary" style={{ textAlign: 'center', textDecoration: 'none' }}>
                                        Dashboard
                                    </Link>
                                    <button onClick={handleLogout} className="btn-secondary" style={{ color: 'var(--accent-danger)' }}>
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="btn-secondary" style={{ textAlign: 'center', textDecoration: 'none' }}>
                                        Login
                                    </Link>
                                    <Link to="/register" className="btn-primary" style={{ textAlign: 'center', textDecoration: 'none' }}>
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                )
                }
            </AnimatePresence >

            {/* Overlay to close menus */}
            {
                userMenuOpen && (
                    <div
                        onClick={() => setUserMenuOpen(false)}
                        style={{ position: 'fixed', inset: 0, zIndex: 999 }}
                    />
                )
            }
        </>
    );
};

export default Navbar;
