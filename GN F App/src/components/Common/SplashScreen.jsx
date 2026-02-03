import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SplashScreen = ({ onFinish }) => {
    useEffect(() => {
        const timer = setTimeout(onFinish, 2500);
        return () => clearTimeout(timer);
    }, [onFinish]);

    return (
        <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'var(--bg-primary)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999,
            }}
        >
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                    duration: 0.8,
                    ease: "easeOut",
                    repeat: 1,
                    repeatType: "reverse",
                    repeatDelay: 0.5
                }}
                style={{ textAlign: 'center' }}
            >
                <h1 style={{
                    fontSize: '4rem',
                    fontWeight: 900,
                    color: 'var(--primary)',
                    letterSpacing: '0.2em',
                    textShadow: '0 0 30px rgba(16, 185, 129, 0.3)'
                }}>
                    GN F
                </h1>
                <p style={{
                    color: 'var(--text-secondary)',
                    marginTop: '1rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    fontSize: '0.875rem'
                }}>
                    Family Finance Reimagined
                </p>
            </motion.div>

            <motion.div
                initial={{ width: 0 }}
                animate={{ width: '200px' }}
                transition={{ duration: 2 }}
                style={{
                    height: '2px',
                    background: 'var(--primary)',
                    marginTop: '2rem',
                    borderRadius: '1px'
                }}
            />
        </motion.div>
    );
};

export default SplashScreen;
