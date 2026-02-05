import React from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, Circle } from 'lucide-react';
import axios from 'axios';
import { useAlert } from '../../context/AlertContext';

const ShiftSelector = ({ shifts, setShifts }) => {
    const { showAlert } = useAlert();

    const getShiftLabel = (slot) => {
        const [startTime] = slot.split(' - ');
        const [hours] = startTime.split(':').map(Number);

        if (hours >= 5 && hours < 12) return 'Morning';
        if (hours >= 12 && hours < 17) return 'Afternoon';
        return 'Evening';
    };

    const handleToggle = async (slot) => {
        const now = new Date();
        const [startTime] = slot.split(' - ');
        const [hours, minutes] = startTime.split(':').map(Number);
        const shiftStart = new Date();
        shiftStart.setHours(hours, minutes, 0, 0);

        const diffMinutes = (shiftStart - now) / (1000 * 60);

        if (diffMinutes < 30 && diffMinutes > -480) {
            showAlert("Shift is locked! Cannot change within 30 mins of start.", 'error');
            return;
        }

        try {
            const res = await axios.post('http://localhost:5000/api/driver/shifts/select', { slot });
            setShifts(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Today's Shifts</h3>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                gap: 'clamp(0.5rem, 2vw, 1rem)'
            }}>
                {shifts.map((shift, i) => (
                    <motion.button
                        key={i}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleToggle(shift.slot)}
                        className="glass-card"
                        style={{
                            cursor: 'pointer',
                            border: shift.selected ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                            background: shift.selected ? 'rgba(79, 70, 229, 0.1)' : 'white',
                            padding: 'clamp(0.75rem, 3vw, 1.25rem)',
                            textAlign: 'center',
                            borderRadius: '12px',
                            position: 'relative',
                            overflow: 'hidden',
                            minHeight: '100px'
                        }}
                    >
                        {/* Top indicator */}
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '3px',
                            background: shift.selected ? 'var(--primary)' : 'transparent'
                        }} />

                        {/* Header */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '0.5rem'
                        }}>
                            <Clock
                                size={16}
                                color={shift.selected ? 'var(--primary)' : '#64748b'}
                            />
                            {shift.selected ?
                                <CheckCircle size={16} color="var(--primary)" fill="var(--primary)" /> :
                                <Circle size={16} color="#cbd5e1" />
                            }
                        </div>

                        {/* Time */}
                        <p style={{
                            fontWeight: 700,
                            fontSize: 'clamp(0.85rem, 3vw, 1.1rem)',
                            margin: '0.5rem 0',
                            color: shift.selected ? 'var(--primary)' : 'var(--text-main)',
                            lineHeight: 1.2
                        }}>
                            {shift.slot}
                        </p>

                        {/* Label */}
                        <span style={{
                            fontSize: '0.65rem',
                            color: shift.selected ? 'var(--primary)' : 'var(--text-muted)',
                            fontWeight: 600,
                            textTransform: 'uppercase'
                        }}>
                            {shift.selected ? 'Selected' : getShiftLabel(shift.slot)}
                        </span>
                    </motion.button>
                ))}
            </div>
        </div>
    );
};

export default ShiftSelector;
