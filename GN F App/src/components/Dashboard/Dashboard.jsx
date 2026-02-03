import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet, Calendar, Edit2, Trash2, X, Trophy, Clock } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { useAuth } from '../../context/AuthContext';
import TransactionForm from '../Transactions/TransactionForm';
import { format } from 'date-fns';

const Dashboard = () => {
    const { user } = useAuth();
    const { transactions, getMonthlySummary, deleteTransaction } = useFinance();
    const [editingTx, setEditingTx] = React.useState(null);
    const now = new Date();
    const summary = getMonthlySummary(now.getMonth(), now.getFullYear());

    const checkFinalTotalWindow = () => {
        const year = now.getFullYear();
        const month = now.getMonth();
        const date = now.getDate();
        const hours = now.getHours();
        const lastDay = new Date(year, month + 1, 0).getDate();

        if (date === lastDay && hours >= 21) {
            return { visible: true, month, year, label: now.toLocaleString('default', { month: 'long' }) };
        }
        if (date === 1 && hours < 12) {
            const prev = new Date(year, month - 1, 1);
            return { visible: true, month: prev.getMonth(), year: prev.getFullYear(), label: prev.toLocaleString('default', { month: 'long' }) };
        }
        return { visible: false };
    };

    const finalWindow = checkFinalTotalWindow();
    const myFinalSummary = finalWindow.visible ? getMonthlySummary(finalWindow.month, finalWindow.year, user?.id) : null;
    const familyFinalSummary = finalWindow.visible ? getMonthlySummary(finalWindow.month, finalWindow.year) : null;


    const dailyTransactions = transactions
        .filter(tx => format(new Date(tx.date), 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd'))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            await deleteTransaction(id);
        }
    };

    const stats = [
        { label: 'Income', value: summary.income, icon: TrendingUp, color: 'var(--income)' },
        { label: 'Expenses', value: summary.expenses, icon: TrendingDown, color: 'var(--expense)' },
        { label: 'Balance', value: summary.balance, icon: Wallet, color: 'var(--secondary)' },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="page-container"
        >
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>GN F</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Welcome back, Family!</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        whileHover={{ scale: 1.02 }}
                        className="glass-card"
                        style={{
                            gridColumn: stat.label === 'Balance' ? (finalWindow.visible ? 'span 1' : 'span 2') : 'span 1',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{stat.label}</span>
                            <stat.icon size={20} style={{ color: stat.color }} />
                        </div>
                        <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>₹{stat.value.toLocaleString()}</span>
                    </motion.div>
                ))}

                {finalWindow.visible && (
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="glass-card"
                        style={{
                            gridColumn: 'span 1',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.25rem',
                            background: 'linear-gradient(135deg, var(--primary) 0%, #06b6d4 100%)',
                            color: 'white',
                            padding: '1rem'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem', fontWeight: 600 }}>Final Total ({finalWindow.label})</span>
                            <Trophy size={16} color="white" />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                <span style={{ fontSize: '0.65rem', opacity: 0.8 }}>Me:</span>
                                <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>₹{myFinalSummary.expenses.toLocaleString()}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '2px' }}>
                                <span style={{ fontSize: '0.65rem', opacity: 0.8 }}>Family:</span>
                                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>₹{familyFinalSummary.expenses.toLocaleString()}</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>

            <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 className="section-title" style={{ margin: 0 }}>Daily Log</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        <Calendar size={16} />
                        {format(now, 'MMM dd, yyyy')}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {dailyTransactions.length === 0 ? (
                        <div className="glass-card" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '3rem 1rem' }}>
                            No transactions today. Tap '+' to add one!
                        </div>
                    ) : (
                        dailyTransactions.map((tx) => (
                            <motion.div
                                layout
                                key={tx.id}
                                className="glass-card"
                                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{tx.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{tx.category} • {tx.userName}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{
                                        fontWeight: 700,
                                        color: tx.type === 'income' ? 'var(--income)' : '#ef4444',
                                        textAlign: 'right'
                                    }}>
                                        {tx.type === 'income' ? '+' : '-'} ₹{Number(tx.amount).toLocaleString()}
                                    </div>
                                    {tx.userId === user?.id && (
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => setEditingTx(tx)}
                                                style={{ padding: '0.5rem', color: 'var(--text-secondary)', background: 'var(--bg-accent)', borderRadius: '8px' }}
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(tx.id)}
                                                style={{ padding: '0.5rem', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </section>

            <AnimatePresence>
                {editingTx && (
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
                        <div style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
                            <button
                                onClick={() => setEditingTx(null)}
                                style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 2001, color: 'white' }}
                            >
                                <X size={24} />
                            </button>
                            <TransactionForm
                                initialData={editingTx}
                                onComplete={() => setEditingTx(null)}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Dashboard;
