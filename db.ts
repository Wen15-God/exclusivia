import { Customer, Region } from '../types';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, onSnapshot, addDoc, query, orderBy, Timestamp } from 'firebase/firestore';

const STORAGE_KEY_CONFIG = 'salespilot_firebase_config';
const STORAGE_KEY_DATA = 'customers';

// --- MOCK DATA FOR INITIAL LOCAL LOAD ---
const MOCK_CUSTOMERS: Customer[] = [
  { id: '1', name: 'Sarah Mitchell', email: 'sarah.m@example.com.au', phone: '+61 412 345 678', company: 'Mitchell Designs', status: 'Active', lastOrderDate: '2024-03-10', region: Region.AU },
  { id: '2', name: 'James O\'Connor', email: 'j.oconnor@sydneytech.com', phone: '+61 498 765 432', company: 'Sydney Tech', status: 'Lead', lastOrderDate: '2024-02-28', region: Region.AU },
  { id: '6', name: 'Tan Wei Ming', email: 'weiming.tan@sgcorp.com', phone: '+65 9123 4567', company: 'SG Corp', status: 'Active', lastOrderDate: '2024-03-12', region: Region.SG },
];

class DatabaseService {
  private db: any = null; // Firestore instance
  private isCloudEnabled = false;

  constructor() {
    this.initialize();
  }

  private initialize() {
    const savedConfig = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig);
        if (!getApps().length) {
           const app = initializeApp(config);
           this.db = getFirestore(app);
        } else {
           this.db = getFirestore(getApps()[0]);
        }
        this.isCloudEnabled = true;
      } catch (e) {
        console.error("Firebase init failed", e);
        this.isCloudEnabled = false;
      }
    } else {
        // Initialize LocalStorage with mock data if empty
        const stored = localStorage.getItem(STORAGE_KEY_DATA);
        if (!stored) {
            localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(MOCK_CUSTOMERS));
        }
    }
  }

  public isConfigured(): boolean {
    return this.isCloudEnabled;
  }

  public async saveConfig(configStr: string): Promise<boolean> {
    try {
        const config = JSON.parse(configStr);
        if (!config.projectId) throw new Error("Invalid Config");
        localStorage.setItem(STORAGE_KEY_CONFIG, configStr);
        return true;
    } catch (e) {
        return false;
    }
  }

  public clearConfig() {
    localStorage.removeItem(STORAGE_KEY_CONFIG);
    window.location.reload();
  }

  subscribeToCustomers(onUpdate: (customers: Customer[]) => void): () => void {
    if (this.isCloudEnabled && this.db) {
      try {
        const q = query(collection(this.db, 'customers'), orderBy('lastOrderDate', 'desc'));
        return onSnapshot(q, (snapshot) => {
          const customers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Customer[];
          onUpdate(customers);
        }, () => this.loadLocal(onUpdate));
      } catch (e) {
        return () => {};
      }
    } else {
      this.loadLocal(onUpdate);
      const interval = setInterval(() => this.loadLocal(onUpdate), 1000);
      return () => clearInterval(interval);
    }
  }

  private loadLocal(onUpdate: (customers: Customer[]) => void) {
    const stored = localStorage.getItem(STORAGE_KEY_DATA);
    if (stored) onUpdate(JSON.parse(stored));
  }

  async addCustomer(customerData: Omit<Customer, 'id'>): Promise<void> {
    if (this.isCloudEnabled && this.db) {
      try {
        await addDoc(collection(this.db, 'customers'), { ...customerData, createdAt: Timestamp.now() });
      } catch (e) {
        this.addCustomerLocal(customerData);
      }
    } else {
      this.addCustomerLocal(customerData);
    }
  }

  private addCustomerLocal(customerData: Omit<Customer, 'id'>) {
      const stored = localStorage.getItem(STORAGE_KEY_DATA);
      const customers: Customer[] = stored ? JSON.parse(stored) : [];
      customers.unshift({ ...customerData, id: Math.random().toString(36).substr(2, 9) });
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(customers));
  }
}

export const db = new DatabaseService();