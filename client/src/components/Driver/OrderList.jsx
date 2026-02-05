import React from 'react';
import { CheckCircle, Circle, MapPin } from 'lucide-react';

const OrderList = ({ stops, activeIndex }) => {
    if (!stops) return null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {stops.map((stop, i) => {
                const isCompleted = i < activeIndex || stop.status === 'completed';
                const isCurrent = i === activeIndex && stop.status !== 'completed';

                return (
                    <div key={stop._id || i} className="glass-card" style={{
                        padding: 'clamp(0.75rem, 2vw, 1rem)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 'clamp(0.6rem, 2vw, 1rem)',
                        borderLeft: isCurrent ? '3px solid var(--primary)' : 'none',
                        opacity: isCompleted ? 0.6 : 1
                    }}>
                        <div style={{ flexShrink: 0, paddingTop: '2px' }}>
                            {isCompleted ? <CheckCircle size={18} color="var(--accent-success)" /> :
                                isCurrent ? <MapPin size={18} color="var(--primary)" /> :
                                    <Circle size={18} color="var(--text-muted)" />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                                <span style={{
                                    fontWeight: isCurrent ? 600 : 400,
                                    fontSize: 'clamp(0.8rem, 2.5vw, 0.9rem)',
                                    wordBreak: 'break-word'
                                }}>
                                    {stop.address}
                                </span>
                                <span style={{
                                    fontSize: '0.7rem',
                                    color: 'var(--text-muted)',
                                    flexShrink: 0
                                }}>
                                    #{i + 1}
                                </span>
                            </div>
                            {isCurrent && (
                                <span className="badge badge-blue" style={{
                                    marginTop: '0.4rem',
                                    display: 'inline-block',
                                    fontSize: '0.6rem'
                                }}>
                                    Current
                                </span>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default OrderList;
