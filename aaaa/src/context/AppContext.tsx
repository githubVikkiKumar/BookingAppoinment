import React, { createContext, useEffect, useState, type ReactNode } from 'react';

interface Patient {
  id: string;
  name: string;
  age?: number;
  condition?: string;
  status?: 'Critical' | 'Stable' | 'Recovery';
  email?: string;
  phone?: string;
}

interface Appointment {
  id: string;
  patientName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  patientKey?: string;
}

interface Notification {
  id: string;
  message: string;
  type: 'appointment' | 'update' | 'alert';
  read: boolean;
  createdAt?: string;
}

interface AppContextType {
  patients: Patient[];
  setPatients: React.Dispatch<React.SetStateAction<Patient[]>>;
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  markNotificationRead: (id: string) => void;
  addNotification: (notif: Omit<Notification, 'id'>) => void;
  loadNotificationsForDoctor: (doctorId: string) => void;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  refreshData: () => Promise<void>;
  selectedPatientId: string | null;
  setSelectedPatientId: React.Dispatch<React.SetStateAction<string | null>>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>([]);

  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // Utilities for per-doctor localStorage persistence
  const getDoctorIdFromLocalStorage = (): string | null => {
    try {
      const doctorData = JSON.parse(localStorage.getItem('doctorData') || '{}');
      return doctorData?._id || doctorData?.id || null;
    } catch {
      return null;
    }
  };

  const storageKeyForDoctor = (doctorId: string) => `doctorNotifications_${doctorId}`;

  const loadNotificationsForDoctor = async (doctorId: string) => {
    if (!doctorId) {
      console.log('🔔 No doctor ID provided, skipping notification load');
      return;
    }
    
    try {
      // First load from localStorage for immediate display
      const raw = localStorage.getItem(storageKeyForDoctor(doctorId));
      const parsed: Notification[] = raw ? JSON.parse(raw) : [];
      setNotifications(parsed);
      console.log('🔔 Loaded local notifications:', parsed.length);
      
      // Then fetch from server for latest data
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('🔔 No token found, skipping server fetch');
        return;
      }
      
      console.log('🔔 Fetching notifications from server for doctor:', doctorId);
      
      // Add timeout and better error handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      
      const response = await fetch(`http://localhost:5000/api/doctors/${doctorId}/notifications`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        console.log('🔔 Server notifications received:', data.notifications?.length || 0);
        
        if (data.notifications) {
          const serverNotifications: Notification[] = data.notifications.map((n: any) => ({
            id: n._id,
            message: n.message,
            type: (n.type || 'update') as any,
            read: !!n.read,
            createdAt: n.createdAt,
          }));
          
          setNotifications(serverNotifications);
          persistNotifications(doctorId, serverNotifications);
          console.log('🔔 Notifications updated from server:', serverNotifications.length);
        }
      } else {
        console.error('❌ Failed to fetch notifications from server:', response.status);
      }
    } catch (error: any) {
      console.error('❌ Error loading notifications:', error);
      
      // Don't clear notifications on network error, keep local ones
      if (error.name === 'AbortError') {
        console.log('🔔 Notification fetch timed out, keeping local notifications');
      } else if (error.message?.includes('Failed to fetch')) {
        console.log('🔔 Server connection failed, keeping local notifications');
      } else if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        console.log('🔔 Unauthorized access, keeping local notifications');
      } else if (error.message?.includes('403') || error.message?.includes('Forbidden')) {
        console.log('🔔 Access forbidden, keeping local notifications');
      } else {
        console.log('🔔 Other error, keeping local notifications');
      }
      
      // Never clear notifications on error, always keep local ones
      // setNotifications([]); // Commented out to prevent clearing
    }
  };

  const persistNotifications = (doctorId: string, list: Notification[]) => {
    try {
      localStorage.setItem(storageKeyForDoctor(doctorId), JSON.stringify(list));
    } catch {
      // ignore
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => {
      const updated = prev.map(notif => notif.id === id ? { ...notif, read: true } : notif);
      const doctorId = getDoctorIdFromLocalStorage();
      if (doctorId) persistNotifications(doctorId, updated);
      return updated;
    });
  };

  const addNotification = (notif: Omit<Notification, 'id'>) => {
    const doctorId = getDoctorIdFromLocalStorage();
    const newItem: Notification = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      ...notif,
      createdAt: notif.createdAt || new Date().toISOString(),
    };
    setNotifications(prev => {
      const updated = [newItem, ...prev];
      if (doctorId) persistNotifications(doctorId, updated);
      return updated;
    });
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status']) => {
    // Optimistic update
    setAppointments(prev => prev.map(appt => appt.id === id ? { ...appt, status } : appt));
    // Persist to backend
    try {
      const token = localStorage.getItem('token');
      fetch(`http://localhost:5000/api/appointments/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      }).catch(() => {});
    } catch {}
  };

  // Fetch appointments for current doctor and derive patients
  const fetchDoctorData = async () => {
    try {
      const token = localStorage.getItem('token') || '';
      const doctorData = JSON.parse(localStorage.getItem('doctorData') || '{}');
      const doctorId = doctorData?._id || doctorData?.id;
      if (!doctorId || !token) return;

      const res = await fetch(`http://localhost:5000/api/appointments/doctor/${doctorId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) return;
      const data = await res.json();
      const list = (data.appointments || []).map((a: any) => {
        const dateObj = new Date(a.appointmentDate);
        const yyyy = dateObj.getFullYear();
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const key = a.userId?._id || a.patientEmail || a.patientName;
        return {
          id: a._id,
          patientName: a.patientName || (a.userId?.name || 'Patient'),
          date: `${yyyy}-${mm}-${dd}`,
          time: a.appointmentTime,
          status: a.appointmentStatus,
          patientKey: key,
        } as Appointment;
      });
      setAppointments(list);

      // Derive patient records (unique by userId or patientName)
      const map = new Map<string, Patient>();
      (data.appointments || []).forEach((a: any) => {
        const key = a.userId?._id || a.patientEmail || a.patientName;
        if (!map.has(key)) {
          map.set(key, {
            id: key,
            name: a.userId?.name || a.patientName,
            age: a.age,
            email: a.userId?.email || a.patientEmail,
            phone: a.userId?.phone || a.patientPhone,
          });
        }
      });
      setPatients(Array.from(map.values()));
    } catch (e) {
      // silent
    }
  };

  const refreshData = async () => {
    await fetchDoctorData();
  };

  useEffect(() => {
    // initial load
    fetchDoctorData();
    // polling for near-real-time updates (every 30 seconds instead of 5 to reduce server load)
    const interval = setInterval(fetchDoctorData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AppContext.Provider value={{
      patients, setPatients,
      appointments, setAppointments,
      notifications, setNotifications,
      markNotificationRead,
      addNotification,
      loadNotificationsForDoctor,
      updateAppointmentStatus,
      refreshData,
      selectedPatientId, setSelectedPatientId
    }}>
      {children}
    </AppContext.Provider>
  );
};

export default AppProvider;