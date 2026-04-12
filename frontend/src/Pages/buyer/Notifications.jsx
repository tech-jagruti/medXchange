import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axiosConfig';
import { Bell, Check, RefreshCw } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await API.get('/buyer/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.notifications?.filter(n => !n.is_read).length || 0);
      }
    } catch (err) {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await API.put(`/buyer/notifications/${notificationId}/read`);
      setNotifications(nots => 
        nots.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      toast.success('Marked as read');
    } catch (err) {
      toast.error('Failed to mark as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      setMarkingAll(true);
      // Optimistically update UI
      const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
      for (const id of unreadIds) {
        await API.put(`/buyer/notifications/${id}/read`);
      }
      setNotifications(nots => nots.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Failed to mark all as read');
    } finally {
      setMarkingAll(false);
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#016B61]"></div>
      </div>
    );
  }

  const unreadNotifications = notifications.filter(n => !n.is_read);
  const hasUnread = unreadCount > 0;

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#016B61]/10 rounded-2xl flex items-center justify-center">
            <Bell className="text-[#016B61]" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-800">Notifications</h1>
            <p className="text-slate-500 font-bold">{unreadNotifications.length} unread</p>
          </div>
        </div>
        <button
          onClick={markAllAsRead}
          disabled={markingAll || !hasUnread}
          className="flex items-center gap-2 px-6 py-3 bg-[#016B61]/10 text-[#016B61] font-bold rounded-2xl hover:bg-[#016B61]/20 transition-all disabled:opacity-50"
        >
          {markingAll ? (
            <RefreshCw className="animate-spin" size={18} />
          ) : (
            <Check size={18} />
          )}
          Mark All Read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-20 text-center shadow-sm">
          <Bell className="mx-auto text-slate-300 mb-6" size={64} />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">No notifications yet</h2>
          <p className="text-slate-500 text-lg">You'll see updates about your orders here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`group bg-white p-6 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all cursor-pointer border-l-4 ${
                !notification.is_read
                  ? 'border-[#016B61] hover:shadow-[#016B61]/10'
                  : 'bg-slate-50 border-slate-200 border-l-4'
              }`}
              onClick={() => !notification.is_read && markAsRead(notification.id)}
            >
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 w-3 h-3 rounded-full mt-1.5 ${
                  !notification.is_read ? 'bg-[#016B61]' : 'bg-slate-300'
                }`}></div>
                <div className="flex-1 min-w-0">
                  <p className={`font-bold leading-relaxed line-clamp-2 mb-2 ${
                    !notification.is_read ? 'text-slate-800' : 'text-slate-600'
                  }`}>
                    {notification.message}
                  </p>
                  <p className={`text-xs font-bold uppercase tracking-wider ${
                    !notification.is_read ? 'text-[#016B61]' : 'text-slate-400'
                  }`}>
                    {formatTimeAgo(notification.created_at)}
                    {notification.is_read && ' • read'}
                  </p>
                </div>
                {!notification.is_read && (
                  <div className="flex-shrink-0 ml-2">
                    <Check className="text-[#016B61]/50 group-hover:text-[#016B61] transition-colors" size={20} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;

