import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Scale, TrendingUp, DollarSign, Gift } from 'lucide-react';
import axios from 'axios';
import DriverNavTabs from '../../components/Driver/DriverNavTabs';

const FairnessPayPage = () => {
    const [data, setData] = useState({
        burdenRatio: 0,
        fairnessScore: 100,
        fairRangeMin: 0.9,
        fairRangeMax: 1.1,
        payProjection: 0,
        basePay: 500,
        bonuses: [],
        ledger: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/driver/fairness');
            setData(res.data);
        } catch (err) {
            setData({
                burdenRatio: 0.95,
                fairnessScore: 94,
                fairRangeMin: 0.9,
                fairRangeMax: 1.1,
                payProjection: 2450,
                basePay: 2000,
                bonuses: [
                    { id: 1, name: 'Fairness Bonus', amount: 200, date: '2026-02-03' },
                    { id: 2, name: 'Early Completion', amount: 150, date: '2026-02-02' },
                    { id: 3, name: 'Perfect Rating', amount: 100, date: '2026-02-01' }
                ],
                ledger: [
                    { date: '2026-01-29', fs: 92, b: 1.05 },
                    { date: '2026-01-30', fs: 94, b: 1.0 },
                    { date: '2026-01-31', fs: 93, b: 0.98 },
                    { date: '2026-02-01', fs: 96, b: 0.95 },
                    { date: '2026-02-02', fs: 95, b: 0.97 },
                    { date: '2026-02-03', fs: 94, b: 0.95 },
                    { date: '2026-02-04', fs: 94, b: 0.95 }
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    const getBurdenPosition = () => {
        const min = 0.5;
        const max = 1.5;
        const position = ((data.burdenRatio - min) / (max - min)) * 100;
        return Math.min(100, Math.max(0, position));
    };

    const getBurdenColor = () => {
        if (data.burdenRatio >= data.fairRangeMin && data.burdenRatio <= data.fairRangeMax) {
            return 'var(--accent-success)';
        } else if (data.burdenRatio > data.fairRangeMax) {
            return 'var(--accent-danger)';
        }
        return 'var(--accent-warning)';
    };

    if (loading) {
        return (
            <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="container"
            style={{ paddingBottom: '4rem' }}
        >
            <DriverNavTabs />

            <h2 style={{ marginBottom: '1.5rem' }}>
                Fairness & Pay
            </h2>

            {/* Burden Ratio Panel */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div className="flex" style={{ gap: '0.5rem' }}>
                        <Scale size={20} color="var(--primary)" />
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Burden Ratio</h3>
                    </div>
                    <div className="badge badge-blue">
                        {data.burdenRatio.toFixed(2)}
                    </div>
                </div>

                {/* Gauge visualization */}
                <div style={{
                    position: 'relative',
                    height: '32px',
                    background: '#e2e8f0',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    marginBottom: '0.75rem'
                }}>
                    {/* Fair range indicator */}
                    <div style={{
                        position: 'absolute',
                        left: `${((data.fairRangeMin - 0.5) / 1) * 100}%`,
                        width: `${((data.fairRangeMax - data.fairRangeMin) / 1) * 100}%`,
                        height: '100%',
                        background: 'rgba(16, 185, 129, 0.2)',
                        borderLeft: '2px solid var(--accent-success)',
                        borderRight: '2px solid var(--accent-success)'
                    }} />

                    {/* Current position marker */}
                    <motion.div
                        initial={{ left: 0 }}
                        animate={{ left: `${getBurdenPosition()}%` }}
                        transition={{ type: 'spring', damping: 20 }}
                        style={{
                            position: 'absolute',
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: getBurdenColor(),
                            border: '3px solid white',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                        }}
                    />
                </div>

                <div className="flex space-between" style={{ fontSize: 'clamp(0.65rem, 2vw, 0.75rem)', color: 'var(--text-muted)' }}>
                    <span>Low (0.5)</span>
                    <span style={{ color: 'var(--accent-success)' }}>Fair Range</span>
                    <span>High (1.5)</span>
                </div>
            </div>

            {/* Pay Projection */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <DollarSign size={20} color="var(--accent-success)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Pay Projection</h3>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                    gap: '1rem'
                }}>
                    <div style={{
                        padding: 'clamp(0.75rem, 3vw, 1rem)',
                        background: 'rgba(16, 185, 129, 0.1)',
                        borderRadius: '12px',
                        textAlign: 'center'
                    }}>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Estimated</p>
                        <h2 style={{ margin: 0, color: 'var(--accent-success)', fontSize: 'clamp(1.25rem, 4vw, 1.5rem)' }}>₹{data.payProjection.toLocaleString()}</h2>
                    </div>
                    <div style={{
                        padding: 'clamp(0.75rem, 3vw, 1rem)',
                        background: 'rgba(79, 70, 229, 0.1)',
                        borderRadius: '12px',
                        textAlign: 'center'
                    }}>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Base Pay</p>
                        <h2 style={{ margin: 0, color: 'var(--primary)', fontSize: 'clamp(1.25rem, 4vw, 1.5rem)' }}>₹{data.basePay.toLocaleString()}</h2>
                    </div>
                </div>
            </div>

            {/* Fairness Ledger */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <TrendingUp size={20} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Fairness Ledger</h3>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: 'clamp(4px, 1vw, 8px)',
                    height: 'clamp(80px, 20vw, 120px)',
                    padding: '0.5rem 0'
                }}>
                    {data.ledger.map((entry, i) => (
                        <motion.div
                            key={i}
                            initial={{ height: 0 }}
                            animate={{ height: `${entry.fs}%` }}
                            transition={{ delay: i * 0.05 }}
                            style={{
                                flex: 1,
                                background: `linear-gradient(to top, var(--primary), ${entry.b <= 1.1 ? 'var(--accent-success)' : 'var(--accent-warning)'})`,
                                borderRadius: '4px 4px 0 0',
                                minWidth: '8px'
                            }}
                        />
                    ))}
                </div>
                <div className="flex space-between" style={{ marginTop: '1rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    <span>7 Days Ago</span>
                    <span>Today</span>
                </div>
            </div>

            {/* Bonus Ledger */}
            <div className="glass-card">
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <Gift size={20} color="var(--accent-warning)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Bonus Ledger</h3>
                </div>

                {data.bonuses.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                        No bonuses yet. Keep up the good work!
                    </p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {data.bonuses.map((bonus) => (
                            <div
                                key={bonus.id}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: 'clamp(0.6rem, 2vw, 0.75rem) clamp(0.75rem, 2vw, 1rem)',
                                    background: 'rgba(245, 158, 11, 0.1)',
                                    borderRadius: '10px',
                                    borderLeft: '3px solid var(--accent-warning)'
                                }}
                            >
                                <div>
                                    <p style={{ margin: 0, fontWeight: 600, fontSize: 'clamp(0.8rem, 2.5vw, 0.9rem)' }}>{bonus.name}</p>
                                    <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>{bonus.date}</p>
                                </div>
                                <span style={{
                                    fontWeight: 700,
                                    color: 'var(--accent-success)',
                                    fontSize: 'clamp(0.9rem, 2.5vw, 1rem)'
                                }}>
                                    +₹{bonus.amount}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default FairnessPayPage;
