import React, { useState } from 'react';
import { X } from 'lucide-react';
import { motion } from 'framer-motion';

const ParkingFeedbackModal = ({ isOpen, onClose, onSubmit, stopAddress }) => {
    const [difficulty, setDifficulty] = useState(0);

    if (!isOpen) return null;

    const handleSubmit = () => {
        onSubmit({ difficulty });
        setDifficulty(0);
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(5px)',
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
                    padding: 'clamp(1rem, 4vw, 1.5rem)'
                }}
            >
                <div className="flex space-between" style={{ marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0 }}>Rate Delivery</h3>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minWidth: '44px',
                            minHeight: '44px'
                        }}
                    >
                        <X size={20} />
                    </button>
                </div>

                <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: 'clamp(0.85rem, 2.5vw, 0.95rem)' }}>
                    How was parking at <b>{stopAddress}</b>?
                </p>

                <div className="flex" style={{ justifyContent: 'center', gap: 'clamp(8px, 2vw, 12px)', marginBottom: '1.5rem' }}>
                    {[1, 2, 3, 4, 5].map((level) => (
                        <button
                            key={level}
                            onClick={() => setDifficulty(level)}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: difficulty >= level ? '#FFD700' : 'var(--text-muted)',
                                fontSize: 'clamp(1.5rem, 6vw, 2rem)',
                                cursor: 'pointer',
                                padding: '8px',
                                minWidth: '44px',
                                minHeight: '44px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            {difficulty >= level ? '★' : '☆'}
                        </button>
                    ))}
                </div>

                <button
                    className="btn-primary"
                    style={{ width: '100%' }}
                    disabled={difficulty === 0}
                    onClick={handleSubmit}
                >
                    Submit & Complete
                </button>
            </motion.div>
        </div>
    );
};

export default ParkingFeedbackModal;
