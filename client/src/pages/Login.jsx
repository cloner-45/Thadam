import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { motion } from 'framer-motion';
import { Truck, Lock, Mail } from 'lucide-react';
import axios from 'axios';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const { showAlert } = useAlert();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const role = await login(email, password);

            if (role === 'driver') {
                if (navigator.geolocation) {
                    try {
                        await new Promise((resolve, reject) => {
                            navigator.geolocation.getCurrentPosition(resolve, reject, {
                                enableHighAccuracy: true,
                                timeout: 10000,
                                maximumAge: 0
                            });
                        });
                        navigate(`/${role}`);
                    } catch (locationError) {
                        let errorMessage = "Location access is required for drivers.\n\n";
                        if (locationError.code === 1) {
                            errorMessage += "Permission denied. Please enable location in browser settings.";
                        } else {
                            errorMessage += "Unable to get location.";
                        }
                        showAlert(errorMessage, 'error');
                        navigate(`/${role}`);
                    }
                } else {
                    showAlert("Geolocation not supported.", 'error');
                    navigate(`/${role}`);
                }
            } else {
                navigate(`/${role}`);
            }
        } catch (err) {
            const msg = err.response?.data?.msg || err.response?.data?.error || err.message || 'Login failed';
            setError(msg);
        }
    };

    const handleSeed = async () => {
        try {
            await axios.post('http://localhost:5000/api/auth/seed');
            showAlert('Admin seeded: admin@logistics.com / admin123', 'success');
        } catch (err) { showAlert('Admin already exists or error.', 'error'); }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            padding: '1.5rem',
            background: 'linear-gradient(to top right, #f8fafc, #e0e7ff)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Decorations */}
            <motion.div
                animate={{ x: [0, 30, -30, 0], y: [0, -30, 30, 0] }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                style={{
                    position: 'absolute', top: '10%', left: '10%',
                    width: '300px', height: '300px',
                    background: 'rgba(99, 102, 241, 0.08)',
                    borderRadius: '50%', filter: 'blur(60px)'
                }}
            />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                style={{
                    width: '100%', maxWidth: '400px',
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
                                boxShadow: '0 8px 30px rgba(79, 70, 229, 0.2)'
                            }}
                        />
                    </div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Welcome Back</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Login to THADAM</p>
                </div>

                <form onSubmit={handleSubmit}>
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

                    <div style={{ marginBottom: '1.5rem' }}>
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

                    {error && (
                        <div style={{ background: '#fee2e2', color: '#dc2626', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', textAlign: 'center' }}>
                            {error}
                        </div>
                    )}

                    <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.875rem' }}>Sign In</button>

                    <button type="button" onClick={handleSeed} className="btn-secondary" style={{ width: '100%', marginTop: '0.75rem', fontSize: '0.75rem', opacity: 0.8 }}>
                        Setup Database (Admin)
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        New here? <a href="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Create Account</a>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
