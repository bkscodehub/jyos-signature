import { useCallback, useEffect, useState } from 'react';
import { jyosDb } from '../lib/supabase';

export function TeamAdminPanel({ isOpen, currentUserEmail, onClose, onNotify }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('family');
  const [saving, setSaving] = useState(false);
  const [busyEmail, setBusyEmail] = useState(null);

  const loadMembers = useCallback(async () => {
    if (!jyosDb) {
      setErrorMsg('Supabase is not configured.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    const { data, error } = await jyosDb
      .from('allowed_users')
      .select('email, display_name, role, created_at')
      .order('email', { ascending: true });

    if (error) {
      setErrorMsg(
        error.message ||
          'Could not load team members. Run supabase/004_review_limits_and_admin_roles.sql.'
      );
      setLoading(false);
      return;
    }

    setMembers(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadMembers();
    }
  }, [isOpen, loadMembers]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const ownEmailLower = (currentUserEmail || '').trim().toLowerCase();

  const handleAddMember = async (e) => {
    e.preventDefault();
    const email = newEmail.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      onNotify?.('Please enter a valid Google email address.');
      return;
    }

    setSaving(true);
    const { data, error } = await jyosDb
      .from('allowed_users')
      .insert({
        email,
        display_name: newName.trim() || null,
        role: newRole,
      })
      .select('email, display_name, role, created_at')
      .single();
    setSaving(false);

    if (error) {
      onNotify?.(
        error.message ||
          'Could not add member. Run supabase/004_review_limits_and_admin_roles.sql in Supabase.'
      );
      return;
    }

    setMembers((prev) => [...prev, data]);
    setNewEmail('');
    setNewName('');
    setNewRole('family');
    onNotify?.(`Added ${email} as ${newRole}.`);
  };

  const handleChangeRole = async (member, nextRole) => {
    if (member.email.toLowerCase() === ownEmailLower) return;
    setBusyEmail(member.email);
    const { error } = await jyosDb
      .from('allowed_users')
      .update({ role: nextRole })
      .eq('email', member.email);
    setBusyEmail(null);

    if (error) {
      onNotify?.(error.message || 'Could not update role.');
      return;
    }

    setMembers((prev) =>
      prev.map((m) => (m.email === member.email ? { ...m, role: nextRole } : m))
    );
    onNotify?.(`Updated ${member.email} to ${nextRole}.`);
  };

  const handleRemove = async (member) => {
    if (member.email.toLowerCase() === ownEmailLower) return;
    setBusyEmail(member.email);
    const { error } = await jyosDb
      .from('allowed_users')
      .delete()
      .eq('email', member.email);
    setBusyEmail(null);

    if (error) {
      onNotify?.(error.message || 'Could not remove member.');
      return;
    }

    setMembers((prev) => prev.filter((m) => m.email !== member.email));
    onNotify?.(`Removed ${member.email} from team allowlist.`);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="admin-panel admin-panel-team"
        role="dialog"
        aria-modal="true"
        aria-labelledby="teamAdminTitle"
      >
        <div className="admin-header">
          <div>
            <p className="eyebrow drawer-eyebrow">Admin Only &middot; Schema: jyos</p>
            <h3 id="teamAdminTitle">Manage Team &amp; Access</h3>
          </div>
          <div className="admin-header-actions">
            <button type="button" className="btn-link-subtle" onClick={loadMembers}>
              Refresh
            </button>
            <button
              type="button"
              className="icon-close"
              onClick={onClose}
              aria-label="Close team admin panel"
            >
              &times;
            </button>
          </div>
        </div>

        <div className="admin-status-bar">
          {errorMsg ? (
            <span className="admin-source-warn">{errorMsg}</span>
          ) : members.length <= 1 ? (
            <span className="admin-source-warn">
              Only seeing your own row? Run <code>supabase/004_review_limits_and_admin_roles.sql</code> in Supabase SQL Editor so admins can view and manage all team members.
            </span>
          ) : (
            <span className="admin-source-ok">
              Only emails listed in <code>jyos.allowed_users</code> can sign in and manage products or reviews.
            </span>
          )}
        </div>

        <form className="admin-team-form" onSubmit={handleAddMember}>
          <label className="admin-field">
            <span>Google Email *</span>
            <input
              type="email"
              required
              placeholder="name@gmail.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
          </label>
          <label className="admin-field">
            <span>Display Name</span>
            <input
              type="text"
              placeholder="e.g., Priya"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </label>
          <label className="admin-field">
            <span>Role</span>
            <select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
              <option value="family">family</option>
              <option value="admin">admin</option>
            </select>
          </label>
          <button type="submit" className="btn-add" disabled={saving}>
            {saving ? 'Adding…' : '+ Add Member'}
          </button>
        </form>

        <div className="admin-table-wrap">
          <table className="admin-table admin-table-compact">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th className="admin-col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="admin-table-empty">
                    Loading team members&hellip;
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan="4" className="admin-table-empty">
                    No team members found.
                  </td>
                </tr>
              ) : (
                members.map((member) => {
                  const isSelf = member.email.toLowerCase() === ownEmailLower;
                  const isBusy = busyEmail === member.email;
                  return (
                    <tr key={member.email}>
                      <td>
                        <strong>{member.display_name || '—'}</strong>
                        {isSelf && <span className="admin-self-badge">You</span>}
                      </td>
                      <td>{member.email}</td>
                      <td>
                        <select
                          className="admin-inline-select"
                          value={member.role}
                          disabled={isSelf || isBusy}
                          onChange={(e) => handleChangeRole(member, e.target.value)}
                        >
                          <option value="family">family</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="admin-col-actions">
                        <button
                          type="button"
                          className="admin-action-btn admin-action-delete"
                          disabled={isSelf || isBusy}
                          title={
                            isSelf
                              ? 'You cannot remove your own account'
                              : `Remove ${member.email}`
                          }
                          onClick={() => handleRemove(member)}
                        >
                          {isBusy ? 'Removing…' : 'Remove'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
