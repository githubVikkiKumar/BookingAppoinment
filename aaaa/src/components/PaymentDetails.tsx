import React, { useContext, useEffect, useMemo, useState } from 'react';
import { AppContext } from '../context/AppContext';

interface BackendAppointment {
  _id: string;
  patientName: string;
  consultationFee: number | string;
  paymentMethod: 'card' | 'upi' | 'netbanking' | 'wallet' | 'cash';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  appointmentDate: string;
  appointmentTime: string;
  createdAt?: string;
}

const PaymentDetails: React.FC = () => {
  const context = useContext(AppContext);
  if (!context) return null;
  const { setNotifications } = context as any;

  const [rows, setRows] = useState<BackendAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const doctorData = JSON.parse(localStorage.getItem('doctorData') || '{}');
        const doctorId = doctorData?.id || doctorData?._id;
        if (!token || !doctorId) {
          setError('Not authenticated');
          setLoading(false);
          return;
        }
        const res = await fetch(`http://localhost:5000/api/appointments/doctor/${doctorId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) {
          const e = await res.json().catch(() => ({}));
          throw new Error(e.error || 'Failed to fetch payments');
        }
        const data = await res.json();
        const list = (data.appointments || []) as BackendAppointment[];
        setRows(list);

        // Add notifications for paid items if missing
        setNotifications((prev: any[]) => {
          const have = new Set(prev.map((n: any) => n.id));
          const adds = list.filter(a => a.paymentStatus === 'paid').map(a => ({
            id: `pay_${a._id}`,
            message: `Payment received: Rs ${Number(String(a.consultationFee).replace(/[^0-9]/g, '')) || 0} from ${a.patientName}`,
            type: 'update' as const,
            read: false,
          })).filter(n => !have.has(n.id));
          return [...adds, ...prev].slice(0, 50);
        });
      } catch (e: any) {
        setError(e.message || 'Error loading payments');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [setNotifications]);

  const paidTotal = useMemo(() => rows
    .filter(r => r.paymentStatus === 'paid')
    .reduce((sum, r) => sum + (Number(String(r.consultationFee).replace(/[^0-9]/g, '')) || 0), 0), [rows]);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">Payment Details</h1>
        <div className="bg-white p-6 rounded-lg shadow-md">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">Payment Details</h1>
        <div className="bg-white p-6 rounded-lg shadow-md text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Payment Details</h1>
        <div className="text-sm text-gray-600">Total Paid: <span className="font-semibold text-green-700">Rs {paidTotal}</span></div>
      </div>
      <div className="overflow-x-auto bg-white rounded-lg shadow-md">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left">Patient</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Time</th>
              <th className="px-4 py-2 text-left">Method</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => {
              const amount = Number(String(r.consultationFee).replace(/[^0-9]/g, '')) || 0;
              const dateStr = r.appointmentDate ? new Date(r.appointmentDate).toISOString().slice(0,10) : '';
              return (
                <tr key={r._id} className="border-t">
                  <td className="px-4 py-2">{r.patientName}</td>
                  <td className="px-4 py-2">{dateStr}</td>
                  <td className="px-4 py-2">{r.appointmentTime}</td>
                  <td className="px-4 py-2 capitalize">{r.paymentMethod}</td>
                  <td className="px-4 py-2 capitalize">{r.paymentStatus}</td>
                  <td className="px-4 py-2 font-semibold">Rs {amount}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentDetails;


