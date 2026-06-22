import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  Filter, 
  Download, 
  User, 
  LogOut, 
  LayoutDashboard, 
  Receipt, 
  Settings, 
  TrendingUp, 
  Calendar,
  Eye,
  AlertCircle
} from 'lucide-react';

const API_URL = window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : '/api';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats] = useState({ total: 0, categoryBreakdown: {} });
  
  // Search & Filter
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  // Modals & Inputs
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  
  // Form Inputs
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState('');

  // Login Form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // Profile settings Form
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Auto-fetch profile and expenses on login/token changes
  useEffect(() => {
    if (token) {
      fetchExpenses();
      fetchStats();
    }
  }, [token]);

  const fetchExpenses = async () => {
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (categoryFilter && categoryFilter !== 'All') queryParams.append('category', categoryFilter);
      const queryString = queryParams.toString();
      const url = queryString ? `${API_URL}/expenses?${queryString}` : `${API_URL}/expenses`;
      const res = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.status === 401) handleLogout();
      const data = await res.json();
      if (Array.isArray(data)) {
        setExpenses(data);
      }
    } catch (err) {
      console.error('Error fetching expenses:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/expenses/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // Trigger search and filter refetch
  useEffect(() => {
    if (token) {
      fetchExpenses();
    }
  }, [search, categoryFilter]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!loginEmail || !loginPassword) {
      setLoginError('Please enter email and password');
      return;
    }
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));
        setToken(data.token);
        setUser(data);
        setProfileName(data.name);
        setProfileEmail(data.email);
        setCurrentPage('dashboard');
      } else {
        setLoginError(data.message || 'Login failed');
      }
    } catch (err) {
      setLoginError('Server error, please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setExpenses([]);
    setStats({ total: 0, categoryBreakdown: {} });
    setCurrentPage('dashboard');
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setValidationError('');
    
    if (!title || !amount || !category || !date) {
      setValidationError('Please fill in all required fields');
      return;
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setValidationError('Amount must be a positive number greater than zero');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, amount: numAmount, category, date, notes })
      });
      const data = await res.json();
      if (res.ok) {
        setShowAddModal(false);
        resetForm();
        fetchExpenses();
        fetchStats();
      } else {
        setValidationError(data.message || 'Failed to add expense');
      }
    } catch (err) {
      setValidationError('Server error');
    }
  };

  const handleEditExpense = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!title || !amount || !category || !date) {
      setValidationError('Please fill in all required fields');
      return;
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setValidationError('Amount must be a positive number greater than zero');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/expenses/${selectedExpense._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, amount: numAmount, category, date, notes })
      });
      const data = await res.json();
      if (res.ok) {
        setShowEditModal(false);
        resetForm();
        fetchExpenses();
        fetchStats();
      } else {
        setValidationError(data.message || 'Failed to update expense');
      }
    } catch (err) {
      setValidationError('Server error');
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    try {
      const res = await fetch(`${API_URL}/expenses/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        fetchExpenses();
        fetchStats();
        if (showDetailModal) setShowDetailModal(false);
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profileName,
          email: profileEmail,
          password: profilePassword || undefined
        })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        setProfilePassword('');
        setProfileSuccess('Profile updated successfully!');
      }
    } catch (err) {
      console.error('Profile update failed:', err);
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await fetch(`${API_URL}/expenses/export`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'expenses.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setCategory('Food');
    setDate('');
    setNotes('');
    setValidationError('');
    setSelectedExpense(null);
  };

  const openEditModal = (exp) => {
    setSelectedExpense(exp);
    setTitle(exp.title);
    setAmount(exp.amount);
    setCategory(exp.category);
    setDate(exp.date ? exp.date.split('T')[0] : '');
    setNotes(exp.notes || '');
    setShowEditModal(true);
  };

  const openDetailModal = (exp) => {
    setSelectedExpense(exp);
    setShowDetailModal(true);
  };

  // Helper formatting values (e.g. cents/amount divided by 100)
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val / 100);
  };

  if (!token) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle at top, #111827 0%, #030712 100%)', padding: '20px' }}>
        <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '420px', padding: '40px 32px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ display: 'inline-flex', padding: '16px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)', marginBottom: '16px', color: 'var(--primary)' }}>
              <DollarSign size={36} />
            </div>
            <h2>Smart Expense Planner</h2>
            <p style={{ marginTop: '8px' }}>Log in to manage your budget</p>
          </div>

          <form onSubmit={handleLogin} id="login-form">
            {loginError && (
              <div id="login-error" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', background: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: 'var(--danger)', marginBottom: '20px', fontSize: '0.85rem' }}>
                <AlertCircle size={18} />
                <span>{loginError}</span>
              </div>
            )}
            
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input 
                id="login-email" 
                type="email" 
                className="form-control" 
                placeholder="john@test.com" 
                value={loginEmail} 
                onChange={(e) => setLoginEmail(e.target.value)} 
              />
            </div>

            <div className="form-group" style={{ marginBottom: '28px' }}>
              <label className="form-label" htmlFor="login-password">Password</label>
              <input 
                id="login-password" 
                type="password" 
                className="form-control" 
                placeholder="••••••••" 
                value={loginPassword} 
                onChange={(e) => setLoginPassword(e.target.value)} 
              />
            </div>

            <button type="submit" className="btn btn-primary" id="login-submit-btn" style={{ width: '100%' }}>
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Categories list
  const categoriesList = ['Food', 'Transport', 'Bills', 'Entertainment', 'Healthcare', 'Others'];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      
      {/* Sidebar Navigation */}
      <aside style={{ width: '260px', background: 'var(--bg-secondary)', borderRight: '1px solid var(--card-border)', display: 'flex', flexDirection: 'column', padding: '24px 16px' }}>
        
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 8px', marginBottom: '40px' }}>
          <div style={{ display: 'flex', padding: '8px', borderRadius: '10px', background: 'var(--primary)', color: '#ffffff' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Smart Spend</h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Workspace: SCRUM-5</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          <button 
            id="nav-dashboard-btn"
            onClick={() => setCurrentPage('dashboard')} 
            className={`btn ${currentPage === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>

          <button 
            id="nav-expenses-btn"
            onClick={() => setCurrentPage('expenses')} 
            className={`btn ${currentPage === 'expenses' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
          >
            <Receipt size={20} />
            <span>Expenses</span>
          </button>

          <button 
            id="nav-settings-btn"
            onClick={() => setCurrentPage('settings')} 
            className={`btn ${currentPage === 'settings' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
          >
            <Settings size={20} />
            <span>Settings</span>
          </button>
        </nav>

        {/* User Card & Logout */}
        <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '20px', marginTop: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', padding: '0 8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--card-border)', color: 'var(--primary)' }}>
              <User size={20} />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <h5 style={{ fontSize: '0.9rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }} id="user-header-name">{user?.name}</h5>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', display: 'block' }}>{user?.email}</span>
            </div>
          </div>

          <button 
            id="logout-btn"
            onClick={handleLogout} 
            className="btn btn-secondary" 
            style={{ width: '100%', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fda4af' }}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flexGrow: 1, padding: '40px', overflowY: 'auto', height: '100vh' }}>
        
        {/* Page Switcher */}
        {currentPage === 'dashboard' && (
          <div className="animate-fade-in">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <div>
                <h1 style={{ fontSize: '2rem' }}>Overview Dashboard</h1>
                <p style={{ marginTop: '4px' }}>Welcome back, {user?.name}. Here is your budget status.</p>
              </div>
              <button 
                id="dashboard-add-expense-btn"
                onClick={() => { resetForm(); setShowAddModal(true); }} 
                className="btn btn-primary"
              >
                <Plus size={20} />
                <span>Add Expense</span>
              </button>
            </header>

            {/* Metric Summary Cards */}
            <div className="dashboard-grid">
              <div className="card" id="total-expenses-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.12)', border: '1px solid rgba(99, 102, 241, 0.2)', color: 'var(--primary)' }}>
                  <TrendingUp size={28} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Expenses</span>
                  <h2 style={{ fontSize: '1.8rem', marginTop: '4px' }} id="total-expense-amount">{formatCurrency(stats.total)}</h2>
                </div>
              </div>

              <div className="card" id="monthly-budget-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.2)', color: 'var(--success)' }}>
                  <Calendar size={28} />
                </div>
                <div style={{ flexGrow: 1 }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Monthly Budget Limit</span>
                  <h2 style={{ fontSize: '1.8rem', marginTop: '4px' }}>$300.00</h2>
                </div>
              </div>
            </div>

            {/* Charts & Graphs Section */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', marginBottom: '24px' }}>
              
              {/* Category Breakdown Custom SVG Pie/Donut Chart */}
              <div className="card" id="category-chart-container" style={{ minHeight: '340px', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '20px' }}>Expenses by Category</h3>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexGrow: 1, gap: '40px' }}>
                  
                  {/* SVG Donut */}
                  <div style={{ position: 'relative', width: '180px', height: '180px' }}>
                    {stats.total > 0 ? (
                      <svg width="100%" height="100%" viewBox="0 0 42 42" className="donut-chart">
                        <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="3.5"></circle>
                        {(() => {
                          let accumulatedPercentage = 0;
                          const colors = {
                            Food: '#f59e0b',
                            Transport: '#6366f1',
                            Bills: '#ef4444',
                            Entertainment: '#a855f7',
                            Healthcare: '#10b981',
                            Others: '#9ca3af'
                          };
                          return Object.keys(stats.categoryBreakdown).map((cat, idx) => {
                            const val = stats.categoryBreakdown[cat];
                            const percentage = (val / stats.total) * 100;
                            const strokeDash = `${percentage} ${100 - percentage}`;
                            const strokeOffset = 100 - accumulatedPercentage + 25; // 25 to start at 12 o'clock
                            accumulatedPercentage += percentage;
                            return (
                              <circle 
                                key={cat}
                                cx="21" 
                                cy="21" 
                                r="15.915" 
                                fill="transparent" 
                                stroke={colors[cat] || '#ffffff'} 
                                strokeWidth="3.5" 
                                strokeDasharray={strokeDash} 
                                strokeDashoffset={strokeOffset}
                              />
                            );
                          });
                        })()}
                      </svg>
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data</div>
                    )}
                  </div>

                  {/* Chart Legend */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {categoriesList.map(cat => {
                      const amount = stats.categoryBreakdown[cat] || 0;
                      const percentage = stats.total > 0 ? Math.round((amount / stats.total) * 100) : 0;
                      const colors = {
                        Food: '#f59e0b',
                        Transport: '#6366f1',
                        Bills: '#ef4444',
                        Entertainment: '#a855f7',
                        Healthcare: '#10b981',
                        Others: '#9ca3af'
                      };
                      return (
                        <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                          <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: colors[cat] }} />
                          <span style={{ width: '90px', color: 'var(--text-secondary)' }}>{cat}</span>
                          <span style={{ fontWeight: 700 }}>{percentage}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Quick Summary Aggregated Limits */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '16px' }}>Budget Health</h3>
                  <p style={{ fontSize: '0.9rem', marginBottom: '24px' }}>Keep track of your total limits and alerts.</p>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                      <span>Food Limit ($150.00)</span>
                      <span>{formatCurrency(stats.categoryBreakdown['Food'] || 0)}</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: '#f59e0b', width: `${Math.min(((stats.categoryBreakdown['Food'] || 0) / 15000) * 100, 100)}%`, transition: 'width 0.4s' }} />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                      <span>Bills Limit ($200.00)</span>
                      <span>{formatCurrency(stats.categoryBreakdown['Bills'] || 0)}</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: '#ef4444', width: `${Math.min(((stats.categoryBreakdown['Bills'] || 0) / 20000) * 100, 100)}%`, transition: 'width 0.4s' }} />
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Recent Expenses mini-list */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.15rem' }}>Recent Expenses</h3>
                <button onClick={() => setCurrentPage('expenses')} className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '8px 12px' }}>
                  View All
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Title</th>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Amount</th>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Category</th>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Date</th>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.slice(0, 3).map((exp) => (
                      <tr key={exp._id} className="expense-row" style={{ borderBottom: '1px solid var(--card-border)' }}>
                        <td style={{ padding: '16px', fontWeight: 600 }}>{exp.title}</td>
                        <td style={{ padding: '16px', color: '#fda4af' }}>{formatCurrency(exp.amount)}</td>
                        <td style={{ padding: '16px' }}>
                          <span className={`badge badge-${exp.category.toLowerCase()}`}>
                            {exp.category}
                          </span>
                        </td>
                        <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                          {exp.date ? new Date(exp.date).toLocaleDateString() : '-'}
                        </td>
                        <td style={{ padding: '16px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <button onClick={() => openDetailModal(exp)} className="btn-icon">
                              <Eye size={16} />
                            </button>
                            <button onClick={() => openEditModal(exp)} className="btn-icon">
                              <Edit3 size={16} />
                            </button>
                            <button onClick={() => handleDeleteExpense(exp._id)} className="btn-icon" style={{ color: 'var(--danger)' }}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {expenses.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                          No expenses added yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {currentPage === 'expenses' && (
          <div className="animate-fade-in">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <div>
                <h1 style={{ fontSize: '2rem' }}>All Expenses</h1>
                <p style={{ marginTop: '4px' }}>Add, edit, or filter your transaction records</p>
              </div>
              <button 
                id="expenses-add-expense-btn"
                onClick={() => { resetForm(); setShowAddModal(true); }} 
                className="btn btn-primary"
              >
                <Plus size={20} />
                <span>Add Expense</span>
              </button>
            </header>

            {/* Filter and Search Box */}
            <div className="card" style={{ marginBottom: '24px', padding: '16px 24px' }}>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ flexGrow: 1, position: 'relative' }}>
                  <Search size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
                  <input 
                    id="expense-search-input"
                    type="text" 
                    className="form-control" 
                    placeholder="Search expenses by title..." 
                    style={{ paddingLeft: '48px' }}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div style={{ width: '200px', position: 'relative' }}>
                  <Filter size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
                  <select 
                    id="expense-category-filter"
                    className="form-control" 
                    style={{ paddingLeft: '48px', appearance: 'none' }}
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    {categoriesList.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Expenses Table list */}
            <div className="card">
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Title</th>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Amount</th>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Category</th>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Date</th>
                      <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((exp) => (
                      <tr key={exp._id} className="expense-row" style={{ borderBottom: '1px solid var(--card-border)' }}>
                        <td style={{ padding: '16px', fontWeight: 600 }}>{exp.title}</td>
                        <td style={{ padding: '16px', color: '#fda4af' }}>{formatCurrency(exp.amount)}</td>
                        <td style={{ padding: '16px' }}>
                          <span className={`badge badge-${exp.category.toLowerCase()}`}>
                            {exp.category}
                          </span>
                        </td>
                        <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                          {exp.date ? new Date(exp.date).toLocaleDateString() : '-'}
                        </td>
                        <td style={{ padding: '16px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <button onClick={() => openDetailModal(exp)} className="btn-icon">
                              <Eye size={16} />
                            </button>
                            <button onClick={() => openEditModal(exp)} className="btn-icon">
                              <Edit3 size={16} />
                            </button>
                            <button onClick={() => handleDeleteExpense(exp._id)} className="btn-icon" style={{ color: 'var(--danger)' }}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {expenses.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                          No expenses match the criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {currentPage === 'settings' && (
          <div className="animate-fade-in">
            <header style={{ marginBottom: '32px' }}>
              <h1 style={{ fontSize: '2rem' }}>System Settings</h1>
              <p style={{ marginTop: '4px' }}>Edit user profile and export data backups</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
              
              {/* Profile Card */}
              <div className="card" id="user-profile-section">
                <h3 style={{ fontSize: '1.15rem', marginBottom: '24px' }}>User Profile</h3>
                
                <form onSubmit={handleUpdateProfile} id="profile-form">
                  {profileSuccess && (
                    <div id="profile-success-msg" style={{ padding: '12px', background: 'var(--success-glow)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', color: 'var(--success)', marginBottom: '20px', fontSize: '0.85rem' }}>
                      {profileSuccess}
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label" htmlFor="profile-name">Full Name</label>
                    <input 
                      id="profile-name"
                      type="text" 
                      className="form-control" 
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="profile-email">Email Address</label>
                    <input 
                      id="profile-email"
                      type="email" 
                      className="form-control" 
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '28px' }}>
                    <label className="form-label" htmlFor="profile-password">Update Password</label>
                    <input 
                      id="profile-password"
                      type="password" 
                      className="form-control" 
                      placeholder="Leave blank to keep current"
                      value={profilePassword}
                      onChange={(e) => setProfilePassword(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" id="profile-save-btn">
                    Save Changes
                  </button>
                </form>
              </div>

              {/* Data Utilities */}
              <div className="card" id="export-section" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '16px' }}>Data Utilities</h3>
                  <p style={{ fontSize: '0.9rem', marginBottom: '24px' }}>Download a complete CSV backup of your registered expenses.</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <button 
                    id="export-csv-btn"
                    onClick={handleExportCSV} 
                    className="btn btn-secondary" 
                    style={{ justifyContent: 'center', width: '100%', padding: '16px' }}
                  >
                    <Download size={20} />
                    <span>Export Expenses to CSV</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="modal-overlay" id="add-expense-modal">
          <div className="modal-content animate-fade-in">
            <h3 style={{ marginBottom: '24px' }}>Add New Expense</h3>
            
            <form onSubmit={handleAddExpense} id="add-expense-form">
              {validationError && (
                <div className="validation-error-alert" style={{ padding: '10px', background: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '6px', color: 'var(--danger)', marginBottom: '16px', fontSize: '0.85rem' }}>
                  {validationError}
                </div>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="add-title">Title *</label>
                <input 
                  id="add-title"
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. Walmart Grocery"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '16px' }}>
                <div>
                  <label className="form-label" htmlFor="add-amount">Amount (cents) *</label>
                  <input 
                    id="add-amount"
                    type="number" 
                    className="form-control" 
                    placeholder="e.g. 5000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label" htmlFor="add-category">Category *</label>
                  <select 
                    id="add-category"
                    className="form-control"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categoriesList.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="add-date">Date *</label>
                <input 
                  id="add-date"
                  type="date" 
                  className="form-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '28px' }}>
                <label className="form-label" htmlFor="add-notes">Notes</label>
                <textarea 
                  id="add-notes"
                  className="form-control" 
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  placeholder="Description..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" id="add-expense-submit-btn">
                  Add Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Expense Modal */}
      {showEditModal && (
        <div className="modal-overlay" id="edit-expense-modal">
          <div className="modal-content animate-fade-in">
            <h3 style={{ marginBottom: '24px' }}>Edit Expense</h3>
            
            <form onSubmit={handleEditExpense} id="edit-expense-form">
              {validationError && (
                <div className="validation-error-alert" style={{ padding: '10px', background: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '6px', color: 'var(--danger)', marginBottom: '16px', fontSize: '0.85rem' }}>
                  {validationError}
                </div>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="edit-title">Title *</label>
                <input 
                  id="edit-title"
                  type="text" 
                  className="form-control" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '16px' }}>
                <div>
                  <label className="form-label" htmlFor="edit-amount">Amount (cents) *</label>
                  <input 
                    id="edit-amount"
                    type="number" 
                    className="form-control" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label" htmlFor="edit-category">Category *</label>
                  <select 
                    id="edit-category"
                    className="form-control"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categoriesList.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-date">Date *</label>
                <input 
                  id="edit-date"
                  type="date" 
                  className="form-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '28px' }}>
                <label className="form-label" htmlFor="edit-notes">Notes</label>
                <textarea 
                  id="edit-notes"
                  className="form-control" 
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" id="edit-expense-submit-btn">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Expense Detail Modal */}
      {showDetailModal && selectedExpense && (
        <div className="modal-overlay" id="expense-detail-modal">
          <div className="modal-content animate-fade-in">
            <h3 style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Expense Details</span>
              <span className={`badge badge-${selectedExpense.category.toLowerCase()}`} style={{ fontSize: '0.85rem' }}>
                {selectedExpense.category}
              </span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TITLE</span>
                <h4 style={{ fontSize: '1.2rem', marginTop: '4px' }} id="detail-title">{selectedExpense.title}</h4>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AMOUNT</span>
                  <h4 style={{ fontSize: '1.2rem', marginTop: '4px', color: '#fda4af' }} id="detail-amount">{formatCurrency(selectedExpense.amount)}</h4>
                </div>

                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DATE</span>
                  <h4 style={{ fontSize: '1.1rem', marginTop: '4px' }} id="detail-date">
                    {selectedExpense.date ? new Date(selectedExpense.date).toLocaleDateString() : '-'}
                  </h4>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>NOTES</span>
                <p style={{ marginTop: '4px', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--card-border)', fontSize: '0.9rem' }} id="detail-notes">
                  {selectedExpense.notes || 'No description notes provided.'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
              <button 
                className="btn btn-danger" 
                onClick={() => handleDeleteExpense(selectedExpense._id)}
                id="detail-delete-btn"
              >
                <Trash2 size={16} />
                <span>Delete</span>
              </button>
              
              <div style={{ display: 'inline-flex', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowDetailModal(false)} id="detail-close-btn">
                  Close
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={() => { setShowDetailModal(false); openEditModal(selectedExpense); }}
                >
                  <Edit3 size={16} />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
