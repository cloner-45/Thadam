import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // TODO: Implement forgot password API call
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            setSubmitted(true);
        } catch (err) {
            setError('Failed to send reset email. Please try again.');
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '2rem',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated Background Blobs */}
            <motion.div
                animate={{ x: [0, 50, -50, 0], y: [0, -50, 50, 0] }}
                transition={{ duration: 20, repeat: Infinity }}
                style={{
                    position: 'absolute', top: '10%', left: '10%',
                    width: '300px', height: '300px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '50%', filter: 'blur(60px)'
                }}
            />
            <motion.div
                animate={{ x: [0, -70, 30, 0], y: [0, 40, -40, 0] }}
                transition={{ duration: 15, repeat: Infinity }}
                style={{
                    position: 'absolute', bottom: '10%', right: '10%',
                    width: '400px', height: '400px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '50%', filter: 'blur(70px)'
                }}
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="glass-card"
                style={{
                    maxWidth: '450px',
                    width: '100%',
                    padding: '3rem',
                    position: 'relative',
                    zIndex: 1
                }}
            >
                {!submitted ? (
                    <>
                        <Link to="/login" style={{ textDecoration: 'none', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
                            <ArrowLeft size={18} />
                            Back to Login
                        </Link>

                        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                            Forgot Password?
                        </h1>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                            Enter your email address and we'll send you a link to reset your password.
                        </p>

                        {error && (
                            <div style={{
                                padding: '1rem',
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: '12px',
                                color: '#ef4444',
                                marginBottom: '1.5rem',
                                fontSize: '0.9rem'
                            }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
                                    Email Address
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <Mail size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        placeholder="you@example.com"
                                        style={{
                                            width: '100%',
                                            padding: '0.9rem 1rem 0.9rem 3rem',
                                            borderRadius: '12px',
                                            border: '1px solid #e2e8f0',
                                            fontSize: '1rem'
                                        }}
                                    />
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                className="btn-primary"
                                style={{ width: '100%', padding: '1rem', fontSize: '1rem' }}
                            >
                                Send Reset Link
                            </motion.button>
                        </form>
                    </>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        style={{ textAlign: 'center' }}
                    >
                        <CheckCircle size={64} color="#10b981" style={{ margin: '0 auto 1.5rem' }} />
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>
                            Check Your Email
                        </h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                            We've sent a password reset link to <strong>{email}</strong>
                        </p>
                        <Link to="/login">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="btn-primary"
                                style={{ padding: '0.8rem 2rem' }}
                            >
                                Back to Login
                            </motion.button>
                        </Link>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default ForgotPassword;
