import React from 'react';
import { Home, PlusCircle, PieChart, User, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ activeTab, setActiveTab }) => {
    const { logout } = useAuth();

    const tabs = [
        { id: 'dashboard', icon: Home, label: 'Home' },
        { id: 'add', icon: PlusCircle, label: 'Add' },
        { id: 'reports', icon: PieChart, label: 'Reports' },
        { id: 'profile', icon: User, label: 'Profile' },
    ];

    return (
        <nav className="glass-nav" style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: '70px',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            padding: '0 1rem',
            zIndex: 1000,
        }}>
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '4px',
                        color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
                        fontSize: '0.75rem',
                        fontWeight: activeTab === tab.id ? '600' : '400',
                        transition: 'all 0.3s ease',
                    }}
                >
                    <tab.icon size={24} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                    <span>{tab.label}</span>
                </button>
            ))}
        </nav>
    );
};

export default Navbar;
