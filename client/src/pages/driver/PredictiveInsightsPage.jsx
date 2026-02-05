import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Calendar, AlertTriangle, CloudRain, Car, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import axios from 'axios';
import DriverNavTabs from '../../components/Driver/DriverNavTabs';

const PredictiveInsightsPage = () => {
    const [data, setData] = useState({
        tomorrowForecast: null,
        routeRisks: [],
        payTrends: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [forecastRes, risksRes] = await Promise.all([
                axios.get('http://localhost:5000/api/driver/forecast'),
                axios.get('http://localhost:5000/api/driver/route-risks')
            ]);
            setData({
                tomorrowForecast: forecastRes.data,
                routeRisks: risksRes.data.risks || [],
                payTrends: risksRes.data.payTrends || []
            });
        } catch (err) {
            setData({
                tomorrowForecast: {
                    estimatedBurden: 0.92,
                    estimatedDeliveries: 18,
                    estimatedHours: 7.5,
                    confidence: 85,
                    trend: 'stable'
                },
                routeRisks: [
                    { id: 1, type: 'traffic', location: 'MG Road', severity: 'high', message: 'Heavy traffic expected 9-11 AM' },
                    { id: 2, type: 'weather', location: 'Coastal Area', severity: 'medium', message: 'Light rain forecast afternoon' },
                    { id: 3, type: 'parking', location: 'Indiranagar', severity: 'low', message: 'Limited parking availability' }
                ],
                payTrends: [
                    { month: 'Oct', actual: 48000, projected: null },
                    { month: 'Nov', actual: 52000, projected: null },
                    { month: 'Dec', actual: 55000, projected: null },
                    { month: 'Jan', actual: 51000, projected: null },
                    { month: 'Feb', actual: 24000, projected: 54000 },
                    { month: 'Mar', actual: null, projected: 56000 }
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    const getRiskIcon = (type) => {
        switch (type) {
            case 'traffic': return <Car size={16} />;
            case 'weather': return <CloudRain size={16} />;
            case 'parking': return <AlertTriangle size={16} />;
            default: return <AlertTriangle size={16} />;
        }
    };

    const getRiskColor = (severity) => {
        switch (severity) {
            case 'high': return 'var(--accent-danger)';
            case 'medium': return 'var(--accent-warning)';
            default: return '#3b82f6';
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
            </div>
        );
    }

    const maxPay = Math.max(...data.payTrends.map(p => p.actual || p.projected || 0));

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="container"
            style={{ paddingBottom: '4rem' }}
        >
            <DriverNavTabs />

            <h2 style={{ marginBottom: '1.5rem' }}>
                Insights
            </h2>

            {/* Tomorrow's Forecast */}
            {data.tomorrowForecast && (
                <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                    <div className="flex space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div className="flex" style={{ gap: '0.5rem' }}>
                            <Calendar size={20} color="var(--primary)" />
                            <h3 style={{ margin: 0, fontSize: '1rem' }}>Tomorrow's Forecast</h3>
                        </div>
                        <div className="badge badge-blue" style={{ fontSize: '0.65rem' }}>
                            {data.tomorrowForecast.confidence}% conf
                        </div>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '0.5rem'
                    }}>
                        <div style={{
                            padding: 'clamp(0.6rem, 2vw, 1rem)',
                            background: 'rgba(79, 70, 229, 0.1)',
                            borderRadius: '10px',
                            textAlign: 'center'
                        }}>
                            <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>Burden</p>
                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.2rem', marginTop: '0.2rem' }}>
                                <span style={{ fontSize: 'clamp(1rem, 4vw, 1.3rem)', fontWeight: 700, color: 'var(--primary)' }}>
                                    {data.tomorrowForecast.estimatedBurden.toFixed(2)}
                                </span>
                                {data.tomorrowForecast.trend === 'up' && <ArrowUpRight size={14} color="var(--accent-danger)" />}
                                {data.tomorrowForecast.trend === 'down' && <ArrowDownRight size={14} color="var(--accent-success)" />}
                            </div>
                        </div>
                        <div style={{
                            padding: 'clamp(0.6rem, 2vw, 1rem)',
                            background: 'rgba(16, 185, 129, 0.1)',
                            borderRadius: '10px',
                            textAlign: 'center'
                        }}>
                            <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>Deliveries</p>
                            <span style={{ fontSize: 'clamp(1rem, 4vw, 1.3rem)', fontWeight: 700, color: 'var(--accent-success)' }}>
                                ~{data.tomorrowForecast.estimatedDeliveries}
                            </span>
                        </div>
                        <div style={{
                            padding: 'clamp(0.6rem, 2vw, 1rem)',
                            background: 'rgba(245, 158, 11, 0.1)',
                            borderRadius: '10px',
                            textAlign: 'center'
                        }}>
                            <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>Hours</p>
                            <span style={{ fontSize: 'clamp(1rem, 4vw, 1.3rem)', fontWeight: 700, color: 'var(--accent-warning)' }}>
                                {typeof data.tomorrowForecast.estimatedHours === 'number' ? data.tomorrowForecast.estimatedHours.toFixed(1) : data.tomorrowForecast.estimatedHours}h
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Route Risk Alerts */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <AlertTriangle size={20} color="var(--accent-warning)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Route Risks</h3>
                </div>

                {data.routeRisks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--accent-success)' }}>
                        <p style={{ margin: 0 }}>✅ No risks detected</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {data.routeRisks.map((risk) => (
                            <div
                                key={risk.id}
                                style={{
                                    padding: 'clamp(0.6rem, 2vw, 0.75rem)',
                                    background: `${getRiskColor(risk.severity)}10`,
                                    borderRadius: '10px',
                                    borderLeft: `3px solid ${getRiskColor(risk.severity)}`
                                }}
                            >
                                <div className="flex space-between" style={{ marginBottom: '0.2rem', flexWrap: 'wrap', gap: '0.25rem' }}>
                                    <div className="flex" style={{ gap: '0.4rem', color: getRiskColor(risk.severity) }}>
                                        {getRiskIcon(risk.type)}
                                        <span style={{ fontWeight: 600, fontSize: '0.85rem', textTransform: 'capitalize' }}>
                                            {risk.type}
                                        </span>
                                    </div>
                                    <span style={{
                                        fontSize: '0.65rem',
                                        textTransform: 'uppercase',
                                        fontWeight: 600,
                                        color: getRiskColor(risk.severity)
                                    }}>
                                        {risk.severity}
                                    </span>
                                </div>
                                <p style={{ margin: 0, fontSize: 'clamp(0.7rem, 2.5vw, 0.8rem)', color: 'var(--text-muted)' }}>
                                    📍 {risk.location} — {risk.message}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Pay Trends */}
            <div className="glass-card">
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <DollarSign size={20} color="var(--accent-success)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Pay Trends</h3>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: 'clamp(4px, 1vw, 8px)',
                    height: 'clamp(100px, 25vw, 140px)',
                    padding: '1.5rem 0 0.5rem 0'
                }}>
                    {data.payTrends.map((entry, i) => {
                        const value = entry.actual || entry.projected || 0;
                        const height = (value / maxPay) * 100;
                        const isProjected = !entry.actual;

                        return (
                            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${height}%` }}
                                    transition={{ delay: i * 0.1 }}
                                    style={{
                                        width: '100%',
                                        background: isProjected
                                            ? 'repeating-linear-gradient(45deg, var(--primary), var(--primary) 3px, rgba(79, 70, 229, 0.4) 3px, rgba(79, 70, 229, 0.4) 6px)'
                                            : 'linear-gradient(to top, var(--primary), var(--accent-success))',
                                        borderRadius: '4px 4px 0 0',
                                        position: 'relative',
                                        minHeight: '16px'
                                    }}
                                >
                                    <div style={{
                                        position: 'absolute',
                                        top: '-18px',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        fontSize: '0.55rem',
                                        fontWeight: 600,
                                        color: 'var(--text-main)',
                                        whiteSpace: 'nowrap'
                                    }}>
                                        ₹{(value / 1000).toFixed(0)}k
                                    </div>
                                </motion.div>
                                <span style={{
                                    marginTop: '0.4rem',
                                    fontSize: '0.6rem',
                                    color: 'var(--text-muted)'
                                }}>
                                    {entry.month}
                                </span>
                            </div>
                        );
                    })}
                </div>

                <div style={{
                    marginTop: '0.75rem',
                    display: 'flex',
                    gap: '1rem',
                    fontSize: '0.7rem',
                    color: 'var(--text-muted)',
                    justifyContent: 'center'
                }}>
                    <div className="flex" style={{ gap: '0.25rem' }}>
                        <div style={{ width: '10px', height: '10px', background: 'var(--primary)', borderRadius: '2px' }}></div>
                        <span>Actual</span>
                    </div>
                    <div className="flex" style={{ gap: '0.25rem' }}>
                        <div style={{
                            width: '10px',
                            height: '10px',
                            background: 'repeating-linear-gradient(45deg, var(--primary), var(--primary) 2px, rgba(79, 70, 229, 0.4) 2px, rgba(79, 70, 229, 0.4) 4px)',
                            borderRadius: '2px'
                        }}></div>
                        <span>Projected</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default PredictiveInsightsPage;
