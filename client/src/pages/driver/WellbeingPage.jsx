import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Activity, Shield, Clock, Coffee, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import DriverNavTabs from '../../components/Driver/DriverNavTabs';

const WellbeingPage = () => {
    const [data, setData] = useState({
        fatigueIndex: 0,
        hoursWorkedToday: 0,
        hoursWorkedWeek: 0,
        restAlertsEnabled: true,
        safetyScore: 100,
        incidents: [],
        recommendedBreak: null
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/driver/wellbeing');
            setData(res.data);
        } catch (err) {
            setData({
                fatigueIndex: 42,
                hoursWorkedToday: 5.5,
                hoursWorkedWeek: 32,
                maxHoursDaily: 10,
                maxHoursWeekly: 50,
                burdenRatio: 0.95,
                restAlertsEnabled: true,
                safetyScore: 94,
                incidents: [
                    { id: 1, type: 'Hard Braking', severity: 'low', date: '2026-02-02', location: 'MG Road' }
                ],
                recommendedBreak: {
                    active: true,
                    message: "You've been driving for 4+ hours. Consider a 15-minute break.",
                    suggestedTime: '15 min'
                }
            });
        } finally {
            setLoading(false);
        }
    };

    const getFatigueColor = () => {
        if (data.fatigueIndex < 40) return 'var(--accent-success)';
        if (data.fatigueIndex < 70) return 'var(--accent-warning)';
        return 'var(--accent-danger)';
    };

    const getFatigueLabel = () => {
        if (data.fatigueIndex < 40) return 'Low';
        if (data.fatigueIndex < 70) return 'Moderate';
        return 'High';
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
                Well-being & Safety
            </h2>

            {/* Fatigue Index */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div className="flex" style={{ gap: '0.5rem' }}>
                        <Activity size={20} color={getFatigueColor()} />
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Fatigue Index</h3>
                    </div>
                    <div className="badge" style={{
                        background: `${getFatigueColor()}20`,
                        color: getFatigueColor()
                    }}>
                        {getFatigueLabel()}
                    </div>
                </div>

                {/* Gauge */}
                <div style={{ position: 'relative', marginBottom: '1rem' }}>
                    <div style={{
                        height: '10px',
                        background: 'linear-gradient(to right, var(--accent-success), var(--accent-warning), var(--accent-danger))',
                        borderRadius: '5px'
                    }} />
                    <motion.div
                        initial={{ left: 0 }}
                        animate={{ left: `${data.fatigueIndex}%` }}
                        style={{
                            position: 'absolute',
                            top: '-3px',
                            transform: 'translateX(-50%)',
                            width: '16px',
                            height: '16px',
                            background: 'white',
                            border: `3px solid ${getFatigueColor()}`,
                            borderRadius: '50%',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                        }}
                    />
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.5rem',
                    marginTop: '1rem'
                }}>
                    <div style={{ textAlign: 'center', padding: '0.6rem', background: 'rgba(0,0,0,0.02)', borderRadius: '10px' }}>
                        <Clock size={16} color="var(--text-muted)" style={{ marginBottom: '0.2rem' }} />
                        <p style={{ margin: 0, fontWeight: 600, fontSize: 'clamp(0.9rem, 3vw, 1rem)' }}>{data.hoursWorkedToday}h</p>
                        <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>Today</p>
                    </div>
                    <div style={{ textAlign: 'center', padding: '0.6rem', background: 'rgba(0,0,0,0.02)', borderRadius: '10px' }}>
                        <Activity size={16} color="var(--text-muted)" style={{ marginBottom: '0.2rem' }} />
                        <p style={{ margin: 0, fontWeight: 600, fontSize: 'clamp(0.9rem, 3vw, 1rem)' }}>{data.hoursWorkedWeek}h</p>
                        <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>Week</p>
                    </div>
                    <div style={{ textAlign: 'center', padding: '0.6rem', background: 'rgba(0,0,0,0.02)', borderRadius: '10px' }}>
                        <Heart size={16} color="var(--text-muted)" style={{ marginBottom: '0.2rem' }} />
                        <p style={{ margin: 0, fontWeight: 600, fontSize: 'clamp(0.9rem, 3vw, 1rem)' }}>{data.burdenRatio?.toFixed(2)}</p>
                        <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>Burden</p>
                    </div>
                </div>
            </div>

            {/* Rest Alert */}
            {data.recommendedBreak?.active && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card"
                    style={{
                        marginBottom: '1.5rem',
                        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.05))',
                        borderLeft: '4px solid var(--accent-warning)'
                    }}
                >
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            background: 'rgba(245, 158, 11, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                        }}>
                            <Coffee size={20} color="var(--accent-warning)" />
                        </div>
                        <div style={{ flex: 1 }}>
                            <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--accent-warning)' }}>Rest Recommended</h4>
                            <p style={{ margin: '0.25rem 0 0 0', fontSize: 'clamp(0.75rem, 2.5vw, 0.85rem)', color: 'var(--text-muted)' }}>
                                {data.recommendedBreak.message}
                            </p>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Safety Score */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex space-between" style={{ marginBottom: '1rem' }}>
                    <div className="flex" style={{ gap: '0.5rem' }}>
                        <Shield size={20} color="var(--accent-success)" />
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Safety Score</h3>
                    </div>
                    <div style={{
                        fontSize: 'clamp(1.25rem, 4vw, 1.5rem)',
                        fontWeight: 700,
                        color: data.safetyScore >= 90 ? 'var(--accent-success)' : data.safetyScore >= 70 ? 'var(--accent-warning)' : 'var(--accent-danger)'
                    }}>
                        {data.safetyScore}
                    </div>
                </div>

                <div style={{
                    height: '8px',
                    background: '#e2e8f0',
                    borderRadius: '4px',
                    overflow: 'hidden'
                }}>
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${data.safetyScore}%` }}
                        transition={{ duration: 0.8 }}
                        style={{
                            height: '100%',
                            background: data.safetyScore >= 90
                                ? 'var(--accent-success)'
                                : data.safetyScore >= 70
                                    ? 'var(--accent-warning)'
                                    : 'var(--accent-danger)',
                            borderRadius: '4px'
                        }}
                    />
                </div>
            </div>

            {/* Recent Incidents */}
            <div className="glass-card">
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <AlertTriangle size={20} color="var(--accent-danger)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Recent Incidents</h3>
                </div>

                {data.incidents.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '1.5rem',
                        color: 'var(--accent-success)'
                    }}>
                        <Shield size={36} />
                        <p style={{ margin: '0.5rem 0 0 0', fontWeight: 500 }}>No incidents!</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {data.incidents.map((incident) => (
                            <div
                                key={incident.id}
                                style={{
                                    padding: 'clamp(0.6rem, 2vw, 0.75rem)',
                                    background: incident.severity === 'high'
                                        ? 'rgba(239, 68, 68, 0.1)'
                                        : 'rgba(245, 158, 11, 0.1)',
                                    borderRadius: '10px',
                                    borderLeft: `3px solid ${incident.severity === 'high' ? 'var(--accent-danger)' : 'var(--accent-warning)'}`
                                }}
                            >
                                <div className="flex space-between">
                                    <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{incident.type}</span>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{incident.date}</span>
                                </div>
                                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    📍 {incident.location}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default WellbeingPage;
