import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const Timer = ({ startTime }) => {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        if (!startTime) return;

        const start = new Date(startTime).getTime();
        const interval = setInterval(() => {
            const now = new Date().getTime();
            setElapsed(Math.floor((now - start) / 1000));
        }, 1000);

        return () => clearInterval(interval);
    }, [startTime]);

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h > 0 ? h + ':' : ''}${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <div className="glass-card flex" style={{ padding: '0.5rem 1rem', gap: '0.5rem', alignItems: 'center', background: 'rgba(0, 255, 100, 0.1)', border: '1px solid var(--accent-green)' }}>
            <Clock size={16} color="var(--accent-green)" />
            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', fontFamily: 'monospace', color: 'var(--accent-green)' }}>
                {formatTime(elapsed)}
            </span>
        </div>
    );
};

export default Timer;
