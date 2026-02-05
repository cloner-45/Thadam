import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';

const Contact = () => {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setFormData({ name: '', email: '', subject: '', message: '' });
        }, 3000);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <>
            <section style={{ padding: 'clamp(4rem, 10vw, 6rem) 1.5rem 3rem', background: 'linear-gradient(to bottom right, #f8fafc, #eef2ff)', textAlign: 'center' }}>
                <div className="container">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <h1 style={{ fontSize: 'clamp(2rem, 8vw, 3.5rem)', fontWeight: 800, marginBottom: '1rem', background: 'linear-gradient(135deg, #0f172a, #4f46e5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Get in Touch
                        </h1>
                        <p style={{ fontSize: 'clamp(1rem, 4vw, 1.25rem)', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
                            Reach out to our support team for any inquiries.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section style={{ padding: '3rem 1.5rem 5rem', background: 'white' }}>
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem' }}>
                        {/* Form */}
                        <motion.div className="glass-card" style={{ padding: 'clamp(1.5rem, 5vw, 2.5rem)' }}>
                            {submitted ? (
                                <div style={{ textAlign: 'center', padding: '2rem' }}>
                                    <CheckCircle size={48} color="#10b981" style={{ marginBottom: '1rem' }} />
                                    <h3 style={{ color: '#10b981', marginBottom: '0.5rem' }}>Message Sent!</h3>
                                    <p style={{ color: '#64748b' }}>We'll get back to you soon.</p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Name</label>
                                        <input type="text" name="name" value={formData.name} onChange={handleChange} required />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Email</label>
                                        <input type="email" name="email" value={formData.email} onChange={handleChange} required />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Message</label>
                                        <textarea name="message" value={formData.message} onChange={handleChange} required rows="5" style={{ borderRadius: '12px', border: '1px solid #e2e8f0', padding: '0.75rem', fontSize: '1rem' }} />
                                    </div>
                                    <button type="submit" className="btn-primary" style={{ width: '100%', padding: '1rem' }}>
                                        <Send size={18} style={{ marginRight: '0.5rem' }} /> Send Message
                                    </button>
                                </form>
                            )}
                        </motion.div>

                        {/* Info */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {[
                                { icon: <Mail color="#4f46e5" />, label: 'Email', value: 'support@thadam.com', bg: 'rgba(79, 70, 229, 0.1)' },
                                { icon: <Phone color="#10b981" />, label: 'Phone', value: '+91 (800) 123-4567', bg: 'rgba(16, 185, 129, 0.1)' },
                                { icon: <MapPin color="#f59e0b" />, label: 'Location', value: 'New Delhi, India', bg: 'rgba(245, 158, 11, 0.1)' }
                            ].map((item, i) => (
                                <div key={i} className="glass-card" style={{ padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <div style={{ background: item.bg, width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        {item.icon}
                                    </div>
                                    <div>
                                        <p style={{ margin: 0, fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{item.label}</p>
                                        <p style={{ margin: 0, fontWeight: 600 }}>{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Contact;
