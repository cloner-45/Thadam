import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Car, History, Gift, AlertCircle, Calendar } from 'lucide-react';
import axios from 'axios';
import DriverNavTabs from '../../components/Driver/DriverNavTabs';

const VehicleFairnessPage = () => {
    const [data, setData] = useState({
        currentVehicle: null,
        vehicleHealthIndex: 100,
        maintenanceStatus: 'good',
        nextServiceDate: null,
        assignmentHistory: [],
        fairnessBonus: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/driver/vehicle');
            setData(res.data);
        } catch (err) {
            setData({
                currentVehicle: {
                    id: 'V-2847',
                    model: 'Tata Ace',
                    licensePlate: 'TN 09 AB 2847',
                    type: 'Mini Truck'
                },
                vehicleHealthIndex: 78,
                maintenanceStatus: 'fair',
                nextServiceDate: '2026-02-15',
                issues: ['Brake pads wearing', 'AC needs service'],
                assignmentHistory: [
                    { id: 1, vehicleId: 'V-2847', model: 'Tata Ace', date: '2026-02-04', vhi: 78, fairnessScore: 92 },
                    { id: 2, vehicleId: 'V-1923', model: 'Mahindra Bolero', date: '2026-02-03', vhi: 92, fairnessScore: 96 },
                    { id: 3, vehicleId: 'V-3102', model: 'Tata Ace Gold', date: '2026-02-02', vhi: 65, fairnessScore: 88 },
                    { id: 4, vehicleId: 'V-2847', model: 'Tata Ace', date: '2026-02-01', vhi: 82, fairnessScore: 94 }
                ],
                fairnessBonus: 150
            });
        } finally {
            setLoading(false);
        }
    };

    const getHealthColor = (vhi) => {
        if (vhi >= 85) return 'var(--accent-success)';
        if (vhi >= 60) return 'var(--accent-warning)';
        return 'var(--accent-danger)';
    };

    const getStatusBadge = (status) => {
        const configs = {
            good: { bg: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-success)', label: 'Good' },
            fair: { bg: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-warning)', label: 'Fair' },
            poor: { bg: 'rgba(239, 68, 68, 0.15)', color: 'var(--accent-danger)', label: 'Needs Attention' }
        };
        return configs[status] || configs.good;
    };

    if (loading) {
        return (
            <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
            </div>
        );
    }

    const statusConfig = getStatusBadge(data.maintenanceStatus);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="container"
            style={{ paddingBottom: '4rem' }}
        >
            <DriverNavTabs />

            <h2 style={{ marginBottom: '1.5rem' }}>
                Vehicle Fairness
            </h2>

            {/* Vehicle Health */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div className="flex" style={{ gap: '0.5rem' }}>
                        <Car size={20} color="var(--primary)" />
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Vehicle Health</h3>
                    </div>
                    <div className="badge" style={{ background: statusConfig.bg, color: statusConfig.color }}>
                        {statusConfig.label}
                    </div>
                </div>

                {/* Current Vehicle */}
                {data.currentVehicle && (
                    <div style={{
                        padding: 'clamp(0.75rem, 2vw, 1rem)',
                        background: 'rgba(79, 70, 229, 0.05)',
                        borderRadius: '12px',
                        marginBottom: '1rem'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <div>
                                <p style={{ margin: 0, fontWeight: 600 }}>{data.currentVehicle.model}</p>
                                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {data.currentVehicle.licensePlate}
                                </p>
                            </div>
                            <div style={{
                                textAlign: 'center',
                                padding: '0.4rem 0.75rem',
                                background: `${getHealthColor(data.vehicleHealthIndex)}20`,
                                borderRadius: '10px'
                            }}>
                                <span style={{
                                    fontSize: 'clamp(1.1rem, 4vw, 1.3rem)',
                                    fontWeight: 700,
                                    color: getHealthColor(data.vehicleHealthIndex)
                                }}>
                                    {data.vehicleHealthIndex}
                                </span>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>/100</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Health Bar */}
                <div style={{ marginBottom: '1rem' }}>
                    <div style={{
                        height: '10px',
                        background: '#e2e8f0',
                        borderRadius: '5px',
                        overflow: 'hidden'
                    }}>
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${data.vehicleHealthIndex}%` }}
                            transition={{ duration: 0.8 }}
                            style={{
                                height: '100%',
                                background: `linear-gradient(to right, ${getHealthColor(data.vehicleHealthIndex)}, ${getHealthColor(data.vehicleHealthIndex)}cc)`,
                                borderRadius: '5px'
                            }}
                        />
                    </div>
                </div>

                {/* Issues */}
                {data.issues && data.issues.length > 0 && (
                    <div style={{
                        padding: '0.6rem',
                        background: 'rgba(245, 158, 11, 0.1)',
                        borderRadius: '10px'
                    }}>
                        <div className="flex" style={{ gap: '0.5rem', marginBottom: '0.4rem' }}>
                            <AlertCircle size={14} color="var(--accent-warning)" />
                            <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Known Issues</span>
                        </div>
                        <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                            {data.issues.map((issue, i) => (
                                <li key={i} style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{issue}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Next Service */}
                {data.nextServiceDate && (
                    <div className="flex" style={{ gap: '0.5rem', marginTop: '1rem', color: 'var(--text-muted)' }}>
                        <Calendar size={14} />
                        <span style={{ fontSize: '0.8rem' }}>Next service: {data.nextServiceDate}</span>
                    </div>
                )}
            </div>

            {/* Fairness Bonus */}
            {data.fairnessBonus > 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card"
                    style={{
                        marginBottom: '1.5rem',
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.05))',
                        borderLeft: '4px solid var(--accent-success)'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '10px',
                                background: 'rgba(16, 185, 129, 0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <Gift size={20} color="var(--accent-success)" />
                            </div>
                            <div>
                                <h4 style={{ margin: 0, color: 'var(--accent-success)', fontSize: '0.9rem' }}>Fairness Bonus</h4>
                                <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Extra for low-VHI vehicle
                                </p>
                            </div>
                        </div>
                        <div style={{
                            fontWeight: 700,
                            fontSize: 'clamp(1.1rem, 4vw, 1.3rem)',
                            color: 'var(--accent-success)'
                        }}>
                            +₹{data.fairnessBonus}
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Assignment History */}
            <div className="glass-card">
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <History size={20} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Assignment History</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {data.assignmentHistory.map((assignment, index) => (
                        <div
                            key={assignment.id}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: 'clamp(0.6rem, 2vw, 0.75rem)',
                                background: index === 0 ? 'rgba(79, 70, 229, 0.05)' : 'rgba(0,0,0,0.02)',
                                borderRadius: '10px',
                                border: index === 0 ? '1px solid rgba(79, 70, 229, 0.2)' : 'none'
                            }}
                        >
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                                    <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{assignment.model}</span>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>({assignment.vehicleId})</span>
                                </div>
                                <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                    {assignment.date}
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexShrink: 0 }}>
                                <div style={{ textAlign: 'center' }}>
                                    <p style={{ margin: 0, fontSize: '0.6rem', color: 'var(--text-muted)' }}>VHI</p>
                                    <p style={{
                                        margin: 0,
                                        fontWeight: 600,
                                        fontSize: '0.85rem',
                                        color: getHealthColor(assignment.vhi)
                                    }}>
                                        {assignment.vhi}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <p style={{ margin: 0, fontSize: '0.6rem', color: 'var(--text-muted)' }}>FS</p>
                                    <p style={{ margin: 0, fontWeight: 600, fontSize: '0.85rem', color: 'var(--primary)' }}>
                                        {assignment.fairnessScore}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
};

export default VehicleFairnessPage;
