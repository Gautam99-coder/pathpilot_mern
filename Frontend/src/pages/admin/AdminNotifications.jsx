import { apiFetch } from '@/api';
import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';

const formatDate = value =>
  new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

export default function AdminNotifications() {
  const [contacts, setContacts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [replyingId, setReplyingId] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'broadcast',
    audience: 'all'
  });

  const token = localStorage.getItem('token');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [contactsRes, notificationsRes] = await Promise.all([
        apiFetch('/api/admin/contacts', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/admin/notifications', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      const contactsData = await contactsRes.json();
      const notificationsData = await notificationsRes.json();

      if (!contactsRes.ok) throw new Error(contactsData.message || 'Failed to load contacts');
      if (!notificationsRes.ok) throw new Error(notificationsData.message || 'Failed to load notifications');

      setContacts(Array.isArray(contactsData) ? contactsData : []);
      setNotifications(Array.isArray(notificationsData) ? notificationsData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const submitNotification = async e => {
    e.preventDefault();

    if (!form.title.trim() || !form.message.trim()) {
      setError('Title and message are required');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setMessage('');

      const res = await apiFetch('/api/admin/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: form.title.trim(),
          message: form.message.trim(),
          type: form.type,
          audience: form.audience
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to send notification');

      setForm({ title: '', message: '', type: 'broadcast', audience: 'all' });
      setMessage('Notification sent successfully');
      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateContact = async (contactId, status) => {
    try {
      const res = await apiFetch(`/api/admin/contacts/${contactId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update contact');

      setContacts(current => current.map(contact => (contact._id === contactId ? data : contact)));
    } catch (err) {
      setError(err.message);
    }
  };

  const sendReply = async contactId => {
    const reply = (replyDrafts[contactId] || '').trim();

    if (!reply) {
      setError('Reply message is required');
      return;
    }

    try {
      setReplyingId(contactId);
      setError('');
      setMessage('');

      const res = await apiFetch(`/api/admin/contacts/${contactId}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reply })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to send reply');

      setContacts(current => current.map(contact => (contact._id === contactId ? data : contact)));
      setReplyDrafts(current => ({ ...current, [contactId]: '' }));
      setMessage('Reply sent successfully');
      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setReplyingId('');
    }
  };

  const markNotificationRead = async notificationId => {
    try {
      const res = await apiFetch(`/api/admin/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to mark notification as read');

      setNotifications(current =>
        current.map(notification => (notification._id === notificationId ? data : notification))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const newContacts = contacts.filter(contact => contact.status === 'new').length;
  const unreadNotifications = notifications.filter(notification => !notification.isRead).length;

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[var(--page-border)] bg-[var(--page-card)]/90 px-6 backdrop-blur-md">
          <nav className="flex items-center text-sm text-[var(--page-subtle)]">
            <span>Admin</span>
            <span className="material-icons-round mx-1 text-base">chevron_right</span>
            <span className="font-semibold text-primary">Messages &amp; Alerts</span>
          </nav>
          <div className="text-xs font-medium text-[var(--page-subtle)]">
            {newContacts} new messages · {unreadNotifications} unread alerts
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-8">
            <div className="border-b border-[var(--page-border)] pb-6">
              <p className="editorial-kicker">Community &amp; Course Suggestions</p>
              <h1 className="mt-1.5 font-heading text-3xl font-semibold">Messages &amp; Broadcasts</h1>
              <p className="mt-1 text-sm text-[var(--page-subtle)]">
                Review student course suggestions and contact inquiries, reply directly, and publish announcements.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
            )}

            {message && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>
            )}

            <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
              <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                <div className="mb-6 flex items-center justify-between border-b border-[var(--page-border)] pb-4">
                  <div>
                    <h2 className="font-heading text-xl font-semibold">Incoming Contact &amp; Suggestions</h2>
                    <p className="mt-1 text-xs text-[var(--page-subtle)]">Submitted from guest and student contact forms.</p>
                  </div>
                  <span className="rounded-md bg-sage px-3 py-1 text-xs font-bold uppercase text-primary">
                    {contacts.length} Total
                  </span>
                </div>

                {loading ? (
                  <p className="text-sm text-[var(--page-subtle)]">Loading messages...</p>
                ) : contacts.length === 0 ? (
                  <div className="py-12 text-center text-[var(--page-subtle)]">
                    <span className="material-icons-round text-4xl">mail_outline</span>
                    <p className="mt-3 text-sm">No contact messages yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {contacts.map(contact => (
                      <article key={contact._id} className="rounded-xl border border-[var(--page-border)] bg-[var(--page-muted)] p-5">
                        <div className="mb-3 flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <h3 className="font-heading text-lg font-semibold">{contact.subject || 'No Subject'}</h3>
                            <p className="mt-0.5 text-xs text-[var(--page-subtle)]">
                              {contact.name} · {contact.email} · {contact.source} · {formatDate(contact.createdAt)}
                            </p>
                          </div>
                          <span
                            className={`rounded-md px-2.5 py-1 text-[10px] font-bold uppercase ${
                              contact.status === 'new'
                                ? 'bg-rose-100 text-rose-700'
                                : contact.status === 'reviewed'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {contact.status}
                          </span>
                        </div>

                        <p className="whitespace-pre-line text-sm leading-6">{contact.message}</p>

                        {contact.adminReply && (
                          <div className="mt-4 rounded-lg border border-emerald-200 bg-[var(--page-card)] p-4">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">Last Reply</p>
                            <p className="mt-1.5 whitespace-pre-line text-sm">{contact.adminReply}</p>
                            {contact.repliedAt && (
                              <p className="mt-2 text-xs text-[var(--page-subtle)]">Sent on {formatDate(contact.repliedAt)}</p>
                            )}
                          </div>
                        )}

                        <div className="mt-4">
                          <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-[var(--page-subtle)]">
                            Admin Reply
                          </label>
                          <textarea
                            rows="3"
                            value={replyDrafts[contact._id] || ''}
                            onChange={e => setReplyDrafts(current => ({ ...current, [contact._id]: e.target.value }))}
                            className="input-modern resize-none"
                            placeholder={`Reply to ${contact.name}...`}
                          />
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2.5">
                          <button type="button" onClick={() => updateContact(contact._id, 'reviewed')} className="btn-secondary py-2 text-xs">
                            Mark Reviewed
                          </button>
                          <button type="button" onClick={() => updateContact(contact._id, 'resolved')} className="btn-secondary py-2 text-xs text-emerald-700 border-emerald-200">
                            Mark Resolved
                          </button>
                          <button type="button" onClick={() => sendReply(contact._id)} disabled={replyingId === contact._id} className="btn-primary py-2 text-xs">
                            {replyingId === contact._id ? 'Sending...' : 'Send Reply'}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <div className="space-y-6">
                <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                  <h2 className="font-heading text-xl font-semibold">Create Notification</h2>
                  <p className="mb-5 mt-1 text-xs text-[var(--page-subtle)]">
                    Send platform announcements or updates to students or admins.
                  </p>

                  <form onSubmit={submitNotification} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-[var(--page-subtle)]">Title</label>
                      <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input-modern" placeholder="Platform update" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-[var(--page-subtle)]">Type</label>
                        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="input-modern">
                          <option value="broadcast">Broadcast</option>
                          <option value="feedback">Feedback</option>
                          <option value="update">Update</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-[var(--page-subtle)]">Audience</label>
                        <select value={form.audience} onChange={e => setForm({ ...form, audience: e.target.value })} className="input-modern">
                          <option value="all">All</option>
                          <option value="users">Users</option>
                          <option value="admins">Admins</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-[var(--page-subtle)]">Message</label>
                      <textarea rows="4" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="input-modern resize-none" placeholder="Write your broadcast or update here..." />
                    </div>

                    <button type="submit" disabled={saving} className="btn-primary w-full py-3">
                      {saving ? 'Sending...' : 'Send Notification'}
                    </button>
                  </form>
                </section>

                <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                  <div className="mb-4 flex items-center justify-between border-b border-[var(--page-border)] pb-3">
                    <h2 className="font-heading text-xl font-semibold">Recent Notifications</h2>
                    <span className="text-xs font-bold uppercase text-[var(--page-subtle)]">{notifications.length} Items</span>
                  </div>

                  {loading ? (
                    <p className="text-sm text-[var(--page-subtle)]">Loading notifications...</p>
                  ) : notifications.length === 0 ? (
                    <p className="text-sm text-[var(--page-subtle)]">No notifications yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {notifications.map(notification => (
                        <div key={notification._id} className="rounded-lg border border-[var(--page-border)] p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-semibold">{notification.title}</h3>
                              <p className="mt-1 text-xs text-[var(--page-subtle)]">{notification.message}</p>
                              <p className="mt-2 text-[11px] text-[var(--page-subtle)]">
                                {notification.type} · {notification.audience} · {formatDate(notification.createdAt || notification.date)}
                              </p>
                            </div>
                            {!notification.isRead && (
                              <button type="button" onClick={() => markNotificationRead(notification._id)} className="shrink-0 text-xs font-semibold text-primary hover:underline">
                                Mark read
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
