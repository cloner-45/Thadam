import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sliders, MapPin, Clock, Check, X } from 'lucide-react';
import axios from 'axios';
import DriverNavTabs from '../../components/Driver/DriverNavTabs';

const zones = [
    { id: 'downtown', name: 'Downtown', type: 'urban' },
    { id: 'suburbs', name: 'Suburbs', type: 'suburban' },
    { id: 'industrial', name: 'Industrial Area', type: 'industrial' },
    { id: 'airport', name: 'Airport Zone', type: 'special' },
    { id: 'highway', name: 'Highway Routes', type: 'highway' },
    { id: 'residential', name: 'Residential', type: 'suburban' }
];

const AutonomyPage = () => {
    const [burdenTarget, setBurdenTarget] = useState(1.0);
    const [preferredZones, setPreferredZones] = useState([]);
    const [avoidedZones, setAvoidedZones] = useState([]);
    const [shiftPreference, setShiftPreference] = useState('balanced');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        fetchPreferences();
    }, []);

    const fetchPreferences = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/driver/preferences');
            if (res.data) {
                setBurdenTarget(res.data.burdenTarget || 1.0);
                setPreferredZones(res.data.preferredZones || []);
                setAvoidedZones(res.data.avoidedZones || []);
                setShiftPreference(res.data.shiftPreference || 'balanced');
            }
        } catch (err) {
            console.error('Error fetching preferences:', err);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await axios.post('http://localhost:5000/api/driver/preferences', {
                burdenTarget,
                preferredZones,
                avoidedZones,
                shiftPreference
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (err) {
            console.error('Error saving preferences:', err);
        } finally {
            setSaving(false);
        }
    };

    const toggleZone = (zoneId, type) => {
        if (type === 'preferred') {
            if (preferredZones.includes(zoneId)) {
                setPreferredZones(prev => prev.filter(z => z !== zoneId));
            } else {
                setPreferredZones(prev => [...prev, zoneId]);
                setAvoidedZones(prev => prev.filter(z => z !== zoneId));
            }
        } else {
            if (avoidedZones.includes(zoneId)) {
                setAvoidedZones(prev => prev.filter(z => z !== zoneId));
            } else {
                setAvoidedZones(prev => [...prev, zoneId]);
                setPreferredZones(prev => prev.filter(z => z !== zoneId));
            }
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="container"
            style={{ paddingBottom: '6rem', minHeight: '100vh' }}
        >
            <DriverNavTabs />

            <h2 style={{
                fontSize: 'clamp(1.4rem, 5vw, 1.8rem)',
                marginBottom: '1.5rem',
                background: 'linear-gradient(to right, var(--primary), #ec4899)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
            }}>
                Autonomy & Preferences
            </h2>

            {/* Burden Target Slider */}
            <motion.div
                className="glass-card"
                style={{ marginBottom: '1.5rem', padding: '1.25rem' }}
            >
                <div className="flex" style={{ gap: '0.6rem', marginBottom: '0.75rem' }}>
                    <Sliders size={20} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Workload Target</h3>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                    Adjust your preferred workload intensity.
                </p>

                <div style={{ padding: '0 0.25rem' }}>
                    <input
                        type="range"
                        min="0.5"
                        max="1.5"
                        step="0.05"
                        value={burdenTarget}
                        onChange={(e) => setBurdenTarget(parseFloat(e.target.value))}
                        style={{
                            width: '100%',
                            height: '6px',
                            borderRadius: '4px',
                            background: `linear-gradient(to right, var(--accent-warning), var(--accent-success), var(--accent-danger))`,
                            appearance: 'none',
                            cursor: 'pointer'
                        }}
                    />
                    <div className="flex space-between" style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span>Light</span>
                        <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem' }}>{burdenTarget.toFixed(2)}</span>
                        <span>Heavy</span>
                    </div>
                </div>
            </motion.div>

            {/* Zone Preferences */}
            <motion.div
                className="glass-card"
                style={{ marginBottom: '1.5rem', padding: '1.25rem' }}
            >
                <div className="flex" style={{ gap: '0.6rem', marginBottom: '1rem' }}>
                    <MapPin size={20} color="var(--accent-success)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Preferred Zones</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
                    {zones.map((zone) => {
                        const isPreferred = preferredZones.includes(zone.id);
                        const isAvoided = avoidedZones.includes(zone.id);

                        return (
                            <div
                                key={zone.id}
                                style={{
                                    padding: '0.75rem',
                                    borderRadius: '12px',
                                    background: isPreferred ? 'rgba(16, 185, 129, 0.1)' : isAvoided ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0,0,0,0.03)',
                                    border: `1px solid ${isPreferred ? 'var(--accent-success)' : isAvoided ? 'var(--accent-danger)' : 'transparent'}`,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '0.5rem'
                                }}
                            >
                                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{zone.name}</span>
                                <div style={{ display: 'flex', gap: '0.4rem' }}>
                                    <button
                                        onClick={() => toggleZone(zone.id, 'preferred')}
                                        style={{ flex: 1, padding: '0.3rem', borderRadius: '6px', border: 'none', background: isPreferred ? 'var(--accent-success)' : '#eee', color: isPreferred ? 'white' : '#666', fontSize: '0.65rem', cursor: 'pointer' }}
                                    >
                                        Prefer
                                    </button>
                                    <button
                                        onClick={() => toggleZone(zone.id, 'avoided')}
                                        style={{ flex: 1, padding: '0.3rem', borderRadius: '6px', border: 'none', background: isAvoided ? 'var(--accent-danger)' : '#eee', color: isAvoided ? 'white' : '#666', fontSize: '0.65rem', cursor: 'pointer' }}
                                    >
                                        Avoid
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </motion.div>

            {/* Shift Flexibility */}
            <motion.div
                className="glass-card"
                style={{ marginBottom: '1.5rem', padding: '1.25rem' }}
            >
                <div className="flex" style={{ gap: '0.6rem', marginBottom: '1rem' }}>
                    <Clock size={20} color="var(--accent-warning)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Shift Flexibility</h3>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {['light', 'balanced', 'heavy'].map((pref) => (
                        <button
                            key={pref}
                            onClick={() => setShiftPreference(pref)}
                            style={{
                                flex: '1',
                                minWidth: '80px',
                                padding: '0.75rem 0.5rem',
                                borderRadius: '10px',
                                border: '2px solid',
                                borderColor: shiftPreference === pref ? 'var(--primary)' : 'transparent',
                                background: shiftPreference === pref ? 'var(--primary-light)' : '#f3f4f6',
                                color: shiftPreference === pref ? 'var(--primary)' : '#666',
                                fontWeight: 600,
                                textTransform: 'capitalize',
                                fontSize: '0.85rem',
                                cursor: 'pointer'
                            }}
                        >
                            {pref}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Save Button */}
            <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={saving}
                className="btn-primary"
                style={{
                    width: '100%',
                    padding: '1rem',
                    background: saved ? 'var(--accent-success)' : undefined,
                    transition: 'all 0.3s'
                }}
            >
                {saving ? 'Saving...' : saved ? '✓ Settings Saved' : 'Save Preferences'}
            </motion.button>
        </motion.div>
    );
};

export default AutonomyPage;
