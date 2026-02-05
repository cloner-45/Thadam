import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react';

const CustomAlert = ({ isOpen, onClose, message, type = 'info' }) => {
    React.useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isOpen, onClose]);

    const getIcon = () => {
        switch (type) {
            case 'success': return <CheckCircle size={20} color="#10b981" />;
            case 'error': return <AlertTriangle size={20} color="#ef4444" />;
            default: return <Info size={20} color="#3b82f6" />;
        }
    };

    const getBorderColor = () => {
        switch (type) {
            case 'success': return '#10b981';
            case 'error': return '#ef4444';
            default: return '#3b82f6';
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div style={{
                    position: 'fixed',
                    top: 'clamp(12px, 3vw, 20px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 2000,
                    width: 'calc(100% - 2rem)',
                    maxWidth: '400px',
                    pointerEvents: 'none'
                }}>
                    <motion.div
                        initial={{ opacity: 0, y: -50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="glass-card"
                        style={{
                            pointerEvents: 'auto',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: 'clamp(12px, 3vw, 16px) clamp(14px, 3vw, 20px)',
                            background: 'rgba(23, 23, 23, 0.95)',
                            border: `1px solid ${getBorderColor()}`,
                            boxShadow: '0 10px 40px -10px rgba(0,0,0,0.5)',
                            borderRadius: '12px',
                        }}
                    >
                        <div style={{ flexShrink: 0 }}>
                            {getIcon()}
                        </div>
                        <div style={{ flexGrow: 1, minWidth: 0 }}>
                            <p style={{
                                margin: 0,
                                color: '#fff',
                                fontSize: 'clamp(0.85rem, 2.5vw, 0.95rem)',
                                fontWeight: 500,
                                wordBreak: 'break-word'
                            }}>
                                {message}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'rgba(255,255,255,0.5)',
                                cursor: 'pointer',
                                padding: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                minWidth: '36px',
                                minHeight: '36px',
                                flexShrink: 0
                            }}
                        >
                            <X size={16} />
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CustomAlert;
