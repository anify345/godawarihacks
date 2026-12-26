import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import EmptyState from '../EmptyState';

export default function NotesTab({ caseId, notes, onReload }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest(`/cases/${caseId}/notes`, {
        method: 'POST',
        body: { title: title.trim() || 'Case note', body },
      });
      setTitle('');
      setBody('');
      await onReload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/notes/${id}`, { method: 'DELETE' });
      await onReload();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="card-header">
          <h2>Add note</h2>
        </div>
        {error && <div className="alert alert-error mb-3">{error}</div>}
        <form onSubmit={handleCreate} className="form-stack">
          <div className="field">
            <label htmlFor="note-title">Title</label>
            <input
              id="note-title"
              className="input"
              placeholder="e.g. Bank helpline reference number"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="note-body">Note</label>
            <textarea
              id="note-body"
              className="textarea"
              placeholder="Record observations, reference numbers, or follow-up steps..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Saving...' : 'Save note'}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="stack-md">
        <h2 style={{ fontSize: 16 }}>Case notes ({notes.length})</h2>
        {notes.length === 0 ? (
          <EmptyState
            title="No notes yet"
            description="Keep working notes, complaint reference numbers, or follow-up reminders with this case."
          />
        ) : (
          notes.map((n) => (
            <div key={n.id} className="card">
              <div className="row-between">
                <div>
                  <h3 style={{ fontSize: 15.5 }}>{n.title}</h3>
                  <div className="text-xs text-muted">{formatDateTime(n.created_at)}</div>
                </div>
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => handleDelete(n.id)}
                  aria-label="Delete note"
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <p className="text-sm mt-3" style={{ whiteSpace: 'pre-wrap' }}>
                {n.body}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
