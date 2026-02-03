import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

const TransactionForm = ({ onComplete, initialData = null }) => {
    const { addTransaction, updateTransaction } = useFinance();
    const getTodayDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [formData, setFormData] = useState(initialData || {
        type: 'expense',
        name: '',
        amount: '',
        category: 'Groceries',
        date: getTodayDate(),
    });

    const categories = [
        'Groceries', 'Fuel', 'Utilities', 'Rent', 'Dining', 'Shopping', 'Health', 'Travel', 'Others'
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.amount) return;

        if (initialData?.id) {
            await updateTransaction(initialData.id, formData);
        } else {
            await addTransaction(formData);
        }
        onComplete();
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="page-container"
        >
            <div className="glass-card" style={{ padding: '2rem' }}>
                <h2 className="section-title">{initialData ? 'Edit Transaction' : 'Add Transaction'}</h2>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', background: 'var(--bg-accent)', borderRadius: 'var(--radius-md)', padding: '0.25rem' }}>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'expense' })}
                            style={{
                                flex: 1,
                                padding: '0.5rem',
                                borderRadius: '8px',
                                background: formData.type === 'expense' ? 'var(--expense)' : 'transparent',
                                color: 'white',
                                fontWeight: 600
                            }}
                        >
                            Expense
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'income' })}
                            style={{
                                flex: 1,
                                padding: '0.5rem',
                                borderRadius: '8px',
                                background: formData.type === 'income' ? 'var(--income)' : 'transparent',
                                color: 'white',
                                fontWeight: 600
                            }}
                        >
                            Income
                        </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Product / Service Name</label>
                        <input
                            required
                            placeholder="e.g. Milk, Vegetables"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Amount (₹)</label>
                        <input
                            required
                            type="number"
                            placeholder="0.00"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Category</label>
                        <select
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Date</label>
                        <input
                            type="date"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', width: '100%', height: '50px' }}>
                        <Check size={20} /> Save Transaction
                    </button>
                </form>
            </div>
        </motion.div>
    );
};

export default TransactionForm;
