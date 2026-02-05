import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, BarChart3, ShieldCheck, Activity, Plus, X, MapPin, Package } from 'lucide-react';
import axios from 'axios';
import LogisticsManagement from './LogisticsManagement';

const AdminDashboard = () => {
    const [managers, setManagers] = useState([]);
    const [kpis, setKpis] = useState({});

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newManager, setNewManager] = useState({ name: '', email: '', password: '', lambda: 0.5 });

    const [showDriverModal, setShowDriverModal] = useState(false);
    const [newDriver, setNewDriver] = useState({ name: '', email: '', password: '', managerId: '' });

    const [viewDriversModal, setViewDriversModal] = useState(false);
    const [selectedManagerDrivers, setSelectedManagerDrivers] = useState([]);
    const [selectedManagerName, setSelectedManagerName] = useState('');

    const [viewZonesModal, setViewZonesModal] = useState(false);
    const [selectedManagerZones, setSelectedManagerZones] = useState([]);

    const [showCityModal, setShowCityModal] = useState(false);
    const [cityAssignment, setCityAssignment] = useState({ managerId: '', city: '' });

    const [showAuditModal, setShowAuditModal] = useState(false);
    const [auditLogs, setAuditLogs] = useState([]);

    const [viewRequestsModal, setViewRequestsModal] = useState(false);
    const [requests, setRequests] = useState([]);

    const [showLogisticsPage, setShowLogisticsPage] = useState(false);

    const [selectedCity, setSelectedCity] = useState('All');
    const [editingManagerId, setEditingManagerId] = useState(null);

    const API_BASE = 'http://127.0.0.1:5000';

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const managersRes = await axios.get(`${API_BASE}/api/admin/managers`);
            const kpisRes = await axios.get(`${API_BASE}/api/admin/kpis`);
            setManagers(managersRes.data || []);
            setKpis(kpisRes.data || {});
        } catch (err) { console.error(err); }
    };

    const handleCreateManager = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/api/admin/manager`, newManager);
            setShowCreateModal(false);
            setNewManager({ name: '', email: '', password: '', lambda: 0.5 });
            fetchData();
        } catch (err) { alert('Error creating manager'); }
    };

    const handleCreateDriver = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/api/admin/driver`, newDriver);
            setShowDriverModal(false);
            setNewDriver({ name: '', email: '', password: '', managerId: '' });
            alert('Driver created successfully');
            fetchData();
        } catch (err) { alert('Error creating driver'); }
    };

    const updateLambda = async (id, val) => {
        try {
            await axios.put(`${API_BASE}/api/admin/manager/${id}/lambda`, { lambda: parseFloat(val) });
            setManagers(managers.map(m => m._id === id ? { ...m, lambda: val } : m));
        } catch (err) { console.error(err); }
    };

    const handleViewDrivers = async (manager) => {
        try {
            const res = await axios.get(`${API_BASE}/api/admin/manager/${manager._id}/drivers`);
            setSelectedManagerDrivers(res.data);
            setSelectedManagerName(manager.name);
            setViewDriversModal(true);
        } catch (err) { console.error(err); }
    };

    const handleViewZones = async (manager) => {
        try {
            const res = await axios.get(`${API_BASE}/api/admin/manager/${manager._id}/zones`);
            setSelectedManagerZones(res.data);
            setSelectedManagerName(manager.name);
            setViewZonesModal(true);
        } catch (err) { console.error(err); }
    };

    const handleAssignCity = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`${API_BASE}/api/admin/manager/${cityAssignment.managerId}/city`, { city: cityAssignment.city });
            setShowCityModal(false);
            setCityAssignment({ managerId: '', city: '' });
            alert('City assigned');
            fetchData();
        } catch (err) { console.error(err); }
    };

    const handleViewAuditLogs = async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/admin/audit-logs`);
            setAuditLogs(res.data);
            setShowAuditModal(true);
        } catch (err) { console.error(err); }
    };

    const handleViewRequests = async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/admin/requests`);
            setRequests(res.data || []);
            setViewRequestsModal(true);
        } catch (err) { console.error(err); }
    };

    const handleRequestAction = async (id, action) => {
        try {
            await axios.put(`${API_BASE}/api/admin/request/${id}/${action}`, {});
            handleViewRequests();
            fetchData();
        } catch (err) { console.error(err); }
    };

    if (showLogisticsPage) {
        return <LogisticsManagement onBack={() => setShowLogisticsPage(false)} />;
    }

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <div className="flex space-between" style={{ marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: 'clamp(1.5rem, 6vw, 2rem)', fontWeight: 800 }}>System Oversight</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Admin Control Center</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>

                    <button className="btn-secondary" onClick={() => setShowLogisticsPage(true)} style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
                        <Package size={16} /> Logistics
                    </button>
                    <button className="btn-primary" onClick={() => setShowCreateModal(true)} style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
                        <Plus size={16} /> Manager
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '3rem' }}>
                {[
                    { label: 'Avg Delivery', value: `${kpis.avgDeliveryTime || 0}m`, icon: <BarChart3 color="#3b82f6" />, bg: 'rgba(59, 130, 246, 0.1)' },
                    { label: 'Fairness Var', value: kpis.fairnessScoreVariance || 0, icon: <Activity color="#10b981" />, bg: 'rgba(16, 185, 129, 0.1)' },
                    { label: 'Retention', value: `${kpis.driverRetentionRate || 0}%`, icon: <Users color="#ec4899" />, bg: 'rgba(236, 72, 153, 0.1)' }
                ].map((kpi, i) => (
                    <div key={i} className="glass-card flex" style={{ gap: '1rem', padding: '1.25rem' }}>
                        <div style={{ background: kpi.bg, padding: '10px', borderRadius: '10px' }}>{kpi.icon}</div>
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>{kpi.label}</p>
                            <h3 style={{ margin: 0, fontSize: '1.4rem' }}>{kpi.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Distribution */}
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem' }}>Fleet Distribution</h2>
                <select value={selectedCity} onChange={e => setSelectedCity(e.target.value)} style={{ width: 'auto', padding: '0.5rem 1rem' }}>
                    <option value="All">All Regions</option>
                    {[...new Set(managers.map(m => m.city || 'unassigned'))].sort().map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {managers.filter(m => selectedCity === 'All' || m.city === selectedCity).map(m => (
                    <motion.div key={m._id} className="glass-card" style={{ padding: '1.5rem' }}>
                        <div className="flex space-between" style={{ marginBottom: '1.5rem' }}>
                            <div className="flex" style={{ gap: '0.75rem' }}>
                                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '8px', borderRadius: '8px' }}><MapPin size={20} color="#3b82f6" /></div>
                                <div>
                                    <h4 style={{ margin: 0, fontSize: '1rem' }}>{m.name}</h4>
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.city || 'Unassigned'}</p>
                                </div>
                            </div>
                            <span className="badge badge-green" style={{ fontSize: '0.6rem' }}>Active</span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', marginBottom: '1.25rem' }}>
                            <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px', textAlign: 'center' }}>
                                <span style={{ display: 'block', fontWeight: 800, fontSize: '1rem' }}>{m.stats?.drivers || 0}</span>
                                <span style={{ fontSize: '0.65rem', color: '#64748b' }}>Drivers</span>
                            </div>
                            <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px', textAlign: 'center' }}>
                                <span style={{ display: 'block', fontWeight: 800, fontSize: '1rem' }}>{m.stats?.zones || 0}</span>
                                <span style={{ fontSize: '0.65rem', color: '#64748b' }}>Zones</span>
                            </div>
                            <div style={{ padding: '10px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '8px', textAlign: 'center' }}>
                                <span style={{ display: 'block', fontWeight: 800, fontSize: '1rem', color: 'var(--accent-success)' }}>{m.stats?.deliveredPackages || 0}</span>
                                <span style={{ fontSize: '0.65rem', color: 'var(--accent-success)' }}>Drops</span>
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div className="flex space-between" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                                <span>Efficiency</span>
                                <span style={{ color: 'var(--primary)', fontWeight: 700 }}>λ {parseFloat(m.lambda || 0.5).toFixed(2)}</span>
                                <span>Fairness</span>
                            </div>
                            <input
                                type="range"
                                min="0.60"
                                max="1"
                                step="0.01"
                                value={Math.max(m.lambda || 0.6, 0.6)}
                                onChange={(e) => updateLambda(m._id, e.target.value)}
                                style={{ width: '100%', cursor: 'pointer' }}
                            />
                        </div>

                        <div className="flex" style={{ gap: '0.5rem' }}>
                            <button className="btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.75rem' }} onClick={() => handleViewDrivers(m)}>Drivers</button>
                            <button className="btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.75rem' }} onClick={() => handleViewZones(m)}>Zones</button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Modals are bulky, ensuring they use 90% width on mobile */}
            {showCreateModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '1rem' }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '1.5rem' }}>
                        <div className="flex space-between" style={{ marginBottom: '1.5rem' }}><h3>New Manager</h3><X onClick={() => setShowCreateModal(false)} style={{ cursor: 'pointer' }} /></div>
                        <form onSubmit={handleCreateManager} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <input placeholder="Name" value={newManager.name} onChange={e => setNewManager({ ...newManager, name: e.target.value })} required />
                            <input type="email" placeholder="Email" value={newManager.email} onChange={e => setNewManager({ ...newManager, email: e.target.value })} required />
                            <input type="password" placeholder="Password" value={newManager.password} onChange={e => setNewManager({ ...newManager, password: e.target.value })} required />
                            <button type="submit" className="btn-primary">Create Account</button>
                        </form>
                    </div>
                </div>
            )}



            {/* View Drivers Modal */}
            {viewDriversModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '1rem' }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '500px', maxHeight: '80vh', overflowY: 'auto' }}>
                        <div className="flex space-between" style={{ marginBottom: '1.5rem' }}>
                            <h3>Drivers under {selectedManagerName}</h3>
                            <X onClick={() => setViewDriversModal(false)} style={{ cursor: 'pointer' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {selectedManagerDrivers.length > 0 ? selectedManagerDrivers.map(driver => (
                                <div key={driver._id} style={{ padding: '1rem', background: 'rgba(0,0,0,0.02)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                                    <div className="flex space-between" style={{ marginBottom: '0.5rem' }}>
                                        <div>
                                            <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{driver.name}</h4>
                                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{driver.email}</p>
                                        </div>
                                        <span className={`badge ${driver.status === 'available' ? 'badge-green' : 'badge-blue'}`} style={{ fontSize: '0.6rem' }}>
                                            {driver.status || 'Active'}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        <span>B: {(driver.metrics?.burdenRatio ?? 0).toFixed(2)}</span>
                                        <span>FS: {(driver.metrics?.fairnessScore ?? 0).toFixed(0)}</span>
                                    </div>
                                </div>
                            )) : (
                                <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No drivers assigned to this manager.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* View Zones Modal */}
            {viewZonesModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '1rem' }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '500px', maxHeight: '80vh', overflowY: 'auto' }}>
                        <div className="flex space-between" style={{ marginBottom: '1.5rem' }}>
                            <h3>Zones under {selectedManagerName}</h3>
                            <X onClick={() => setViewZonesModal(false)} style={{ cursor: 'pointer' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {selectedManagerZones.length > 0 ? selectedManagerZones.map(zone => (
                                <div key={zone._id} style={{ padding: '1rem', background: 'rgba(0,0,0,0.02)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                                    <div className="flex space-between">
                                        <div>
                                            <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{zone.name}</h4>
                                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{zone.city}</p>
                                        </div>
                                        <span className="badge badge-blue" style={{ fontSize: '0.6rem' }}>Active</span>
                                    </div>
                                </div>
                            )) : (
                                <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No zones assigned to this manager.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
