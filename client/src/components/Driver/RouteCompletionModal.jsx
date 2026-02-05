import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

const RouteCompletionModal = ({ isOpen, onSubmit }) => {
    const [rating, setRating] = useState(5);
    const [delayReason, setDelayReason] = useState('None');
    const [delayTime, setDelayTime] = useState(0);

    if (!isOpen) return null;

    const handleSubmit = async () => {
        await onSubmit({ rating, delayReason, delayTime: parseInt(delayTime) });
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
        }}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-card"
                style={{
                    width: '100%',
                    maxWidth: '400px',
                    maxHeight: 'calc(100vh - 2rem)',
                    overflowY: 'auto',
                    padding: 'clamp(1.25rem, 4vw, 2rem)',
                    background: '#1e293b'
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <CheckCircle size={48} color="#10b981" style={{ marginBottom: '1rem' }} />
                    <h2 style={{ color: 'white', marginBottom: '0.5rem' }}>Route Completed!</h2>
                    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Just a few quick questions.</p>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                        How was the route?
                    </label>
                    <div className="flex" style={{ gap: 'clamp(6px, 2vw, 10px)', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {[1, 2, 3, 4, 5].map(num => (
                            <button
                                key={num}
                                onClick={() => setRating(num)}
                                style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: '50%',
                                    border: rating === num ? '2px solid var(--primary)' : '1px solid #475569',
                                    background: rating === num ? 'var(--primary)' : 'transparent',
                                    color: 'white',
                                    fontSize: '1rem',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                }}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                        Any significant delays?
                    </label>
                    <select
                        value={delayReason}
                        onChange={(e) => setDelayReason(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: '#334155',
                            border: '1px solid #475569',
                            color: 'white',
                            borderRadius: '8px',
                            fontSize: '0.95rem'
                        }}
                    >
                        <option value="None">No Delays</option>
                        <option value="Traffic">Heavy Traffic</option>
                        <option value="Weather">Bad Weather</option>
                        <option value="Bike">Vehicle Issue</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                {delayReason !== 'None' && (
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                            Time lost (minutes)?
                        </label>
                        <input
                            type="number"
                            value={delayTime}
                            onChange={(e) => setDelayTime(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: '#334155',
                                border: '1px solid #475569',
                                color: 'white',
                                borderRadius: '8px',
                                fontSize: '0.95rem'
                            }}
                        />
                    </div>
                )}

                <button
                    onClick={handleSubmit}
                    className="btn-primary"
                    style={{ width: '100%' }}
                >
                    Submit & Finish
                </button>
            </motion.div>
        </div>
    );
};

export default RouteCompletionModal;
