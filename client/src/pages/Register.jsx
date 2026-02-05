import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Lock, Mail, Briefcase } from 'lucide-react';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('driver');
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const userRole = await register(name, email, password, role);
            navigate(`/${userRole}`);
        } catch (err) {
            const msg = err.response?.data?.msg || err.response?.data?.error || err.message || 'Registration failed';
            setError(msg);
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            padding: '2rem 1.5rem',
            background: 'linear-gradient(to top right, #f8fafc, #e0e7ff)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Decorations */}
            <motion.div
                animate={{ x: [0, -30, 30, 0], y: [0, 30, -30, 0] }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                style={{
                    position: 'absolute', bottom: '10%', right: '10%',
                    width: '350px', height: '350px',
                    background: 'rgba(168, 85, 247, 0.08)',
                    borderRadius: '50%', filter: 'blur(70px)'
                }}
            />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                style={{
                    width: '100%', maxWidth: '440px',
                    padding: '2rem',
                    background: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(20px)'
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <img
                            src="/Logo - Thadam.png"
                            alt="Thadam Logo"
                            style={{
                                height: '60px',
                                borderRadius: '12px',
                                boxShadow: '0 8px 30px rgba(16, 185, 129, 0.2)'
                            }}
                        />
                    </div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Join THADAM</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Create your account</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                            <User size={16} /><span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Full Name</span>
                        </div>
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                            <Mail size={16} /><span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Email</span>
                        </div>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                            <Lock size={16} /><span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Password</span>
                        </div>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                            <Briefcase size={16} /><span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Role</span>
                        </div>
                        <select value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="driver">Driver</option>
                            <option value="manager">Manager</option>
                            <option value="collector">Collector</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    {error && (
                        <div style={{ background: '#fee2e2', color: '#dc2626', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', textAlign: 'center' }}>
                            {error}
                        </div>
                    )}

                    <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.875rem' }}>Create Account</button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
