import { useEffect, useState } from 'react';
import { HiOutlineBell, HiCheck, HiOutlineTrash } from 'react-icons/hi2';
import { Link } from 'react-router-dom';
import { getNotificationsApi, markAsReadApi, markAllAsReadApi, deleteNotificationApi } from '../api/notificationApi.js';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      setErrorMessage('');
      const { data } = await getNotificationsApi();
      setNotifications(data.data.notifications || []);
      setUnreadCount(data.data.unreadCount || 0);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      setErrorMessage(error.response?.data?.message || 'Unable to load notifications. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markAsReadApi(notificationId);
      setNotifications(prev =>
        prev.map(n => n._id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      window.dispatchEvent(new Event('tgs:notifications-updated'));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadApi();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      window.dispatchEvent(new Event('tgs:notifications-updated'));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      await deleteNotificationApi(notificationId);
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      if (notifications.find(n => n._id === notificationId && !n.read)) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      window.dispatchEvent(new Event('tgs:notifications-updated'));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'Unknown time';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Unknown time';
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getOrderNumber = (orderId) => orderId ? orderId.toString().slice(-8).toUpperCase() : '';

  return (
    <div className="container-tgs page-shell">
      <header className="page-banner flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="page-eyebrow">From our studio</p>
          <h1 className="page-title">
            Your <em className="font-normal italic text-[#742029]">notifications.</em>
          </h1>
          <p className="page-lead">Order updates and little notes from The Gift Shelf.</p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllAsRead}
            className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#742029] underline-offset-4 hover:underline"
          >
            Mark all as read
          </button>
        )}
      </header>

      {isLoading ? (
        <Loader />
      ) : errorMessage ? (
        <div role="alert" className="surface-card">
          <EmptyState
            title="Notifications unavailable"
            description={errorMessage}
            action={<button type="button" onClick={fetchNotifications} className="btn-primary">Try again</button>}
          />
        </div>
      ) : notifications.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            illustration={
              <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#c9a35a]/[0.45] bg-[#fbf5ea] text-[#742029]">
                <HiOutlineBell size={25} strokeWidth={1.4} />
              </div>
            }
            title="No notifications yet"
            description="We'll let you know about your orders and studio updates here."
          />
        </div>
      ) : (
        <div className="border-t border-[#402820]/[0.12]">
          {notifications.map((notification) => {
            if (!notification || !notification._id) return null;
            const isUnread = !notification.read;

            return (
              <article
                key={notification._id}
                className={`flex items-start gap-4 border-b border-[#402820]/[0.12] py-5 ${isUnread ? 'bg-[#fbf5ea]/[0.5]' : ''}`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-2 h-2 w-2 shrink-0 ${isUnread ? 'bg-[#742029]' : 'bg-transparent'}`}
                />
                <div className="min-w-0 flex-1">
                  <h3 className={`font-display text-[18px] leading-snug tracking-[-0.01em] ${isUnread ? 'font-medium text-[#2a1d17]' : 'text-[#402820]/[0.7]'}`}>
                    {notification.title || 'Notification'}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#402820]/[0.65]">{notification.message || ''}</p>
                  {notification.order && notification.order._id && (
                    <Link
                      to={`/account/orders/${notification.order._id}`}
                      className="mt-2 inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#742029] underline-offset-4 hover:underline"
                    >
                      View order #{getOrderNumber(notification.order._id)} →
                    </Link>
                  )}
                  {notification.metadata && typeof notification.metadata === 'object' && (
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      {notification.metadata.googleReviewUrl && (
                        <a
                          href={notification.metadata.googleReviewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[12px] font-medium text-[#742029] underline-offset-4 hover:underline"
                        >
                          Review The Gift Shelf on Google
                        </a>
                      )}
                      {notification.metadata.whatsappUrl && (
                        <a
                          href={notification.metadata.whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[12px] font-medium text-[#12372a] underline-offset-4 hover:underline"
                        >
                          WhatsApp us
                        </a>
                      )}
                      {notification.metadata.cashbackOffer && (
                        <p className="w-full text-[12px] text-[#402820]/[0.6]">{notification.metadata.cashbackOffer}</p>
                      )}
                    </div>
                  )}
                  <p className="mt-2.5 text-[10.5px] uppercase tracking-[0.12em] text-[#402820]/[0.4]">{formatTime(notification.createdAt)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {isUnread && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(notification._id)}
                      className="flex h-8 w-8 items-center justify-center border border-transparent text-[#402820]/[0.4] transition-colors hover:border-[#12372a]/[0.3] hover:text-[#12372a]"
                      title="Mark as read"
                      aria-label="Mark notification as read"
                    >
                      <HiCheck size={17} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(notification._id)}
                    className="flex h-8 w-8 items-center justify-center border border-transparent text-[#402820]/[0.4] transition-colors hover:border-[#8e1b32]/[0.3] hover:text-[#8e1b32]"
                    title="Delete"
                    aria-label="Delete notification"
                  >
                    <HiOutlineTrash size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
