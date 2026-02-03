const INITIAL_DATA = {
  users: [
    {
      "id": "admin_user",
      "email": "family@example.com",
      "password": "password",
      "name": "Admin",
      "familyId": "family_123"
    },
    {
      "id": "user_1qwwoyjjf",
      "email": "krsg9360@gmail.com",
      "password": "0987654321",
      "name": "krsg9360",
      "familyId": "family_123"
    }
  ],
  transactions: [
    {
      "id": "1770061580214",
      "type": "expense",
      "name": "milk",
      "amount": "22",
      "category": "Groceries",
      "date": "2026-02-03",
      "userId": "user_1qwwoyjjf",
      "userName": "krsg9360",
      "familyId": "family_123",
      "createdAt": "2026-02-02T19:46:20.214Z"
    },
    {
      "id": "1770062168552",
      "type": "expense",
      "name": "food",
      "amount": "175",
      "category": "Health",
      "date": "2026-02-03",
      "userId": "user_1qwwoyjjf",
      "userName": "krsg9360",
      "familyId": "family_123",
      "createdAt": "2026-02-02T19:56:08.552Z"
    }
  ],
  sessions: []
};

const getStorageData = (key) => {
  const data = localStorage.getItem(`gnf_${key}`);
  if (!data) {
    localStorage.setItem(`gnf_${key}`, JSON.stringify(INITIAL_DATA[key] || []));
    return INITIAL_DATA[key] || [];
  }
  return JSON.parse(data);
};

const saveStorageData = (key, data) => {
  localStorage.setItem(`gnf_${key}`, JSON.stringify(data));
  // Dispatch a storage event so other tabs on the same origin can pick it up
  window.dispatchEvent(new Event('storage'));
};

export const mockDb = {
  // Get all transactions for a family
  async getTransactions(familyId) {
    const transactions = getStorageData('transactions');
    return transactions.filter(t => t.familyId === familyId);
  },

  // Save a new transaction
  async addTransaction(familyId, transaction) {
    const transactions = getStorageData('transactions');
    const newTransaction = {
      ...transaction,
      familyId,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    transactions.push(newTransaction);
    saveStorageData('transactions', transactions);
    return newTransaction;
  },

  // Update an existing transaction
  async updateTransaction(id, updates) {
    const transactions = getStorageData('transactions');
    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
      transactions[index] = { ...transactions[index], ...updates };
      saveStorageData('transactions', transactions);
      return transactions[index];
    }
    return null;
  },

  // Delete a transaction
  async deleteTransaction(id) {
    const transactions = getStorageData('transactions');
    const filtered = transactions.filter(t => t.id !== id);
    saveStorageData('transactions', filtered);
  },

  // Session Tracking Logic
  startHeartbeat(familyId, userId, sessionId) {
    const updateSession = () => {
      const sessions = getStorageData('sessions');
      const index = sessions.findIndex(s => s.id === sessionId);
      const sessionData = { id: sessionId, familyId, userId, lastSeen: Date.now() };

      if (index !== -1) {
        sessions[index] = sessionData;
      } else {
        sessions.push(sessionData);
      }
      saveStorageData('sessions', sessions);
    };

    updateSession();
    const interval = setInterval(updateSession, 2000);

    const cleanup = () => {
      clearInterval(interval);
      const sessions = getStorageData('sessions');
      const filtered = sessions.filter(s => s.id !== sessionId);
      saveStorageData('sessions', filtered);
    };

    window.addEventListener('beforeunload', cleanup);
    return () => {
      cleanup();
      window.removeEventListener('beforeunload', cleanup);
    };
  },

  subscribeToSessions(familyId, mySessionId, callback) {
    const checkSessions = () => {
      const sessions = getStorageData('sessions');
      const now = Date.now();

      // Cleanup stale sessions first
      const activeSessions = sessions.filter(s => {
        if (now - s.lastSeen > 8000) return false;
        return s.familyId === familyId && s.id !== mySessionId;
      });

      callback(activeSessions.length);
    };

    checkSessions();
    const interval = setInterval(checkSessions, 2000);
    window.addEventListener('storage', checkSessions);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', checkSessions);
    };
  },

  // Simulate subscription via polling and storage events
  subscribe(familyId, callback) {
    const poll = async () => {
      const data = await this.getTransactions(familyId);
      callback(data);
    };

    window.addEventListener('storage', poll);
    return () => window.removeEventListener('storage', poll);
  }
};

export const mockAuth = {
  async login(email, password) {
    const users = getStorageData('users');
    const user = users.find(u => u.email === email);

    if (user) {
      if (user.password && user.password !== password) {
        throw new Error("Invalid password");
      }
      localStorage.setItem('gnf_currentUser', JSON.stringify(user));
      return user;
    } else {
      // Auto-signup for demo if preferred, or throw error
      // Let's match the previous logic of auto-signup if not found
      return this.signup(email, password, email.split('@')[0]);
    }
  },

  async signup(email, password, name) {
    const users = getStorageData('users');

    // Check if email already exists
    if (users.some(u => u.email === email)) {
      // If we auto-signup, we just return the existing user if password matches
      const existing = users.find(u => u.email === email);
      if (existing.password === password) return existing;
      throw new Error("Email already registered with a different password");
    }

    const newUser = {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      email,
      password,
      name,
      familyId: 'family_123', // Default
    };

    users.push(newUser);
    saveStorageData('users', users);
    localStorage.setItem('gnf_currentUser', JSON.stringify(newUser));
    return newUser;
  },

  getCurrentUser() {
    const data = localStorage.getItem('gnf_currentUser');
    return data ? JSON.parse(data) : null;
  },

  logout() {
    localStorage.removeItem('gnf_currentUser');
  },

  async updateUser(updates) {
    const currentUser = this.getCurrentUser();
    if (!currentUser) throw new Error("No user logged in");

    const users = getStorageData('users');
    const userIndex = users.findIndex(u => u.id === currentUser.id);

    if (userIndex === -1) throw new Error("User not found in database");

    // Handle Family Migration if needed
    if (updates.familyId && updates.familyId !== currentUser.familyId) {
      const transactions = getStorageData('transactions');
      const oldTx = transactions.filter(t => t.familyId === currentUser.familyId);
      const newTxExists = transactions.some(t => t.familyId === updates.familyId);

      // Migrate if target family is empty
      if (oldTx.length > 0 && !newTxExists) {
        const updatedTransactions = transactions.map(t =>
          t.familyId === currentUser.familyId ? { ...t, familyId: updates.familyId } : t
        );
        saveStorageData('transactions', updatedTransactions);
      }
    }

    const updatedUser = { ...users[userIndex], ...updates };
    users[userIndex] = updatedUser;

    saveStorageData('users', users);
    localStorage.setItem('gnf_currentUser', JSON.stringify(updatedUser));
    return updatedUser;
  }
};

