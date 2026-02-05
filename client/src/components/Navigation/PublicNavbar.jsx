import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Truck } from 'lucide-react';

const PublicNavbar = () => {
    const [scrolled, setScrolled] = React.useState(false);

    React.useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                zIndex: 1000,
                background: scrolled ? 'rgba(255, 255, 255, 0.95)' : 'transparent',
                backdropFilter: scrolled ? 'blur(12px)' : 'none',
                borderBottom: scrolled ? '1px solid rgba(0, 0, 0, 0.1)' : 'none',
                transition: 'all 0.3s ease',
                boxShadow: scrolled ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none'
            }}
        >
            <div style={{
                maxWidth: '1280px',
                margin: '0 auto',
                padding: '1rem 2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                {/* Logo */}
                <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img
                        src="/Logo - Thadam.png"
                        alt="Thadam Logo"
                        style={{
                            height: '40px',
                            width: 'auto',
                            borderRadius: '12px'
                        }}
                    />

                </Link>

                {/* Navigation Links */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <Link to="/" style={{
                        textDecoration: 'none',
                        color: 'var(--text-main)',
                        fontWeight: 500,
                        fontSize: '0.95rem',
                        transition: 'color 0.2s',
                        position: 'relative'
                    }}
                        onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                        onMouseLeave={(e) => e.target.style.color = 'var(--text-main)'}
                    >
                        Home
                    </Link>
                    <Link to="/platform" style={{
                        textDecoration: 'none',
                        color: 'var(--text-main)',
                        fontWeight: 500,
                        fontSize: '0.95rem',
                        transition: 'color 0.2s'
                    }}
                        onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                        onMouseLeave={(e) => e.target.style.color = 'var(--text-main)'}
                    >
                        Platform
                    </Link>
                    <Link to="/fairness" style={{
                        textDecoration: 'none',
                        color: 'var(--text-main)',
                        fontWeight: 500,
                        fontSize: '0.95rem',
                        transition: 'color 0.2s'
                    }}
                        onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                        onMouseLeave={(e) => e.target.style.color = 'var(--text-main)'}
                    >
                        Fairness
                    </Link>
                    <Link to="/contact" style={{
                        textDecoration: 'none',
                        color: 'var(--text-main)',
                        fontWeight: 500,
                        fontSize: '0.95rem',
                        transition: 'color 0.2s'
                    }}
                        onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                        onMouseLeave={(e) => e.target.style.color = 'var(--text-main)'}
                    >
                        Contact
                    </Link>
                </div>

                {/* Auth Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Link to="/login">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="btn-secondary"
                            style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
                        >
                            Login
                        </motion.button>
                    </Link>
                    <Link to="/register">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="btn-primary"
                            style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
                        >
                            Get Started
                        </motion.button>
                    </Link>
                </div>
            </div>
        </motion.nav>
    );
};

export default PublicNavbar;
