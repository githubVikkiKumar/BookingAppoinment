import React, { useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';

const Notifications: React.FC = () => {
  const context = useContext(AppContext);
  if (!context) return null;
  const { notifications, markNotificationRead, setNotifications } = context;

  useEffect(() => {
    const fetchServerNotifications = async () => {
      try {
        const doctorData = JSON.parse(localStorage.getItem('doctorData') || '{}');
        const token = localStorage.getItem('token');
        const doctorId = doctorData?._id || doctorData?.id;
        if (!doctorId || !token) return;
        const res = await fetch(`http://localhost:5000/api/doctors/${doctorId}/notifications`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.notifications) {
            setNotifications(data.notifications.map((n: any) => ({
              id: n._id,
              message: n.message,
              type: (n.type || 'update') as any,
              read: !!n.read,
              createdAt: n.createdAt,
            })));
          }
        }
      } catch {}
    };
    fetchServerNotifications();
  }, [setNotifications]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
      <ul className="space-y-4">
        {notifications.map(notif => (
          <li key={notif.id} className={`p-4 rounded-lg shadow-md ${notif.read ? 'bg-gray-50' : 'bg-white'}`}>
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-800">{notif.message}</p>
                <p className="text-sm text-gray-500 capitalize">{notif.type}</p>
              </div>
              {!notif.read && (
                <button onClick={() => markNotificationRead(notif.id)} className="text-blue-600 hover:underline text-sm">Mark as read</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Notifications;