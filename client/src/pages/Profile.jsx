import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Shield, MapPin, Save, Edit2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthenticatedLayout from '../layouts/AuthenticatedLayout';

const Profile = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Profile update:', formData);
        setIsEditing(false);
    };

    if (!user) return null;

    return (
        <AuthenticatedLayout>
            <div className="container" style={{ paddingBottom: '4rem' }}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ marginBottom: '2rem' }}
                >
                    <h1 style={{ fontSize: 'clamp(1.5rem, 6vw, 2rem)', fontWeight: 700, marginBottom: '0.5rem' }}>
                        Profile Settings
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                        Manage your account information and preferences
                    </p>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {/* Profile Information */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        component="div"
                        className="glass-card"
                        style={{ padding: '1.5rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Personal Details</h2>
                            <button
                                onClick={() => setIsEditing(!isEditing)}
                                className="btn-secondary"
                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                            >
                                <Edit2 size={14} />
                                {isEditing ? 'Cancel' : 'Edit'}
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    <User size={16} /> Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    style={{ background: isEditing ? 'white' : '#f8fafc' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    <Mail size={16} /> Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    style={{ background: isEditing ? 'white' : '#f8fafc' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    <Shield size={16} /> Role
                                </label>
                                <div style={{
                                    padding: '0.75rem',
                                    borderRadius: '10px',
                                    background: 'rgba(79, 70, 229, 0.08)',
                                    textTransform: 'capitalize',
                                    fontWeight: 700,
                                    color: 'var(--primary)',
                                    fontSize: '0.9rem'
                                }}>
                                    {user.role}
                                </div>
                            </div>

                            {isEditing && (
                                <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                                    <Save size={18} style={{ marginRight: '0.5rem' }} /> Save Changes
                                </button>
                            )}
                        </form>
                    </motion.div>

                    {/* Account Stats / Metrics */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-card"
                            style={{ padding: '1.5rem' }}
                        >
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.25rem' }}>Account Status</h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Security Level</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                                        <div style={{ height: '6px', flex: 1, background: '#e2e8f0', borderRadius: '3px' }}>
                                            <div style={{ height: '100%', width: '70%', background: 'var(--accent-success)', borderRadius: '3px' }}></div>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-success)' }}>High</span>
                                    </div>
                                </div>
                                <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px' }}>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Member Since</span>
                                    <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>January 2024</p>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card"
                            style={{ padding: '1.5rem' }}
                        >
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1rem' }}>Device Sessions</h2>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>3 active across platforms</p>
                            <button className="btn-secondary" style={{ width: '100%', fontSize: '0.8rem' }}>Sign out all devices</button>
                        </motion.div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
};

export default Profile;
