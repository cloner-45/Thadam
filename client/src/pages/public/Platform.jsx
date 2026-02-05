import React from 'react';
import { motion } from 'framer-motion';
import { Shield, MapPin, BarChart3, Users, Zap, Lock, CheckCircle } from 'lucide-react';

const Platform = () => {
    const features = [
        { icon: <Shield size={24} />, title: 'Fairness Algorithm', description: 'Equitable workload distribution across fleets', color: '#10b981' },
        { icon: <MapPin size={24} />, title: 'GPS Tracking', description: 'Live location monitoring and status updates', color: '#3b82f6' },
        { icon: <BarChart3 size={24} />, title: 'Analytics', description: 'Comprehensive insights for better decisions', color: '#f59e0b' },
        { icon: <Users size={24} />, title: 'Role-Based Access', description: 'Portals for Admin, Manager, and Drivers', color: '#8b5cf6' },
        { icon: <Zap size={24} />, title: 'Real-time Alerts', description: 'Instant notifications for assignments', color: '#ef4444' },
        { icon: <Lock size={24} />, title: 'Secure Infrastructure', description: 'Enterprise-grade encryption and safety', color: '#06b6d4' }
    ];

    return (
        <>
            <section style={{ padding: 'clamp(4rem, 10vw, 6rem) 1.5rem 3rem', background: 'linear-gradient(to bottom right, #f8fafc, #eef2ff)', textAlign: 'center' }}>
                <div className="container">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <h1 style={{ fontSize: 'clamp(2rem, 8vw, 3.5rem)', fontWeight: 800, marginBottom: '1.5rem', background: 'linear-gradient(135deg, #0f172a, #4f46e5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Platform Features
                        </h1>
                        <p style={{ fontSize: 'clamp(1rem, 4vw, 1.25rem)', color: 'var(--text-muted)', maxWidth: '700px', margin: '0 auto' }}>
                            Modern logistics management with fairness at its core.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section style={{ padding: '4rem 1.5rem', background: 'white' }}>
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        {features.map((feature, index) => (
                            <motion.div key={index} whileHover={{ y: -5 }} className="glass-card" style={{ padding: '2rem' }}>
                                <div style={{ background: `${feature.color}15`, width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', color: feature.color }}>
                                    {feature.icon}
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>{feature.title}</h3>
                                <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.95rem' }}>{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section style={{ padding: '4rem 1.5rem', background: '#f8fafc' }}>
                <div className="container" style={{ textAlign: 'center' }}>
                    <h2 style={{ fontSize: 'clamp(1.75rem, 6vw, 2.5rem)', fontWeight: 800, marginBottom: '3rem' }}>Integrated Standards</h2>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {['REST API', 'Real-time Webhooks', 'Data Export', 'Secure SSO'].map((item, i) => (
                            <div key={i} style={{ padding: '0.75rem 1.5rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '50px', color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <CheckCircle size={16} /> {item}
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
};

export default Platform;
