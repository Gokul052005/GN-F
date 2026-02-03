import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockDb } from '../services/mockStorage';
import { useAuth } from './AuthContext';

const FinanceContext = createContext();

export const FinanceProvider = ({ children }) => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.familyId) {
            // Initial fetch
            mockDb.getTransactions(user.familyId).then(data => {
                setTransactions(data);
                setLoading(false);
            });

            // Subscribe to real-time updates
            const unsubscribe = mockDb.subscribe(user.familyId, (updatedTransactions) => {
                setTransactions(updatedTransactions);
            });

            return () => unsubscribe();
        }
    }, [user]);

    const addTransaction = async (transaction) => {
        if (!user) return;
        const newTx = await mockDb.addTransaction(user.familyId, {
            ...transaction,
            userId: user.id,
            userName: user.name,
        });
        setTransactions(prev => [...prev, newTx]);
    };

    const deleteTransaction = async (id) => {
        await mockDb.deleteTransaction(id);
        setTransactions(prev => prev.filter(tx => tx.id !== id));
    };

    const updateTransaction = async (id, updates) => {
        const updatedTx = await mockDb.updateTransaction(id, updates);
        setTransactions(prev => prev.map(tx => tx.id === id ? updatedTx : tx));
    };

    const getMonthlySummary = (month, year, userId = null) => {
        const filtered = transactions.filter(tx => {
            const date = new Date(tx.date);
            const dateMatch = date.getMonth() === month && date.getFullYear() === year;
            const userMatch = userId ? tx.userId === userId : true;
            return dateMatch && userMatch;
        });

        return calculateSummary(filtered);
    };

    const getRangeSummary = (startDate, endDate, userId = null) => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        // Ensure end date includes the full day if it's just a date string
        end.setHours(23, 59, 59, 999);

        const filtered = transactions.filter(tx => {
            const date = new Date(tx.date);
            const rangeMatch = date >= start && date <= end;
            const userMatch = userId ? tx.userId === userId : true;
            return rangeMatch && userMatch;
        });

        return calculateSummary(filtered);
    };

    const calculateSummary = (filtered) => {
        const income = filtered
            .filter(tx => tx.type === 'income')
            .reduce((sum, tx) => sum + Number(tx.amount), 0);

        const expenses = filtered
            .filter(tx => tx.type === 'expense')
            .reduce((sum, tx) => sum + Number(tx.amount), 0);

        const categoryBreakdown = filtered
            .filter(tx => tx.type === 'expense')
            .reduce((acc, tx) => {
                acc[tx.category] = (acc[tx.category] || 0) + Number(tx.amount);
                return acc;
            }, {});

        return { income, expenses, categoryBreakdown, balance: income - expenses, filteredTransactions: filtered };
    };

    return (
        <FinanceContext.Provider value={{ transactions, loading, addTransaction, deleteTransaction, updateTransaction, getMonthlySummary, getRangeSummary }}>
            {children}
        </FinanceContext.Provider>
    );
};

export const useFinance = () => useContext(FinanceContext);
