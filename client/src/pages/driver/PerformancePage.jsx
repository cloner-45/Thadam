import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Award, Target, Star, MessageCircle } from 'lucide-react';
import axios from 'axios';
import DriverNavTabs from '../../components/Driver/DriverNavTabs';

const badges = [
    { id: 'fairness_champion', name: 'Fairness Champion', icon: '⚖️', description: 'Maintained B ratio between 0.9-1.1 for 30 days', unlocked: true },
    { id: 'speed_demon', name: 'Speed Demon', icon: '⚡', description: 'Completed 100 deliveries under expected time', unlocked: true },
    { id: 'perfect_score', name: 'Perfect Score', icon: '⭐', description: 'Received 50 five-star ratings', unlocked: true },
    { id: 'early_bird', name: 'Early Bird', icon: '🌅', description: 'Started 20 shifts on time', unlocked: false },
    { id: 'marathon_runner', name: 'Marathon Runner', icon: '🏃', description: 'Completed 500 total deliveries', unlocked: false },
    { id: 'safety_first', name: 'Safety First', icon: '🛡️', description: 'Zero incidents for 60 days', unlocked: false }
];

const PerformancePage = () => {
    const [data, setData] = useState({
        deliveryAccuracy: 0,
        totalDeliveries: 0,
        successfulDeliveries: 0,
        failedDeliveries: 0,
        averageRating: 0,
        totalRatings: 0,
        recentFeedback: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/driver/performance');
            setData(res.data);
        } catch (err) {
            setData({
                deliveryAccuracy: 96.5,
                totalDeliveries: 234,
                successfulDeliveries: 226,
                failedDeliveries: 8,
                averageRating: 4.7,
                totalRatings: 189,
                recentFeedback: [
                    { id: 1, rating: 5, comment: 'Very fast delivery, friendly driver!', date: '2026-02-04' },
                    { id: 2, rating: 5, comment: 'Package arrived in perfect condition', date: '2026-02-03' },
                    { id: 3, rating: 4, comment: 'Good service, slightly late', date: '2026-02-02' },
                    { id: 4, rating: 5, comment: 'Excellent communication', date: '2026-02-01' }
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    const renderStars = (rating) => {
        return [...Array(5)].map((_, i) => (
            <Star
                key={i}
                size={12}
                fill={i < rating ? '#f59e0b' : 'none'}
                color={i < rating ? '#f59e0b' : '#cbd5e1'}
            />
        ));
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
                Performance
            </h2>

            {/* Delivery Accuracy */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <Target size={20} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Delivery Accuracy</h3>
                </div>

                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'clamp(1rem, 3vw, 1.5rem)'
                    }}>
                        {/* Donut */}
                        <div style={{
                            position: 'relative',
                            width: 'clamp(80px, 20vw, 100px)',
                            height: 'clamp(80px, 20vw, 100px)',
                            flexShrink: 0
                        }}>
                            <svg viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                                <path
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                    fill="none"
                                    stroke="#e2e8f0"
                                    strokeWidth="3"
                                />
                                <motion.path
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                    fill="none"
                                    stroke="var(--accent-success)"
                                    strokeWidth="3"
                                    initial={{ strokeDasharray: "0, 100" }}
                                    animate={{ strokeDasharray: `${data.deliveryAccuracy}, 100` }}
                                    transition={{ duration: 1 }}
                                />
                            </svg>
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <span style={{
                                    fontSize: 'clamp(1rem, 4vw, 1.25rem)',
                                    fontWeight: 700,
                                    color: 'var(--accent-success)'
                                }}>
                                    {data.deliveryAccuracy}%
                                </span>
                            </div>
                        </div>

                        <div style={{ flex: 1 }}>
                            <div style={{ marginBottom: '0.5rem' }}>
                                <div className="flex space-between" style={{ marginBottom: '0.25rem' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Success</span>
                                    <span style={{ fontWeight: 600, color: 'var(--accent-success)', fontSize: '0.85rem' }}>{data.successfulDeliveries}</span>
                                </div>
                                <div style={{ height: '5px', background: '#e2e8f0', borderRadius: '3px' }}>
                                    <div style={{
                                        width: `${(data.successfulDeliveries / data.totalDeliveries) * 100}%`,
                                        height: '100%',
                                        background: 'var(--accent-success)',
                                        borderRadius: '3px'
                                    }} />
                                </div>
                            </div>
                            <div>
                                <div className="flex space-between" style={{ marginBottom: '0.25rem' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Failed</span>
                                    <span style={{ fontWeight: 600, color: 'var(--accent-danger)', fontSize: '0.85rem' }}>{data.failedDeliveries}</span>
                                </div>
                                <div style={{ height: '5px', background: '#e2e8f0', borderRadius: '3px' }}>
                                    <div style={{
                                        width: `${(data.failedDeliveries / data.totalDeliveries) * 100}%`,
                                        height: '100%',
                                        background: 'var(--accent-danger)',
                                        borderRadius: '3px'
                                    }} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Customer Feedback */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div className="flex" style={{ gap: '0.5rem' }}>
                        <MessageCircle size={20} color="var(--accent-warning)" />
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Feedback</h3>
                    </div>
                    <div className="flex" style={{ gap: '0.25rem' }}>
                        <Star size={16} fill="#f59e0b" color="#f59e0b" />
                        <span style={{ fontWeight: 700 }}>{data.averageRating}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({data.totalRatings})</span>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {data.recentFeedback.map((feedback) => (
                        <div
                            key={feedback.id}
                            style={{
                                padding: 'clamp(0.6rem, 2vw, 0.75rem)',
                                background: 'rgba(0,0,0,0.02)',
                                borderRadius: '10px',
                                borderLeft: '3px solid var(--accent-warning)'
                            }}
                        >
                            <div className="flex space-between" style={{ marginBottom: '0.25rem' }}>
                                <div className="flex" style={{ gap: '0.15rem' }}>
                                    {renderStars(feedback.rating)}
                                </div>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{feedback.date}</span>
                            </div>
                            <p style={{ margin: 0, fontSize: 'clamp(0.8rem, 2.5vw, 0.85rem)', color: 'var(--text-main)' }}>{feedback.comment}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Badges */}
            <div className="glass-card">
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <Award size={20} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Badges</h3>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                    gap: '0.6rem'
                }}>
                    {badges.map((badge) => (
                        <div
                            key={badge.id}
                            style={{
                                padding: 'clamp(0.75rem, 2vw, 1rem)',
                                borderRadius: '12px',
                                background: badge.unlocked
                                    ? 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(236, 72, 153, 0.1))'
                                    : 'rgba(0,0,0,0.03)',
                                border: badge.unlocked ? '1px solid rgba(79, 70, 229, 0.2)' : '1px solid transparent',
                                opacity: badge.unlocked ? 1 : 0.5,
                                textAlign: 'center'
                            }}
                        >
                            <div style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)', marginBottom: '0.4rem' }}>{badge.icon}</div>
                            <p style={{
                                margin: 0,
                                fontWeight: 600,
                                fontSize: 'clamp(0.7rem, 2vw, 0.8rem)',
                                color: badge.unlocked ? 'var(--text-main)' : 'var(--text-muted)'
                            }}>
                                {badge.name}
                            </p>
                            {!badge.unlocked && (
                                <span style={{
                                    fontSize: '0.6rem',
                                    color: 'var(--text-muted)'
                                }}>
                                    🔒 Locked
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
};

export default PerformancePage;
