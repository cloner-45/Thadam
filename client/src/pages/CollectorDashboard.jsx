import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, MapPin, Truck, Plus, X, Activity } from 'lucide-react';
import axios from 'axios';
import { useAlert } from '../context/AlertContext';

const API_BASE = `http://${window.location.hostname}:5000`;

const CollectorDashboard = () => {
    const [lots, setLots] = useState([]);
    const [zones, setZones] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const { showAlert } = useAlert();
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newLot, setNewLot] = useState({
        zoneId: '',
        stopsCount: 5,
        estimatedEffort: 40,
        burdenScore: 20
    });

    const [analytics, setAnalytics] = useState(null);
    const [globalLambda, setGlobalLambda] = useState(0.5);

    const fetchData = async () => {
        try {
            const [zonesRes, driversRes, statsRes] = await Promise.all([
                axios.get(`${API_BASE}/api/collector/zones`),
                axios.get(`${API_BASE}/api/collector/drivers`),
                axios.get(`${API_BASE}/api/collector/dashboard-stats`)
            ]);

            setZones(zonesRes.data);
            setDrivers(driversRes.data);
            setAnalytics(statsRes.data);
            if (statsRes.data?.globalLambda) setGlobalLambda(statsRes.data.globalLambda);
        } catch (err) {
            console.error('Error fetching collector data:', err);
        } finally {
            setLoading(false);
        }
    };

    const updateGlobalLambda = async (val) => {
        try {
            const v = parseFloat(val);
            setGlobalLambda(v);
            await axios.put(`${API_BASE}/api/collector/global-lambda`, { lambda: v });
            fetchData();
        } catch (err) { console.error(err); }
    };

    const updateZoneLambda = async (zoneId, val) => {
        try {
            const v = parseFloat(val);
            await axios.put(`${API_BASE}/api/collector/zone/${zoneId}/lambda`, { lambda: v });
            fetchData();
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleCreateLot = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/api/collector/lots`, newLot);
            setShowCreateModal(false);
            setNewLot({
                zoneId: '',
                stopsCount: 5,
                estimatedEffort: 40,
                burdenScore: 20
            });
            showAlert('Lot dispatched to Manager!', 'success');
            fetchData();
        } catch (err) {
            showAlert('Error creating lot', 'error');
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="container"
            style={{ paddingBottom: '4rem' }}
        >
            {/* Header */}
            <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: 'clamp(1.25rem, 5vw, 1.5rem)' }}>
                            <Truck size={24} color="var(--primary)" />
                            Collector Hub
                        </h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0.25rem 0 0 0' }}>Regional Load Balancing</p>
                    </div>
                    <button className="btn-primary flex" style={{ gap: '0.5rem' }} onClick={() => setShowCreateModal(true)}>
                        <Plus size={16} /> New Lot
                    </button>
                </div>
            </div>

            {/* Global Lambda Control */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>GLOBAL λ</p>
                        <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', margin: 0 }}>{globalLambda.toFixed(2)}</p>
                    </div>
                    <input
                        type="range" min="0" max="1" step="0.01"
                        value={globalLambda}
                        onChange={(e) => updateGlobalLambda(e.target.value)}
                        style={{ flex: 1, minWidth: '100px', maxWidth: '200px' }}
                    />
                </div>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '0.75rem',
                marginBottom: '1.5rem'
            }}>
                <div className="glass-card" style={{ textAlign: 'center', padding: 'clamp(0.75rem, 2vw, 1rem)' }}>
                    <h2 style={{ margin: 0, fontSize: 'clamp(1.25rem, 4vw, 1.5rem)' }}>{analytics?.zones?.length || 0}</h2>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: 0 }}>ZONES</p>
                </div>
                <div className="glass-card" style={{ textAlign: 'center', padding: 'clamp(0.75rem, 2vw, 1rem)' }}>
                    <h2 style={{ margin: 0, fontSize: 'clamp(1.25rem, 4vw, 1.5rem)', color: 'var(--accent-success)' }}>
                        {(analytics?.zones?.reduce((acc, z) => acc + parseFloat(z.fairnessScore), 0) / (analytics?.zones?.length || 1)).toFixed(0)}
                    </h2>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: 0 }}>AVG FS</p>
                </div>
                <div className="glass-card" style={{ textAlign: 'center', padding: 'clamp(0.75rem, 2vw, 1rem)' }}>
                    <h2 style={{ margin: 0, fontSize: 'clamp(1.25rem, 4vw, 1.5rem)', color: 'var(--primary)' }}>{drivers.length}</h2>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: 0 }}>STAFF</p>
                </div>
                <div className="glass-card" style={{ textAlign: 'center', padding: 'clamp(0.75rem, 2vw, 1rem)' }}>
                    <h2 style={{ margin: 0, fontSize: 'clamp(1.25rem, 4vw, 1.5rem)', color: '#3b82f6' }}>LIVE</h2>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: 0 }}>STATUS</p>
                </div>
            </div>

            {/* Zones */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <MapPin size={20} color="#3b82f6" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Regional Zones</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {analytics?.zones?.map(zone => (
                        <div key={zone.zoneId} style={{
                            padding: 'clamp(0.75rem, 2vw, 1rem)',
                            background: 'rgba(0,0,0,0.02)',
                            borderRadius: '12px',
                            border: zone.burdenRatio > 1.2 ? '1px solid var(--accent-warning)' : '1px solid var(--border-color)'
                        }}>
                            <div className="flex space-between" style={{ marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                                <div>
                                    <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{zone.name}</h4>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>Mgr: {zone.manager}</p>
                                </div>
                                <span className="badge badge-blue" style={{ fontSize: '0.6rem' }}>{zone.driverCount} Staff</span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                <div style={{ background: 'rgba(0,0,0,0.03)', padding: '0.5rem', borderRadius: '8px', textAlign: 'center' }}>
                                    <p style={{ fontSize: '0.55rem', color: 'var(--text-muted)', margin: 0 }}>BURDEN</p>
                                    <p style={{ margin: 0, fontWeight: 700, color: zone.burdenRatio > 1.2 ? 'var(--accent-warning)' : 'var(--text-main)' }}>{zone.burdenRatio}</p>
                                </div>
                                <div style={{ background: 'rgba(0,0,0,0.03)', padding: '0.5rem', borderRadius: '8px', textAlign: 'center' }}>
                                    <p style={{ fontSize: '0.55rem', color: 'var(--text-muted)', margin: 0 }}>FS</p>
                                    <p style={{ margin: 0, fontWeight: 700, color: 'var(--accent-success)' }}>{zone.fairnessScore}</p>
                                </div>
                            </div>

                            {/* Zone Lambda */}
                            <div>
                                <div className="flex space-between" style={{ fontSize: '0.65rem', marginBottom: '0.25rem' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Zone λ</span>
                                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{zone.lambda.toFixed(2)}</span>
                                </div>
                                <input
                                    type="range" min="0" max="1" step="0.01"
                                    value={zone.lambda}
                                    onChange={(e) => updateZoneLambda(zone.zoneId, e.target.value)}
                                    style={{ width: '100%' }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Empty State */}
            <div className="glass-card" style={{ textAlign: 'center', padding: 'clamp(2rem, 5vw, 3rem)' }}>
                <Package size={48} style={{ color: 'var(--primary)', marginBottom: '1rem', opacity: 0.2 }} />
                <h3 style={{ color: 'var(--text-muted)', fontWeight: 400, margin: 0 }}>Awaiting Dispatch</h3>
                <p style={{ maxWidth: '300px', margin: '0.75rem auto', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Create a new lot to initialize workloads.
                </p>
                <button className="btn-primary" onClick={() => setShowCreateModal(true)}>Create Lot</button>
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0,0,0,0.85)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000,
                    padding: '1rem',
                    backdropFilter: 'blur(8px)'
                }}>
                    <motion.div
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="glass-card"
                        style={{
                            width: '100%',
                            maxWidth: '400px',
                            maxHeight: 'calc(100vh - 2rem)',
                            overflowY: 'auto',
                            border: '1px solid var(--primary)'
                        }}
                    >
                        <div className="flex space-between" style={{ marginBottom: '1.25rem' }}>
                            <h3 style={{ margin: 0 }}>Create Dispatch Lot</h3>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', minWidth: '44px', minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateLot}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>Target Zone</label>
                                    <select
                                        required
                                        style={{ width: '100%', padding: '0.75rem', fontSize: '0.9rem' }}
                                        value={newLot.zoneId}
                                        onChange={e => setNewLot({ ...newLot, zoneId: e.target.value })}
                                    >
                                        <option value="" disabled>Choose zone...</option>
                                        {zones.map(z => (
                                            <option key={z._id} value={z._id}>{z.name} ({z.city})</option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    <div>
                                        <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>Stops</label>
                                        <input
                                            type="number"
                                            min="1"
                                            required
                                            value={newLot.stopsCount}
                                            onChange={e => setNewLot({ ...newLot, stopsCount: parseInt(e.target.value) })}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>Effort (min)</label>
                                        <input
                                            type="number"
                                            min="10"
                                            required
                                            value={newLot.estimatedEffort}
                                            onChange={e => setNewLot({ ...newLot, estimatedEffort: parseInt(e.target.value) })}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>Burden Score</label>
                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        value={newLot.burdenScore}
                                        onChange={e => setNewLot({ ...newLot, burdenScore: parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1.5rem' }}>
                                Dispatch to Manager
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
};

export default CollectorDashboard;
