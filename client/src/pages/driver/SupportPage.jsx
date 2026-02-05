import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, AlertTriangle, MessageCircle, Send, FileText, CheckCircle } from 'lucide-react';
import axios from 'axios';
import DriverNavTabs from '../../components/Driver/DriverNavTabs';

const issueTypes = [
    { id: 'unfair_assignment', label: 'Unfair Route', icon: '⚖️' },
    { id: 'vehicle_issue', label: 'Vehicle Problem', icon: '🚗' },
    { id: 'safety_concern', label: 'Safety Concern', icon: '⚠️' },
    { id: 'customer_issue', label: 'Customer Issue', icon: '👤' },
    { id: 'app_bug', label: 'App Issue', icon: '🐛' },
    { id: 'other', label: 'Other', icon: '📝' }
];

const SupportPage = () => {
    const [selectedType, setSelectedType] = useState(null);
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [recentTickets, setRecentTickets] = useState([
        { id: 'TKT-2341', type: 'Vehicle Problem', status: 'resolved', date: '2026-02-02' },
        { id: 'TKT-2298', type: 'Route Assignment', status: 'in-progress', date: '2026-01-28' }
    ]);

    const handleSubmit = async () => {
        if (!selectedType || !description.trim()) return;

        setSubmitting(true);
        try {
            await axios.post('http://localhost:5000/api/driver/support-ticket', {
                type: selectedType,
                description
            });
            setSubmitted(true);
            setRecentTickets(prev => [{
                id: `TKT-${Math.floor(Math.random() * 9000) + 1000}`,
                type: issueTypes.find(t => t.id === selectedType)?.label || 'Other',
                status: 'open',
                date: new Date().toISOString().split('T')[0]
            }, ...prev]);

            setTimeout(() => {
                setSubmitted(false);
                setSelectedType(null);
                setDescription('');
            }, 3000);
        } catch (err) {
            setSubmitted(true);
            setTimeout(() => {
                setSubmitted(false);
                setSelectedType(null);
                setDescription('');
            }, 3000);
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusBadge = (status) => {
        const configs = {
            open: { bg: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', label: 'Open' },
            'in-progress': { bg: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-warning)', label: 'In Progress' },
            resolved: { bg: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-success)', label: 'Resolved' }
        };
        return configs[status] || configs.open;
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="container"
            style={{ paddingBottom: '4rem' }}
        >
            <DriverNavTabs />

            <h2 style={{ marginBottom: '1.5rem' }}>
                Support
            </h2>

            {/* Success Message */}
            <AnimatePresence>
                {submitted && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="glass-card"
                        style={{
                            marginBottom: '1.5rem',
                            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(16, 185, 129, 0.05))',
                            borderLeft: '4px solid var(--accent-success)',
                            textAlign: 'center'
                        }}
                    >
                        <CheckCircle size={36} color="var(--accent-success)" style={{ marginBottom: '0.5rem' }} />
                        <h3 style={{ margin: 0, color: 'var(--accent-success)' }}>Ticket Submitted!</h3>
                        <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            Our team will review your request shortly.
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* New Ticket Form */}
            {!submitted && (
                <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                    <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                        <FileText size={20} color="var(--primary)" />
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Submit a Request</h3>
                    </div>

                    {/* Issue Type Selection */}
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                        What type of issue?
                    </p>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                        gap: '0.5rem',
                        marginBottom: '1rem'
                    }}>
                        {issueTypes.map((type) => (
                            <button
                                key={type.id}
                                onClick={() => setSelectedType(type.id)}
                                style={{
                                    padding: 'clamp(0.6rem, 2vw, 0.75rem)',
                                    borderRadius: '10px',
                                    border: `2px solid ${selectedType === type.id ? 'var(--primary)' : 'transparent'}`,
                                    background: selectedType === type.id ? 'var(--primary-light)' : 'rgba(0,0,0,0.03)',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '0.25rem',
                                    minHeight: '60px'
                                }}
                            >
                                <span style={{ fontSize: '1.2rem' }}>{type.icon}</span>
                                <span style={{
                                    fontSize: 'clamp(0.65rem, 2vw, 0.75rem)',
                                    fontWeight: selectedType === type.id ? 600 : 400,
                                    color: selectedType === type.id ? 'var(--primary)' : 'var(--text-muted)',
                                    textAlign: 'center'
                                }}>
                                    {type.label}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Description */}
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe your issue..."
                        style={{
                            width: '100%',
                            minHeight: '100px',
                            marginBottom: '1rem',
                            resize: 'vertical',
                            fontSize: '0.9rem'
                        }}
                    />

                    {/* Submit */}
                    <button
                        onClick={handleSubmit}
                        disabled={!selectedType || !description.trim() || submitting}
                        className="btn-primary"
                        style={{
                            width: '100%',
                            opacity: (!selectedType || !description.trim() || submitting) ? 0.5 : 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        <Send size={16} />
                        {submitting ? 'Submitting...' : 'Submit Request'}
                    </button>
                </div>
            )}

            {/* Quick Actions */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <HelpCircle size={20} color="#3b82f6" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Quick Help</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <button style={{
                        padding: 'clamp(0.75rem, 2vw, 1rem)',
                        borderRadius: '12px',
                        border: 'none',
                        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(59, 130, 246, 0.05))',
                        cursor: 'pointer',
                        textAlign: 'center'
                    }}>
                        <MessageCircle size={20} color="#3b82f6" style={{ marginBottom: '0.4rem' }} />
                        <p style={{ margin: 0, fontWeight: 500, fontSize: 'clamp(0.75rem, 2.5vw, 0.85rem)' }}>Chat Support</p>
                    </button>
                    <button style={{
                        padding: 'clamp(0.75rem, 2vw, 1rem)',
                        borderRadius: '12px',
                        border: 'none',
                        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.05))',
                        cursor: 'pointer',
                        textAlign: 'center'
                    }}>
                        <AlertTriangle size={20} color="var(--accent-danger)" style={{ marginBottom: '0.4rem' }} />
                        <p style={{ margin: 0, fontWeight: 500, fontSize: 'clamp(0.75rem, 2.5vw, 0.85rem)' }}>Emergency SOS</p>
                    </button>
                </div>
            </div>

            {/* Recent Tickets */}
            <div className="glass-card">
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <FileText size={20} color="var(--text-muted)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Recent Tickets</h3>
                </div>

                {recentTickets.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem' }}>
                        No tickets yet.
                    </p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {recentTickets.map((ticket) => {
                            const statusConfig = getStatusBadge(ticket.status);
                            return (
                                <div
                                    key={ticket.id}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: 'clamp(0.6rem, 2vw, 0.75rem)',
                                        background: 'rgba(0,0,0,0.02)',
                                        borderRadius: '10px',
                                        gap: '0.5rem'
                                    }}
                                >
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                                            <span style={{ fontWeight: 600, fontSize: '0.8rem' }}>{ticket.id}</span>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>• {ticket.type}</span>
                                        </div>
                                        <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                            {ticket.date}
                                        </p>
                                    </div>
                                    <div className="badge" style={{
                                        background: statusConfig.bg,
                                        color: statusConfig.color,
                                        flexShrink: 0,
                                        fontSize: '0.65rem'
                                    }}>
                                        {statusConfig.label}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default SupportPage;
