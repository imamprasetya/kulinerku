import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { CustomerSection } from './components/CustomerSection';
import { OrderSection } from './components/OrderSection';

type ActiveTab = 'dashboard' | 'customers' | 'orders';

function AppContent() {
  const { customers, orders, loading, error, clearError } = useApp();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [filterCustomerId, setFilterCustomerId] = useState<string | null>(null);

  const handleViewCustomerOrders = (customerId: string) => {
    setFilterCustomerId(customerId);
    setActiveTab('orders');
  };

  const handleClearOrderFilter = () => {
    setFilterCustomerId(null);
  };

  // Metrik Statistik
  const totalCustomers = customers.length;
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total_price, 0);
  const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  // Data Terbaru (Diurutkan berdasarkan tanggal dibuat)
  const recentCustomers = [...customers]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const getCustomerName = (custId: string): string => {
    const cust = customers.find(c => c.id === custId);
    return cust ? cust.name : 'Unknown Customer';
  };

  if (loading) {
    return (
      <div className="spinner-container" style={{ height: '100vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Navigasi Sidebar */}
      <aside className="sidebar">
        <div className="logo-container">
          <span className="logo-text">KULINERKU</span>
        </div>

        <nav className="nav-links">
          <li className="nav-item">
            <button
              className={`nav-button ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="9"></rect>
                <rect x="14" y="3" width="7" height="5"></rect>
                <rect x="14" y="12" width="7" height="9"></rect>
                <rect x="3" y="16" width="7" height="5"></rect>
              </svg>
              Dashboard
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-button ${activeTab === 'customers' ? 'active' : ''}`}
              onClick={() => setActiveTab('customers')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              Customers
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-button ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              Orders
            </button>
          </li>
        </nav>
      </aside>

      {/* Area Konten Utama */}
      <main className="main-content">
        {error && (
          <div className="alert-banner alert-danger flex-between">
            <div className="flex-gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{error}</span>
            </div>
            <button className="close-btn" style={{ fontSize: '1rem' }} onClick={clearError}>&times;</button>
          </div>
        )}

        {/* Pengendali Pergantian Tab */}
        {activeTab === 'dashboard' && (
          <div>
            <div className="page-header">
              <div>
                <h2 className="page-title">Executive Dashboard</h2>
                <p className="page-subtitle">Ringkasan operasional dan metrik utama bisnis Anda</p>
              </div>
            </div>

            {/* Kartu-kartu Metrik */}
            <div className="stats-grid">
              <div className="glass-card stat-card">
                <span className="stat-title">Customers</span>
                <span className="stat-value">{totalCustomers}</span>
                <span className="stat-desc">Total customer terdaftar</span>
              </div>
              <div className="glass-card stat-card">
                <span className="stat-title">Orders</span>
                <span className="stat-value">{totalOrders}</span>
                <span className="stat-desc">Jumlah transaksi sukses</span>
              </div>
              <div className="glass-card stat-card">
                <span className="stat-title">Total Revenue</span>
                <span className="stat-value" style={{ color: 'var(--success)' }}>
                  Rp {totalRevenue.toLocaleString('id-ID')}
                </span>
                <span className="stat-desc">Total nominal transaksi bruto</span>
              </div>
              <div className="glass-card stat-card">
                <span className="stat-title">Avg Order Value</span>
                <span className="stat-value">
                  Rp {averageOrderValue.toLocaleString('id-ID')}
                </span>
                <span className="stat-desc">Rata-rata belanja per order</span>
              </div>
            </div>

            {/* Grid Daftar Data Terbaru */}
            <div className="content-grid">
              <div className="glass-card">
                <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Transaksi Terbaru</h3>
                  <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setActiveTab('orders')}>
                    Lihat Semua
                  </button>
                </div>

                {recentOrders.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>Belum ada order.</p>
                ) : (
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map(order => (
                          <tr key={order.id}>
                            <td style={{ fontWeight: 600 }}>{getCustomerName(order.customer_id)}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                                {order.items.slice(0, 2).map((item, idx) => (
                                  <span key={idx} className="badge badge-purple">{item}</span>
                                ))}
                                {order.items.length > 2 && <span className="badge badge-blue">+{order.items.length - 2}</span>}
                              </div>
                            </td>
                            <td style={{ fontWeight: 650, color: 'var(--success)' }}>
                              Rp {order.total_price.toLocaleString('id-ID')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="glass-card">
                <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Customer Baru</h3>
                  <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setActiveTab('customers')}>
                    Lihat Semua
                  </button>
                </div>

                {recentCustomers.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>Belum ada customer.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {recentCustomers.map(c => (
                      <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.925rem' }}>{c.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{c.email}</div>
                        </div>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', height: 'fit-content' }}
                          onClick={() => handleViewCustomerOrders(c.id)}
                        >
                          Lihat Order
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <CustomerSection onViewOrders={handleViewCustomerOrders} />
        )}

        {activeTab === 'orders' && (
          <OrderSection
            initialFilterCustomerId={filterCustomerId}
            onClearInitialFilter={handleClearOrderFilter}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
