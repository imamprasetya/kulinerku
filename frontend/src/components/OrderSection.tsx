import { useState, useEffect, type FormEvent } from 'react';
import { useApp } from '../context/AppContext';

interface OrderSectionProps {
  initialFilterCustomerId?: string | null;
  onClearInitialFilter?: () => void;
}

export function OrderSection({ initialFilterCustomerId = null, onClearInitialFilter }: OrderSectionProps) {
  const { customers, orders, addOrder } = useApp();
  const [selectedFilterCustId, setSelectedFilterCustId] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // State Formulir Tambah Order
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState<string[]>(['']);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sinkronkan filter awal jika ada dari props
  useEffect(() => {
    if (initialFilterCustomerId) {
      setSelectedFilterCustId(initialFilterCustomerId);
    }
  }, [initialFilterCustomerId]);

  const handleClearFilter = () => {
    setSelectedFilterCustId('all');
    if (onClearInitialFilter) {
      onClearInitialFilter();
    }
  };

  // Filter daftar transaksi berdasarkan customer
  const filteredOrders = orders.filter(order => {
    if (selectedFilterCustId === 'all') return true;
    return order.customer_id === selectedFilterCustId;
  });

  const getCustomerName = (custId: string): string => {
    const cust = customers.find(c => c.id === custId);
    return cust ? cust.name : 'Unknown Customer';
  };

  const handleOpenModal = () => {
    setCustomerId(customers.length > 0 ? customers[0].id : '');
    setItems(['']);
    setTotalPrice(0);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleAddItemField = () => {
    setItems([...items, '']);
  };

  const handleRemoveItemField = (index: number) => {
    if (items.length === 1) return;
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const handleItemChange = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    setItems(newItems);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validasi Kolom Input
    if (!customerId) return setFormError('Silakan pilih customer');
    
    const cleanItems = items.map(item => item.trim()).filter(item => item !== '');
    if (cleanItems.length === 0) {
      return setFormError('Silakan masukkan minimal satu nama item');
    }

    if (totalPrice <= 0 || isNaN(totalPrice)) {
      return setFormError('Total harga harus bernilai positif');
    }

    setIsSubmitting(true);
    try {
      await addOrder({
        customer_id: customerId,
        items: cleanItems,
        total_price: Number(totalPrice)
      });
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Gagal menambahkan order baru');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Orders</h2>
          <p className="page-subtitle">Lacak struk belanja dan transaksi Anda</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleOpenModal}
          disabled={customers.length === 0}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Tambah Order
        </button>
      </div>

      {customers.length === 0 && (
        <div className="alert-banner alert-danger" style={{ marginBottom: '1.5rem' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          Anda harus menambahkan minimal satu customer sebelum membuat order baru.
        </div>
      )}

      {/* Kontrol Filter dan Reset */}
      <div className="glass-card flex-between" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
        <div className="flex-gap-2">
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Filter berdasarkan Customer:</span>
          <select 
            className="form-control" 
            style={{ width: 'auto', padding: '0.4rem 1.5rem 0.4rem 0.75rem', height: 'auto' }}
            value={selectedFilterCustId}
            onChange={(e) => setSelectedFilterCustId(e.target.value)}
          >
            <option value="all">Semua Customer</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {selectedFilterCustId !== 'all' && (
          <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={handleClearFilter}>
            Hapus Filter
          </button>
        )}
      </div>

      {/* Tabel Transaksi Order */}
      {filteredOrders.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Order tidak ditemukan.
        </div>
      ) : (
        <div className="glass-card table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>ID Order</th>
                <th>Customer</th>
                <th>Item Belanjaan</th>
                <th>Total Harga</th>
                <th>Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                    {order.id.slice(0, 8)}...
                  </td>
                  <td style={{ fontWeight: 600 }}>{getCustomerName(order.customer_id)}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {order.items.map((item, idx) => (
                        <span key={idx} className="badge badge-purple">{item}</span>
                      ))}
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--success)' }}>
                    Rp {order.total_price.toLocaleString('id-ID')}
                  </td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {new Date(order.createdAt).toLocaleString('id-ID', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Buat Order Baru */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '550px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Buat Order Baru</h3>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>

            <form onSubmit={handleSubmit}>
              {formError && (
                <div className="alert-banner alert-danger" style={{ fontSize: '0.85rem', padding: '0.75rem' }}>
                  {formError}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Customer</label>
                <select
                  className="form-control"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  disabled={isSubmitting}
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Item Belanjaan</label>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                    onClick={handleAddItemField}
                    disabled={isSubmitting}
                  >
                    + Tambah Baris Item
                  </button>
                </div>
                
                <div className="items-builder">
                  {items.map((item, idx) => (
                    <div key={idx} className="item-row">
                      <input
                        type="text"
                        className="form-control"
                        placeholder={`Nama Item #${idx + 1}`}
                        value={item}
                        onChange={(e) => handleItemChange(idx, e.target.value)}
                        disabled={isSubmitting}
                      />
                      <button 
                        type="button" 
                        className="btn btn-danger" 
                        style={{ padding: '0.5rem 0.75rem' }} 
                        onClick={() => handleRemoveItemField(idx)}
                        disabled={items.length === 1 || isSubmitting}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Total Harga (IDR)</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Contoh: 500000"
                  value={totalPrice || ''}
                  onChange={(e) => setTotalPrice(Number(e.target.value))}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
