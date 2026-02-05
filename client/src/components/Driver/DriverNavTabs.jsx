import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Home,
    Scale,
    Sliders,
    Award,
    Heart,
    Car,
    HelpCircle,
    TrendingUp
} from 'lucide-react';

const tabs = [
    { path: '/driver', label: 'Home', icon: Home, exact: true },
    { path: '/driver/fairness', label: 'Pay', icon: Scale },
    { path: '/driver/autonomy', label: 'Autonomy', icon: Sliders },
    { path: '/driver/performance', label: 'Stats', icon: Award },
    { path: '/driver/wellbeing', label: 'Health', icon: Heart },
    { path: '/driver/vehicle', label: 'Vehicle', icon: Car },
    { path: '/driver/support', label: 'Support', icon: HelpCircle },
    { path: '/driver/insights', label: 'Insights', icon: TrendingUp },
];

const DriverNavTabs = () => {
    const location = useLocation();

    return (
        <>
            <style>
                {`
                    .driver-nav-scroll {
                        display: flex;
                        gap: 0.5rem;
                        overflow-x: auto;
                        -webkit-overflow-scrolling: touch;
                        scrollbar-width: none;
                        -ms-overflow-style: none;
                        padding: 0.5rem 0;
                        margin: 0 -0.5rem;
                        padding-left: 0.5rem;
                        padding-right: 0.5rem;
                    }
                    .driver-nav-scroll::-webkit-scrollbar {
                        display: none;
                    }
                    .driver-nav-tab {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        gap: 0.25rem;
                        padding: 0.5rem 0.75rem;
                        min-width: 60px;
                        border-radius: 10px;
                        font-size: 0.7rem;
                        font-weight: 500;
                        white-space: nowrap;
                        text-decoration: none;
                        color: var(--text-muted);
                        background: transparent;
                        border: 1px solid transparent;
                        transition: all 0.2s ease;
                        cursor: pointer;
                        flex-shrink: 0;
                        touch-action: manipulation;
                        -webkit-tap-highlight-color: transparent;
                    }
                    .driver-nav-tab:hover {
                        background: rgba(79, 70, 229, 0.05);
                        color: var(--primary);
                    }
                    .driver-nav-tab.active {
                        background: var(--primary-light, rgba(79, 70, 229, 0.1));
                        color: var(--primary);
                        font-weight: 600;
                        border-color: rgba(79, 70, 229, 0.2);
                    }
                    @media (min-width: 768px) {
                        .driver-nav-tab {
                            flex-direction: row;
                            gap: 0.4rem;
                            padding: 0.6rem 1rem;
                            min-width: auto;
                            font-size: 0.85rem;
                        }
                    }
                `}
            </style>
            <motion.nav
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    marginBottom: '1rem',
                    borderBottom: '1px solid rgba(0,0,0,0.05)',
                    paddingBottom: '0.5rem'
                }}
            >
                <div className="driver-nav-scroll">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = tab.exact
                            ? location.pathname === tab.path
                            : location.pathname.startsWith(tab.path);

                        return (
                            <NavLink
                                key={tab.path}
                                to={tab.path}
                                className={`driver-nav-tab ${isActive ? 'active' : ''}`}
                                end={tab.exact}
                            >
                                <Icon size={18} />
                                <span>{tab.label}</span>
                            </NavLink>
                        );
                    })}
                </div>
            </motion.nav>
        </>
    );
};

export default DriverNavTabs;
