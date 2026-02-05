import React from 'react';
import { motion } from 'framer-motion';
import { Scale, TrendingUp, Users, Heart } from 'lucide-react';

const Fairness = () => {
    return (
        <>
            <section style={{ padding: 'clamp(4rem, 10vw, 6rem) 1.5rem 3rem', background: 'linear-gradient(to bottom right, #f8fafc, #edfcf5)', textAlign: 'center' }}>
                <div className="container">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(16, 185, 129, 0.1)', padding: '0.4rem 1.25rem', borderRadius: '50px', marginBottom: '1.5rem', color: '#10b981', fontWeight: 700, fontSize: '0.85rem' }}>
                            <Scale size={18} /> Fairness-First
                        </div>
                        <h1 style={{ fontSize: 'clamp(2rem, 8vw, 3.5rem)', fontWeight: 800, marginBottom: '1rem', background: 'linear-gradient(135deg, #0f172a, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            The Fairness Model
                        </h1>
                        <p style={{ fontSize: 'clamp(1rem, 4vw, 1.25rem)', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
                            Equitable workload distribution for sustainable logistics.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section style={{ padding: '4rem 1.5rem', background: 'white' }}>
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                        <div className="glass-card" style={{ padding: '2rem', borderLeft: '4px solid #ef4444' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>The Burnout Problem</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>Traditional systems lead to unfair routing, causing driver fatigue and high turnover rates.</p>
                        </div>
                        <div className="glass-card" style={{ padding: '2rem', borderLeft: '4px solid #10b981' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>The Solution</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>Our Fairness Score algorithm ensures no driver is overburdened compared to their peers.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section style={{ padding: '4rem 1.5rem', background: '#f8fafc' }}>
                <div className="container">
                    <div className="glass-card" style={{ padding: 'clamp(1.5rem, 5vw, 3rem)', textAlign: 'center' }}>
                        <h2 style={{ fontSize: 'clamp(1.5rem, 6vw, 2rem)', fontWeight: 800, marginBottom: '2rem' }}>The Empathy Dial (λ)</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                            <div style={{ padding: '1.5rem', background: '#f1f5f9', borderRadius: '16px' }}>
                                <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>λ → 0 (Fairness)</h4>
                                <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>Maximizes equal distribution across the fleet.</p>
                            </div>
                            <div style={{ padding: '1.5rem', background: '#f1f5f9', borderRadius: '16px' }}>
                                <h4 style={{ color: 'var(--accent-orange)', marginBottom: '0.5rem' }}>λ → 1 (Efficiency)</h4>
                                <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>Prioritizes delivery speed and throughput.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section style={{ padding: '4rem 1.5rem', background: 'white' }}>
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
                        {[
                            { icon: <Heart color="red" />, title: 'Driver Satisfaction' },
                            { icon: <TrendingUp color="green" />, title: 'Reduced Turnover' },
                            { icon: <Users color="blue" />, title: 'Team Morale' }
                        ].map((b, i) => (
                            <div key={i} className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                                <div style={{ marginBottom: '1rem' }}>{b.icon}</div>
                                <h4 style={{ margin: 0 }}>{b.title}</h4>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
};

export default Fairness;
