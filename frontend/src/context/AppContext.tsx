import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customer_id: string;
  items: string[];
  total_price: number;
  createdAt: string;
}

interface AppContextType {
  customers: Customer[];
  orders: Order[];
  loading: boolean;
  error: string | null;
  addCustomer: (customerData: Omit<Customer, 'id' | 'createdAt'>) => Promise<Customer>;
  addOrder: (orderData: Omit<Order, 'id' | 'createdAt'>) => Promise<Order>;
  refreshData: () => Promise<void>;
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const API_BASE_URL = 'http://localhost:3000';

export function AppProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [custRes, orderRes] = await Promise.all([
        fetch(`${API_BASE_URL}/customers`),
        fetch(`${API_BASE_URL}/orders`)
      ]);

      if (!custRes.ok || !orderRes.ok) {
        throw new Error('Failed to retrieve data from server');
      }

      const custData = await custRes.json();
      const orderData = await orderRes.json();

      setCustomers(custData.data || []);
      setOrders(orderData.data || []);
    } catch (err: any) {
      setError(err.message || 'An error occurred while communicating with the server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const addCustomer = async (customerData: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer> => {
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerData)
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Failed to add customer');
      }

      const newCustomer = result.data;
      setCustomers(prev => [...prev, newCustomer]);
      return newCustomer;
    } catch (err: any) {
      setError(err.message || 'An error occurred while creating customer');
      throw err;
    }
  };

  const addOrder = async (orderData: Omit<Order, 'id' | 'createdAt'>): Promise<Order> => {
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Failed to add order');
      }

      const newOrder = result.data;
      setOrders(prev => [...prev, newOrder]);
      return newOrder;
    } catch (err: any) {
      setError(err.message || 'An error occurred while creating order');
      throw err;
    }
  };

  const clearError = () => setError(null);

  return (
    <AppContext.Provider value={{
      customers,
      orders,
      loading,
      error,
      addCustomer,
      addOrder,
      refreshData,
      clearError
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
