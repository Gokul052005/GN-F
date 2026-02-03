import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, User, Users, Shield, Bell, Edit2, X, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
    const { user, logout, activeMembers, updateProfile } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        email: '',
        password: '',
        familyId: ''
    });

    const menuItems = [
        { icon: Users, label: 'Family Members', value: `${activeMembers} / 6` },
        { icon: Shield, label: 'Security', value: 'Active' },
        { icon: Bell, label: 'Notifications', value: 'On' },
    ];

    const startEditing = () => {
        setEditForm({
            email: user?.email || '',
            familyId: user?.familyId || '',
            password: ''
        });
        setIsEditing(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const updates = {
                email: editForm.email,
                familyId: editForm.familyId
            };
            // Only update password if provided
            if (editForm.password) {
                updates.password = editForm.password;
            }
            await updateProfile(updates);
            setIsEditing(false);
            alert('Profile updated successfully!');
        } catch (error) {
            console.error(error);
            alert('Failed to update profile');
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="page-container"
        >
            <header style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
                <div style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    background: 'var(--secondary)',
                    margin: '0 auto 1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <User size={50} color="white" />
                </div>
                <h1 className="section-title" style={{ margin: 0 }}>{user?.name}</h1>
                <p style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
                <div style={{
                    marginTop: '1rem',
                    padding: '0.25rem 1rem',
                    background: 'rgba(16, 185, 129, 0.1)',
                    color: 'var(--primary)',
                    borderRadius: 'var(--radius-full)',
                    display: 'inline-block',
                    fontSize: '0.875rem',
                    fontWeight: 600
                }}>
                    Family ID: {user?.familyId}
                </div>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                {menuItems.map((item) => (
                    <div key={item.label} className="glass-card" style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '1.25rem'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: 'var(--bg-accent)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <item.icon size={20} color="var(--text-secondary)" />
                            </div>
                            <span style={{ fontWeight: 500 }}>{item.label}</span>
                        </div>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{item.value}</span>
                    </div>
                ))}
            </div>

            <button
                onClick={startEditing}
                className="btn"
                style={{
                    width: '100%',
                    height: '54px',
                    background: 'var(--bg-accent)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--glass-border)',
                    marginBottom: '1rem'
                }}
            >
                <Edit2 size={20} /> Update Profile
            </button>

            <button
                onClick={logout}
                className="btn"
                style={{
                    width: '100%',
                    height: '54px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: 'var(--expense)',
                    border: '1px solid rgba(239, 68, 68, 0.2)'
                }}
            >
                <LogOut size={20} /> Logout from Family
            </button>

            <p style={{
                marginTop: '3rem',
                textAlign: 'center',
                fontSize: '0.75rem',
                color: 'var(--text-muted)'
            }}>
                GN F v1.0.0 • Secure Family Sync Enabled
            </p>

            {/* Edit Modal */}
            <AnimatePresence>
                {isEditing && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0,0,0,0.8)',
                            backdropFilter: 'blur(4px)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 2000,
                            padding: '1.5rem'
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="glass-card"
                            style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Update Profile</h2>
                                <button onClick={() => setIsEditing(false)} style={{ color: 'var(--text-secondary)' }}>
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Email Address</label>
                                    <input
                                        required
                                        type="email"
                                        value={editForm.email}
                                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                    />
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>New Password (Optional)</label>
                                    <input
                                        type="password"
                                        placeholder="Leave blank to keep current"
                                        value={editForm.password}
                                        onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                                    />
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Family ID</label>
                                    <input
                                        required
                                        type="text"
                                        value={editForm.familyId}
                                        onChange={(e) => setEditForm({ ...editForm, familyId: e.target.value })}
                                        style={{ fontFamily: 'monospace' }}
                                    />
                                    <p style={{ fontSize: '0.75rem', color: 'var(--warning)' }}>
                                        Warning: Changing Family ID will switch your transaction history view.
                                    </p>
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', height: '48px' }}>
                                    <Check size={20} /> Save Changes
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Profile;
