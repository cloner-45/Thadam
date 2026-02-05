import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, CloudRain, Wind, EyeOff, AlertTriangle, LogOut, CloudLightning, Thermometer, Droplets } from 'lucide-react';
import axios from 'axios';

const IncidentModal = ({ type, onClose, onSubmit }) => {
    const [selectedSubTypes, setSelectedSubTypes] = useState([]);
    const [subType, setSubType] = useState('');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const data = {
                reason: note,
                subType: type === 'weather' ? selectedSubTypes : subType
            };

            if (type === 'weather' && selectedSubTypes.length === 0) {
                alert("Please select at least one weather condition.");
                setLoading(false);
                return;
            }

            await axios.post('http://localhost:5000/api/driver/report', { type, data });
            onSubmit();
            onClose();
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const toggleWeatherOption = (id) => {
        if (selectedSubTypes.includes(id)) {
            setSelectedSubTypes(selectedSubTypes.filter(item => item !== id));
        } else {
            setSelectedSubTypes([...selectedSubTypes, id]);
        }
    };

    const getTitle = () => {
        if (type === 'weather') return 'Report Weather';
        if (type === 'breakdown') return 'Vehicle Breakdown';
        if (type === 'resign') return 'Resign from Route';
        return 'Incident Report';
    };

    const getIcon = () => {
        if (type === 'weather') return <CloudRain size={24} color="#3b82f6" />;
        if (type === 'breakdown') return <AlertTriangle size={24} color="#ef4444" />;
        if (type === 'resign') return <LogOut size={24} color="#64748b" />;
        return null;
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(8px)',
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
        }}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="glass-card"
                style={{
                    width: '100%',
                    maxWidth: '500px',
                    maxHeight: 'calc(100vh - 2rem)',
                    overflowY: 'auto',
                    position: 'relative'
                }}
            >
                {/* Header */}
                <div className="flex space-between" style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                    <div className="flex" style={{ gap: '10px', flexWrap: 'wrap' }}>
                        <div style={{
                            padding: '8px',
                            borderRadius: '10px',
                            background: type === 'breakdown' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                            flexShrink: 0
                        }}>
                            {getIcon()}
                        </div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: 'clamp(0.95rem, 3vw, 1.1rem)', color: 'var(--text-main)' }}>{getTitle()}</h3>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                {type === 'weather' ? 'Select active conditions' : 'Submit for oversight'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="btn-icon"
                        style={{ flexShrink: 0 }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Weather Options Grid */}
                {type === 'weather' && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))',
                        gap: 'clamp(0.5rem, 2vw, 1rem)',
                        marginBottom: '1.25rem'
                    }}>
                        {[
                            { id: 'rain', label: 'Rain', icon: <CloudRain size={20} /> },
                            { id: 'storm', label: 'Storm', icon: <CloudLightning size={20} /> },
                            { id: 'wind', label: 'Wind', icon: <Wind size={20} /> },
                            { id: 'fog', label: 'Fog', icon: <EyeOff size={20} /> },
                            { id: 'flood', label: 'Flood', icon: <Droplets size={20} /> },
                            { id: 'heat', label: 'Heat', icon: <Thermometer size={20} /> },
                        ].map(opt => {
                            const isSelected = selectedSubTypes.includes(opt.id);
                            return (
                                <button
                                    key={opt.id}
                                    onClick={() => toggleWeatherOption(opt.id)}
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '6px',
                                        padding: 'clamp(0.6rem, 2vw, 1rem)',
                                        minHeight: '70px',
                                        background: isSelected ? 'rgba(59, 130, 246, 0.15)' : '#f8fafc',
                                        border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        color: isSelected ? 'var(--primary)' : 'var(--text-muted)',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    {opt.icon}
                                    <span style={{ fontSize: '0.7rem', fontWeight: 600 }}>{opt.label}</span>
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Text Area */}
                <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                        Notes
                    </label>
                    <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder={type === 'resign' ? "Reason for leaving..." : "Describe the situation..."}
                        rows={3}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: '10px',
                            background: '#f8fafc',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-main)',
                            fontSize: '0.9rem',
                            resize: 'vertical'
                        }}
                    />
                </div>

                {/* Submit Action */}
                <button
                    className="btn-primary"
                    style={{
                        width: '100%',
                        background: type === 'breakdown' || type === 'resign' ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : undefined
                    }}
                    onClick={handleSubmit}
                    disabled={loading || (type === 'resign' && !note)}
                >
                    {loading ? 'Submitting...' : 'Submit Report'}
                </button>
            </motion.div>
        </div>
    );
};

export default IncidentModal;
