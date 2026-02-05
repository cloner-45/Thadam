import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Truck, Shield, BarChart3, Users, MapPin, Clock,
    ChevronRight, Star, Zap, Globe, Award, TrendingUp,
    CheckCircle, ArrowRight
} from 'lucide-react';

// Animated Counter Component
const AnimatedCounter = ({ end, duration = 2, suffix = '' }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        if (isInView) {
            let start = 0;
            const increment = end / (duration * 60);
            const timer = setInterval(() => {
                start += increment;
                if (start >= end) {
                    setCount(end);
                    clearInterval(timer);
                } else {
                    setCount(Math.floor(start));
                }
            }, 1000 / 60);
            return () => clearInterval(timer);
        }
    }, [isInView, end, duration]);

    return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

// 3D Tilt Card Component
const TiltCard = ({ children, className, style }) => {
    const cardRef = useRef(null);
    const [rotateX, setRotateX] = useState(0);
    const [rotateY, setRotateY] = useState(0);

    const handleMouseMove = (e) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const mouseX = e.clientX - centerX;
        const mouseY = e.clientY - centerY;
        setRotateX(-mouseY / 20);
        setRotateY(mouseX / 20);
    };

    const handleMouseLeave = () => {
        setRotateX(0);
        setRotateY(0);
    };

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                ...style,
                transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                transition: 'transform 0.15s ease-out'
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

// Floating Elements for Hero
const FloatingElement = ({ children, delay = 0, duration = 4, x = 0, y = 20 }) => (
    <motion.div
        animate={{ y: [0, -y, 0], x: [0, x, 0] }}
        transition={{ duration, repeat: Infinity, delay, ease: "easeInOut" }}
    >
        {children}
    </motion.div>
);

