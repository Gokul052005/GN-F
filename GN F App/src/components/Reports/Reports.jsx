import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { Calendar, Search, Filter } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { subMonths, format, startOfMonth, eachMonthOfInterval, isSameMonth, isSameYear } from 'date-fns';

const Reports = () => {
    const { getRangeSummary, getMonthlySummary, loading } = useFinance();

    // Initialized as empty so they don't show default dates before user selection
    const [inputStartDate, setInputStartDate] = useState('');
    const [inputEndDate, setInputEndDate] = useState('');
    const [inputSearchQuery, setInputSearchQuery] = useState('');

    // Applied States (Only set when Search is clicked)
    const [appliedFilters, setAppliedFilters] = useState(null);

    const handleSearch = () => {
        if (!inputStartDate || !inputEndDate) {
            return; // Don't search if dates are missing
        }
        setAppliedFilters({
            startDate: inputStartDate,
            endDate: inputEndDate,
            searchQuery: inputSearchQuery
        });
    };

    if (loading) {
        return (
            <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <div style={{ color: 'var(--text-secondary)' }}>Loading family data...</div>
            </div>
        );
    }

    let filteredTransactions = [];
    let filteredSummary = { income: 0, expenses: 0, categoryBreakdown: {} };
    let trendData = [];
    let monthlySummaries = [];
    let chartData = [];

    if (appliedFilters) {
        const summary = getRangeSummary(appliedFilters.startDate, appliedFilters.endDate);

        filteredTransactions = (summary?.filteredTransactions || []).filter(tx => {
            const name = tx?.name?.toLowerCase() || '';
            const category = tx?.category?.toLowerCase() || '';
            const query = appliedFilters.searchQuery.toLowerCase();
            return name.includes(query) || category.includes(query);
        });

        filteredSummary = {
            income: filteredTransactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0),
            expenses: filteredTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0),
            categoryBreakdown: filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => {
                const cat = t.category || 'Other';
                acc[cat] = (acc[cat] || 0) + Number(t.amount || 0);
                return acc;
            }, {})
        };

        chartData = Object.entries(filteredSummary.categoryBreakdown).map(([name, value]) => ({
            name, value
        }));

        const end = new Date(appliedFilters.endDate);
        trendData = Array.from({ length: 6 }).map((_, i) => {
            const d = subMonths(end, 5 - i);
            const s = getMonthlySummary(d.getMonth(), d.getFullYear());
            return {
                name: format(d, 'MMM'),
                expenses: s.expenses || 0,
                income: s.income || 0
            };
        });

        const monthsInRange = eachMonthOfInterval({
            start: new Date(appliedFilters.startDate),
            end: new Date(appliedFilters.endDate)
        });

        monthlySummaries = monthsInRange.map(monthDate => {
            const monthTx = filteredTransactions.filter(tx => {
                const txDate = new Date(tx.date);
                return isSameMonth(txDate, monthDate) && isSameYear(txDate, monthDate);
            });

            return {
                monthLabel: format(monthDate, 'MMMM yyyy'),
                income: monthTx.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0),
                expenses: monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0)
            };
        }).reverse();
    }

    const minDate = format(subMonths(new Date(), 24), 'yyyy-MM-dd');
    const maxDate = format(new Date(), 'yyyy-MM-dd');
    const sortedTransactions = [...filteredTransactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="page-container"
        >
            <header style={{ marginBottom: '2rem' }}>
                <h1 className="section-title">Custom Reports</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Analysis from - To</p>
            </header>

            <div className="glass-card" style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                padding: '1.25rem',
                marginBottom: '2rem',
                background: 'var(--bg-accent)'
            }}>
                <div style={{ position: 'relative' }}>
                    <Search
                        size={18}
                        style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}
                    />
                    <input
                        type="text"
                        placeholder="Search by name or category..."
                        value={inputSearchQuery}
                        onChange={(e) => setInputSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                            borderRadius: '12px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            background: 'var(--bg-secondary)',
                            color: 'white',
                            fontSize: '0.9rem'
                        }}
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>From Date</label>
                        <input
                            type={inputStartDate ? "date" : "text"}
                            placeholder="from"
                            value={inputStartDate}
                            onFocus={(e) => (e.target.type = "date")}
                            onBlur={(e) => { if (!e.target.value) e.target.type = "text"; }}
                            min={minDate}
                            max={inputEndDate || maxDate}
                            onChange={(e) => setInputStartDate(e.target.value)}
                            style={{ padding: '0.6rem', borderRadius: '10px', border: 'none', background: 'var(--bg-secondary)', color: 'white', width: '100%' }}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>To Date</label>
                        <input
                            type={inputEndDate ? "date" : "text"}
                            placeholder="To"
                            value={inputEndDate}
                            onFocus={(e) => (e.target.type = "date")}
                            onBlur={(e) => { if (!e.target.value) e.target.type = "text"; }}
                            min={inputStartDate || minDate}
                            max={maxDate}
                            onChange={(e) => setInputEndDate(e.target.value)}
                            style={{ padding: '0.6rem', borderRadius: '10px', border: 'none', background: 'var(--bg-secondary)', color: 'white', width: '100%' }}
                        />
                    </div>
                </div>

                <button
                    onClick={handleSearch}
                    disabled={!inputStartDate || !inputEndDate}
                    className="btn btn-primary"
                    style={{
                        marginTop: '0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem',
                        opacity: (!inputStartDate || !inputEndDate) ? 0.5 : 1
                    }}
                >
                    <Filter size={18} />
                    Search Records
                </button>
            </div>

            {!appliedFilters ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', opacity: 0.7 }}>
                    <Calendar size={48} style={{ marginBottom: '1rem', color: 'var(--primary)' }} />
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>History Analysis</h2>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Please select your range from - To and click search to see results.
                    </p>
                </div>
            ) : filteredTransactions.length > 0 ? (
                <>
                    <header style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ padding: '0.5rem', background: 'var(--bg-accent)', borderRadius: '8px' }}>
                            <Calendar size={18} color="var(--primary)" />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Results for {format(new Date(appliedFilters.startDate), 'MMM dd')} - {format(new Date(appliedFilters.endDate), 'MMM dd, yyyy')}</h3>
                        </div>
                    </header>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                        <div className="glass-card" style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Filtered Income</span>
                            <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--income)' }}>₹{filteredSummary.income.toLocaleString()}</span>
                        </div>
                        <div className="glass-card" style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Filtered Expenses</span>
                            <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ef4444' }}>₹{filteredSummary.expenses.toLocaleString()}</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Filtered Records</h3>
                        {sortedTransactions.map((tx) => (
                            <div key={tx.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                                <div>
                                    <div style={{ fontWeight: 600 }}>
                                        {format(new Date(tx.date), 'MMM dd')} • {tx.name}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                        Added by {tx.userName}
                                    </div>
                                </div>
                                <div style={{ fontWeight: 700, color: tx.type === 'income' ? 'var(--income)' : '#ef4444' }}>
                                    {tx.type === 'income' ? '+' : '-'} ₹{Number(tx.amount || 0).toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="glass-card" style={{ marginBottom: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>Expense by Category</h3>
                        <div style={{ height: '300px', width: '100%' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ background: 'var(--bg-secondary)', border: 'none', borderRadius: '8px', color: 'white' }}
                                        itemStyle={{ color: 'white' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <section style={{ marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Monthly Breakdown</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {monthlySummaries.filter(s => s.income > 0 || s.expenses > 0).map((summary) => (
                                <div key={summary.monthLabel} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                                    <div style={{ fontWeight: 600 }}>{summary.monthLabel}</div>
                                    <div style={{ display: 'flex', gap: '1.5rem', textAlign: 'right' }}>
                                        <div>
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>In</div>
                                            <div style={{ color: 'var(--income)', fontWeight: 700, fontSize: '0.9rem' }}>₹{summary.income.toLocaleString()}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Out</div>
                                            <div style={{ color: '#ef4444', fontWeight: 700, fontSize: '0.9rem' }}>₹{summary.expenses.toLocaleString()}</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </>
            ) : (
                <div className="glass-card" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '5rem 2rem' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>Record not found</div>
                    <p style={{ fontSize: '0.875rem' }}>No records match your from - To range.</p>
                </div>
            )}
        </motion.div>
    );
};

export default Reports;
