import { useState, type FormEvent } from 'react';
import { useApp } from '../context/AppContext';

interface CustomerSectionProps {
  onViewOrders: (customerId: string) => void;
}

export function CustomerSection({ onViewOrders }: CustomerSectionProps) {
  const { customers, orders, addCustomer } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // State Formulir Tambah Customer
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter Data Customer berdasarkan pencarian
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  const getCustomerOrderCount = (customerId: string): number => {
    return orders.filter(o => o.customer_id === customerId).length;
  };

  const getCustomerTotalSpending = (customerId: string): number => {
    return orders
      .filter(o => o.customer_id === customerId)
      .reduce((sum, o) => sum + o.total_price, 0);
  };

  const handleOpenModal = () => {
    setName('');
    setEmail('');
    setPhone('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validasi Kolom Input
    if (!name.trim()) return setFormError('Nama lengkap wajib diisi');
    if (!email.trim()) return setFormError('Email wajib diisi');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setFormError('Format email tidak valid');
    }
    if (!phone.trim()) return setFormError('Nomor telepon wajib diisi');
    if (!/^\+?[0-9\s\-()]{7,20}$/.test(phone)) {
      return setFormError('Nomor telepon tidak valid (7 sampai 20 digit)');
    }

    setIsSubmitting(true);
    try {
      await addCustomer({ name: name.trim(), email: email.trim(), phone: phone.trim() });
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Gagal menambahkan customer baru');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Customers</h2>
          <p className="page-subtitle">Kelola dan pantau basis data pelanggan Anda</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenModal}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Tambah Customer
        </button>
      </div>

      {/* Input Pencarian */}
      <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
        <div className="flex-gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-secondary)' }}>
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="form-control"
            style={{ border: 'none', background: 'transparent', boxShadow: 'none', padding: '0.25rem' }}
            placeholder="Cari customer berdasarkan nama, email, atau telepon..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Daftar Customer */}
      {filteredCustomers.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Customer tidak ditemukan.
        </div>
      ) : (
        <div className="customer-grid">
          {filteredCustomers.map(customer => (
            <div key={customer.id} className="glass-card customer-card">
              <div className="customer-info">
                <h3>{customer.name}</h3>
                <p className="flex-gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                  {customer.email}
                </p>
                <p className="flex-gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                  {customer.phone}
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }} className="flex-between">
                <div>
                  <span className="badge badge-blue">{getCustomerOrderCount(customer.id)} Order</span>
                  <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginLeft: '0.5rem', fontWeight: 600 }}>
                    Rp {getCustomerTotalSpending(customer.id).toLocaleString('id-ID')}
                  </span>
                </div>

                <button
                  className="btn btn-secondary"
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                  onClick={() => onViewOrders(customer.id)}
                >
                  Lihat Order
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah Customer */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Tambah Customer Baru</h3>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>

            <form onSubmit={handleSubmit}>
              {formError && (
                <div className="alert-banner alert-danger" style={{ fontSize: '0.85rem', padding: '0.75rem' }}>
                  {formError}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Nama Pengguna"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Alamat Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="Contoh: nama@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nomor Telepon</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Contoh: +62812345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Menyimpan...' : 'Tambah Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