const Home = () => {
    const features = [
        {
            icon: <Shield size={28} />,
            title: 'Fair Load Distribution',
            description: 'Algorithm-driven task assignment ensuring equal opportunities for all drivers.',
            gradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)'
        },
        {
            icon: <BarChart3 size={28} />,
            title: 'Real-Time Analytics',
            description: 'Live tracking and performance metrics for complete operational visibility.',
            gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
        },
        {
            icon: <Globe size={28} />,
            title: 'Transparent Metrics',
            description: 'Open burden ratios and fairness scores build trust across your fleet.',
            gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
        }
    ];

    const stats = [
        { value: 99.9, suffix: '%', label: 'Uptime Guaranteed', icon: <Zap size={20} /> },
        { value: 50000, suffix: '+', label: 'Deliveries Optimized', icon: <Truck size={20} /> },
        { value: 98, suffix: '%', label: 'Driver Satisfaction', icon: <Star size={20} /> },
        { value: 40, suffix: '%', label: 'Efficiency Boost', icon: <TrendingUp size={20} /> }
    ];

    const testimonials = [
        {
            quote: "THADAM transformed our delivery operations. Fairness isn't just a feature—it's the foundation.",
            author: "Priya Sharma",
            role: "Operations Director, SwiftDeliver",
            avatar: "PS"
        },
        {
            quote: "Our drivers finally feel valued. The transparent metrics build real trust.",
            author: "Rajesh Kumar",
            role: "Fleet Manager, UrbanLogix",
            avatar: "RK"
        },
        {
            quote: "30% reduction in driver turnover within 3 months. The ROI speaks for itself.",
            author: "Anita Desai",
            role: "CEO, FastTrack Logistics",
            avatar: "AD"
        }
    ];

    return (
        <div style={{ overflow: 'hidden' }}>
            {/* Hero Section */}
            <section style={{
                minHeight: '100dvh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #e0e7ff 100%)',
                overflow: 'hidden',
                paddingTop: '80px',
                paddingBottom: '40px'
            }}>
                {/* Animated Background Elements */}
                <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
                    {/* Gradient Orbs - Adjusted for Mobile */}
                    <motion.div
                        animate={{ x: [0, 50, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }}
                        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                        style={{
                            position: 'absolute',
                            top: '5%',
                            left: '0%',
                            width: 'clamp(250px, 40vw, 500px)',
                            height: 'clamp(250px, 40vw, 500px)',
                            background: 'radial-gradient(circle, rgba(79, 70, 229, 0.12) 0%, transparent 70%)',
                            borderRadius: '50%',
                            filter: 'blur(50px)',
                            opacity: 0.8
                        }}
                    />
                    <motion.div
                        animate={{ x: [0, -40, 0], y: [0, 40, 0] }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        style={{
                            position: 'absolute',
                            bottom: '10%',
                            right: '5%',
                            width: 'clamp(200px, 35vw, 400px)',
                            height: 'clamp(200px, 35vw, 400px)',
                            background: 'radial-gradient(circle, rgba(236, 72, 153, 0.15) 0%, transparent 70%)',
                            borderRadius: '50%',
                            filter: 'blur(60px)',
                            opacity: 0.8
                        }}
                    />

                    {/* Floating 3D Elements - Desktop Only */}
                    <div className="desktop-only" style={{ position: 'absolute', top: '15%', right: '10%' }}>
                        <FloatingElement delay={0} y={30}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.8), rgba(124, 58, 237, 0.8))',
                                borderRadius: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 20px 40px rgba(79, 70, 229, 0.4)',
                                transform: 'rotate(15deg)'
                            }}>
                                <Truck size={36} color="white" />
                            </div>
                        </FloatingElement>
                    </div>

                    <div className="desktop-only" style={{ position: 'absolute', top: '60%', right: '25%' }}>
                        <FloatingElement delay={1} y={25} x={10}>
                            <div style={{
                                width: '60px',
                                height: '60px',
                                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.8), rgba(5, 150, 105, 0.8))',
                                borderRadius: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 15px 30px rgba(16, 185, 129, 0.4)',
                                transform: 'rotate(-10deg)'
                            }}>
                                <MapPin size={28} color="white" />
                            </div>
                        </FloatingElement>
                    </div>

                    <div className="desktop-only" style={{ position: 'absolute', bottom: '30%', right: '5%' }}>
                        <FloatingElement delay={2} y={20}>
                            <div style={{
                                width: '50px',
                                height: '50px',
                                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.8), rgba(217, 119, 6, 0.8))',
                                borderRadius: '14px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 12px 25px rgba(245, 158, 11, 0.4)',
                                transform: 'rotate(8deg)'
                            }}>
                                <Clock size={24} color="white" />
                            </div>
                        </FloatingElement>
                    </div>

                    {/* Grid Pattern Overlay */}
                    <div style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage: `
                            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
                        `,
                        backgroundSize: '60px 60px',
                        opacity: 0.5
                    }} />
                </div>

                {/* Hero Content */}
                <div className="container" style={{ position: 'relative', zIndex: 1, padding: '0 1.5rem' }}>
                    <div className="hero-content" style={{ maxWidth: '900px' }}>
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="hero-flex"
                            style={{ display: 'flex' }}
                        >
                            <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 16px',
                                background: 'rgba(79, 70, 229, 0.1)',
                                borderRadius: '99px',
                                color: 'var(--primary)',
                                fontSize: 'clamp(0.75rem, 2.5vw, 0.9rem)',
                                fontWeight: 600,
                                marginBottom: '1.5rem',
                                border: '1px solid rgba(79, 70, 229, 0.2)'
                            }}>
                                <Award size={16} /> Trusted by 500+ Logistics Companies
                            </span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            style={{
                                fontSize: 'clamp(3.5rem, 15vw, 7.5rem)',
                                fontWeight: 900,
                                lineHeight: 0.95,
                                marginBottom: '1rem',
                                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #a855f7 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                letterSpacing: '-0.03em',
                                paddingBottom: '0.2em'
                            }}
                        >
                            THADAM
                        </motion.h1>

                        <motion.h2
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.15 }}
                            style={{
                                fontSize: 'clamp(1.25rem, 5vw, 2.5rem)',
                                fontWeight: 700,
                                lineHeight: 1.2,
                                marginBottom: '1.5rem',
                                color: '#0f172a',
                                letterSpacing: '-0.01em'
                            }}
                        >
                            Fairness-First Logistics Platform
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            style={{
                                fontSize: 'clamp(1rem, 2.5vw, 1.15rem)',
                                color: '#64748b',
                                marginBottom: '2.5rem',
                                maxWidth: '600px',
                                lineHeight: 1.7
                            }}
                        >
                            Ensuring every driver gets fair opportunities through transparent burden distribution, real-time tracking, and empathy-driven management.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                            className="hero-flex"
                            style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}
                        >
                            <Link to="/register" style={{ textDecoration: 'none' }}>
                                <motion.button
                                    whileHover={{ scale: 1.03, boxShadow: '0 20px 40px rgba(79, 70, 229, 0.4)' }}
                                    whileTap={{ scale: 0.98 }}
                                    className="btn-primary"
                                    style={{
                                        padding: '1rem 2rem',
                                        fontSize: '1rem',
                                        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                                        border: 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    Get Started Free <ArrowRight size={18} />
                                </motion.button>
                            </Link>
                            <Link to="/platform" style={{ textDecoration: 'none' }}>
                                <motion.button
                                    whileHover={{ scale: 1.03, background: 'rgba(79, 70, 229, 0.1)' }}
                                    whileTap={{ scale: 0.98 }}
                                    className="btn-secondary"
                                    style={{
                                        padding: '1rem 2rem',
                                        fontSize: '1rem',
                                        background: 'transparent',
                                        border: '2px solid var(--primary)',
                                        color: 'var(--primary)'
                                    }}
                                >
                                    Learn More
                                </motion.button>
                            </Link>
                        </motion.div>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{
                        position: 'absolute',
                        bottom: '2rem',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                        color: 'var(--text-muted)'
                    }}
                >
                    <span style={{ fontSize: '0.75rem', letterSpacing: '0.1em' }}>SCROLL</span>
                    <div style={{ width: '1px', height: '30px', background: 'var(--border-color)' }} />
                </motion.div>
            </section>

            {/* Stats Section */}
            <section style={{
                padding: 'clamp(4rem, 10vw, 6rem) 0',
                background: 'var(--bg-main)'
            }}>
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '1.5rem'
                        }}
                    >
                        {stats.map((stat, i) => (
                            <TiltCard
                                key={i}
                                style={{
                                    background: 'white',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '20px',
                                    padding: 'clamp(1.5rem, 4vw, 2rem)',
                                    textAlign: 'center',
                                    cursor: 'default'
                                }}
                            >
                                <div style={{
                                    width: '50px',
                                    height: '50px',
                                    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                                    borderRadius: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 1rem',
                                    color: 'white',
                                    boxShadow: '0 10px 20px rgba(79, 70, 229, 0.25)'
                                }}>
                                    {stat.icon}
                                </div>
                                <h3 style={{
                                    fontSize: 'clamp(2rem, 6vw, 2.75rem)',
                                    fontWeight: 800,
                                    background: 'linear-gradient(to right, #4f46e5, #7c3aed)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    marginBottom: '0.5rem'
                                }}>
                                    <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                                </h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{stat.label}</p>
                            </TiltCard>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section style={{
                padding: 'clamp(4rem, 10vw, 6rem) 0',
                background: 'var(--bg-main)'
            }}>
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{ textAlign: 'center', marginBottom: '4rem' }}
                    >
                        <span style={{
                            display: 'inline-block',
                            padding: '8px 16px',
                            background: 'rgba(79, 70, 229, 0.1)',
                            borderRadius: '99px',
                            color: 'var(--primary)',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            marginBottom: '1rem'
                        }}>
                            WHY CHOOSE THADAM
                        </span>
                        <h2 style={{
                            fontSize: 'clamp(2rem, 5vw, 3rem)',
                            fontWeight: 800,
                            marginBottom: '1rem'
                        }}>
                            Built for Modern Logistics
                        </h2>
                        <p style={{
                            color: 'var(--text-muted)',
                            maxWidth: '600px',
                            margin: '0 auto',
                            fontSize: 'clamp(1rem, 2.5vw, 1.1rem)'
                        }}>
                            Every feature designed to balance efficiency with fairness,
                            creating a sustainable ecosystem for drivers and businesses alike.
                        </p>
                    </motion.div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '1.5rem'
                    }}>
                        {features.map((feature, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <TiltCard
                                    className="glass-card"
                                    style={{
                                        height: '100%',
                                        padding: 'clamp(1.5rem, 4vw, 2rem)',
                                        cursor: 'default',
                                        transition: 'box-shadow 0.3s ease, transform 0.3s ease'
                                    }}
                                >
                                    <div style={{
                                        width: '60px',
                                        height: '60px',
                                        background: feature.gradient,
                                        borderRadius: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        marginBottom: '1.5rem',
                                        boxShadow: `0 10px 30px ${feature.gradient.includes('#4f46e5') ? 'rgba(79, 70, 229, 0.3)' :
                                            feature.gradient.includes('#10b981') ? 'rgba(16, 185, 129, 0.3)' :
                                                feature.gradient.includes('#f59e0b') ? 'rgba(245, 158, 11, 0.3)' : 'rgba(59, 130, 246, 0.3)'}`
                                    }}>
                                        {feature.icon}
                                    </div>
                                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>{feature.title}</h3>
                                    <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>{feature.description}</p>
                                </TiltCard>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section style={{
                padding: 'clamp(4rem, 10vw, 6rem) 0',
                background: 'linear-gradient(180deg, var(--bg-main) 0%, rgba(79, 70, 229, 0.05) 100%)'
            }}>
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{ textAlign: 'center', marginBottom: '4rem' }}
                    >
                        <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 800, marginBottom: '1rem' }}>
                            Trusted by Industry Leaders
                        </h2>
                        <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto' }}>
                            See what logistics professionals say about THADAM
                        </p>
                    </motion.div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '1.5rem'
                    }}>
                        {testimonials.map((testimonial, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="glass-card"
                                style={{ padding: 'clamp(1.5rem, 4vw, 2rem)' }}
                            >
                                <div style={{ display: 'flex', gap: '4px', marginBottom: '1rem' }}>
                                    {[...Array(5)].map((_, j) => (
                                        <Star key={j} size={18} fill="#f59e0b" color="#f59e0b" />
                                    ))}
                                </div>
                                <p style={{
                                    fontSize: 'clamp(1rem, 2.5vw, 1.1rem)',
                                    lineHeight: 1.7,
                                    marginBottom: '1.5rem',
                                    fontStyle: 'italic',
                                    color: 'var(--text-main)'
                                }}>
                                    "{testimonial.quote}"
                                </p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: 700,
                                        fontSize: '0.9rem'
                                    }}>
                                        {testimonial.avatar}
                                    </div>
                                    <div>
                                        <p style={{ fontWeight: 600, marginBottom: '2px' }}>{testimonial.author}</p>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{testimonial.role}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{
                padding: 'clamp(4rem, 10vw, 6rem) 0',
                background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Background Pattern */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(79, 70, 229, 0.2) 0%, transparent 50%)',
                }} />

                <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}
                    >
                        <h2 style={{
                            fontSize: 'clamp(2rem, 5vw, 3rem)',
                            fontWeight: 800,
                            marginBottom: '1.5rem',
                            color: '#0f172a'
                        }}>
                            Ready to Transform Your Fleet?
                        </h2>
                        <p style={{
                            fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
                            color: '#64748b',
                            marginBottom: '2.5rem',
                            lineHeight: 1.7
                        }}>
                            Join hundreds of logistics companies already using THADAM to
                            build fairer, more efficient delivery operations.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <Link to="/register" style={{ textDecoration: 'none' }}>
                                <motion.button
                                    whileHover={{ scale: 1.03, boxShadow: '0 20px 40px rgba(79, 70, 229, 0.3)' }}
                                    whileTap={{ scale: 0.98 }}
                                    className="btn-primary"
                                    style={{
                                        padding: '1rem 2.5rem',
                                        fontSize: '1.1rem',
                                        background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                                        color: 'white',
                                        border: 'none'
                                    }}
                                >
                                    Start Free Trial
                                </motion.button>
                            </Link>
                            <Link to="/contact" style={{ textDecoration: 'none' }}>
                                <motion.button
                                    whileHover={{ scale: 1.03, background: 'rgba(79, 70, 229, 0.1)' }}
                                    whileTap={{ scale: 0.98 }}
                                    className="btn-secondary"
                                    style={{
                                        padding: '1rem 2.5rem',
                                        fontSize: '1.1rem',
                                        background: 'transparent',
                                        border: '2px solid var(--primary)',
                                        color: 'var(--primary)'
                                    }}
                                >
                                    Contact Sales
                                </motion.button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Home;
