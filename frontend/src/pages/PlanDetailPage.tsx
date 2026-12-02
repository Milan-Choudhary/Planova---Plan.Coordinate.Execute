import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch, newIdempotencyKey } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { messageOf, useLoad } from '../api/useLoad';
import type {
  AuditEntry, EventInvitee, Incident, PageResponse, Plan, PlanEvent, PlanMember, PlanTeam, Severity, Task, TaskStatus, Team,
} from '../api/types';
import { fmt, LoadState, SeverityBadge, StatusBadge } from '../components/LoadState';

const TABS = ['overview', 'events', 'teams', 'tasks', 'incidents', 'members', 'audit'] as const;
type Tab = typeof TABS[number];

export function PlanDetailPage() {
  const { planId = '' } = useParams();
  const { user } = useAuth();
  const plan = useLoad<Plan>(`/api/v1/plans/${planId}`);
  const [tab, setTab] = useState<Tab>('overview');

  return (
    <div className="stack">
      <LoadState load={plan} what="plan">
        {(p) => (
          <>
            <section className="card">
              <h1>{p.title} <StatusBadge value={p.status} /></h1>
              <p className="muted">Owner {p.ownerName} · Default team {p.teamName ?? 'none'} · Your role {p.myPlanRole ?? 'via team'}</p>
              <div className="tabs" role="tablist">
                {TABS.filter((t) => t !== 'audit' || p.myPlanRole || user?.role === 'ADMIN').map((t) => (
                  <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>
                ))}
              </div>
              {tab === 'overview' && <Overview plan={p} reload={plan.reload} />}
              {tab === 'events' && <Events plan={p} userId={user?.id} />}
              {tab === 'teams' && <PlanTeams plan={p} />}
              {tab === 'tasks' && <Tasks plan={p} />}
              {tab === 'incidents' && <PlanIncidents plan={p} />}
              {tab === 'members' && <Members plan={p} />}
              {tab === 'audit' && <PlanAudit plan={p} />}
            </section>
          </>
        )}
      </LoadState>
    </div>
  );
}

function PlanTeams({ plan }: { plan: Plan }) {
  const path = `/api/v1/plans/${plan.id}/teams`;
  const teams = useLoad<PlanTeam[]>(path);
  const canAttach = plan.canManage && plan.status !== 'ARCHIVED';
  const available = useLoad<Team[]>(canAttach ? '/api/v1/teams' : null);
  const [selection, setSelection] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function attach(event: FormEvent) {
    event.preventDefault();
    if (!selection) return;
    setSaving(true);
    setError('');
    try {
      await apiFetch(`${path}/${selection}`, { method: 'PUT' });
      setSelection('');
      teams.reload();
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <LoadState load={teams} what="plan teams">
      {(list) => (
        <>
          <h2>Responder teams</h2>
          {list.length ? <ul>{list.map((team) => <li key={team.id}>
            {team.name}{team.id === plan.teamId && ' (default)'}
          </li>)}</ul> : <p>No teams on this plan yet.</p>}
          {canAttach && <LoadState load={available} what="available teams">
            {(choices) => {
              const attachable = choices.filter((t) => t.canManage && !list.some((team) => team.id === t.id));
              return attachable.length ? (
                <form onSubmit={attach}>
                  {error && <p className="alert alert-error" role="alert">{error}</p>}
                  <label htmlFor="plan-team-attach">Attach an existing team</label>
                  <select id="plan-team-attach" value={selection} onChange={(e) => setSelection(e.target.value)}>
                    <option value="">Choose a team</option>
                    {attachable.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <button className="btn" type="submit" disabled={!selection || saving}>Attach team</button>
                </form>
              ) : <p>Create more responder teams on the <Link to="/teams">Teams</Link> page.</p>;
            }}
          </LoadState>}
        </>
      )}
    </LoadState>
  );
}

function Overview({ plan, reload }: { plan: Plan; reload: () => void }) {
  const [error, setError] = useState<string | null>(null);
  async function setStatus(status: string) {
    setError(null);
    try {
      await apiFetch(`/api/v1/plans/${plan.id}/status`, { method: 'POST', body: { status } });
      reload();
    } catch (err) {
      setError(messageOf(err));
    }
  }
  return (
    <div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <p>{plan.description || <span className="muted">No description.</span>}</p>
      <p>
        {plan.eventCount} events · {plan.taskCount} tasks ({plan.openTaskCount} open) · {plan.openIncidentCount} open incidents
      </p>
      {plan.canManage && (
        <div className="row">
          {plan.status === 'DRAFT' && <button className="btn" onClick={() => void setStatus('ACTIVE')}>Activate</button>}
          {plan.status === 'ACTIVE' && <button className="btn btn-secondary" onClick={() => void setStatus('ARCHIVED')}>Archive</button>}
          {plan.status === 'ARCHIVED' && <button className="btn" onClick={() => void setStatus('ACTIVE')}>Restore</button>}
        </div>
      )}
    </div>
  );
}

function Events({ plan, userId }: { plan: Plan; userId?: string }) {
  const events = useLoad<PlanEvent[]>(`/api/v1/plans/${plan.id}/events`);
  const invitees = useLoad<EventInvitee[]>(plan.canEdit ? `/api/v1/plans/${plan.id}/event-invitees` : null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [attendeeIds, setAttendeeIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setTitle('');
    setDescription('');
    setStartAt('');
    setEndAt('');
    setLocation('');
    setCategory('');
    setMeetingLink('');
    setAttendeeIds([]);
    setEditingId(null);
  }

  function edit(ev: PlanEvent) {
    setEditingId(ev.id);
    setTitle(ev.title);
    setDescription(ev.description ?? '');
    setStartAt(toLocalDateTime(ev.startAt));
    setEndAt(toLocalDateTime(ev.endAt));
    setLocation(ev.location ?? '');
    setCategory(ev.category ?? '');
    setMeetingLink(ev.meetingLink ?? '');
    setAttendeeIds(ev.attendees.map((attendee) => attendee.userId));
    setError(null);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !startAt || !endAt) return setError('Title, start and end are required.');
    try {
      await apiFetch(editingId
        ? `/api/v1/plans/${plan.id}/events/${editingId}`
        : `/api/v1/plans/${plan.id}/events`, {
        method: editingId ? 'PUT' : 'POST',
        body: {
          title: title.trim(),
          description: description || undefined,
          startAt: new Date(startAt).toISOString(),
          endAt: new Date(endAt).toISOString(),
          location: location || undefined,
          category: category || undefined,
          meetingLink: meetingLink || undefined,
          clearMeetingLink: Boolean(editingId && !meetingLink.trim()),
          attendeeIds,
        },
      });
      resetForm();
      events.reload();
    } catch (err) {
      setError(messageOf(err));
    }
  }
  async function respond(eventId: string, status: 'ACCEPTED' | 'DECLINED') {
    setError(null);
    try {
      await apiFetch(`/api/v1/plans/${plan.id}/events/${eventId}/rsvp`, { method: 'POST', body: { status } });
      events.reload();
    } catch (err) {
      setError(messageOf(err));
    }
  }
  return (
    <div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <LoadState load={events} what="events">
        {(list) => list.length === 0 ? <p className="muted">No events yet.</p> : (
          <table>
            <thead><tr><th>Event</th><th>Starts</th><th>Ends</th><th>Where</th><th>Attendees / RSVP</th>{plan.canEdit && <th>Actions</th>}</tr></thead>
            <tbody>{list.map((ev) => {
              const myInvitation = ev.attendees.find((attendee) => attendee.userId === userId);
              return (
                <tr key={ev.id}>
                  <td>{ev.title}</td>
                  <td>{fmt(ev.startAt)}</td>
                  <td>{fmt(ev.endAt)}</td>
                  <td>
                    {ev.location || '—'}
                    {ev.meetingLink && <div><a href={ev.meetingLink} target="_blank" rel="noreferrer">Join meeting</a></div>}
                  </td>
                  <td>
                    {ev.attendees.length === 0 ? <span className="muted">No invitees</span> : ev.attendees.map((attendee) => (
                      <div key={attendee.userId}>{attendee.name} · {attendee.rsvpStatus.toLowerCase()}</div>
                    ))}
                    {myInvitation && plan.status !== 'ARCHIVED' && (
                      <div className="row">
                        <button type="button" className="btn btn-secondary" disabled={myInvitation.rsvpStatus === 'ACCEPTED'}
                          onClick={() => void respond(ev.id, 'ACCEPTED')}>Accept</button>
                        <button type="button" className="btn btn-secondary" disabled={myInvitation.rsvpStatus === 'DECLINED'}
                          onClick={() => void respond(ev.id, 'DECLINED')}>Decline</button>
                      </div>
                    )}
                  </td>
                  {plan.canEdit && <td><button type="button" className="btn btn-secondary" onClick={() => edit(ev)}>Edit</button></td>}
                </tr>
              );
            })}</tbody>
          </table>
        )}
      </LoadState>
      {plan.canEdit && (
        <form onSubmit={save} noValidate aria-label={editingId ? 'Edit event' : 'Add event'}>
          <h2>{editingId ? 'Edit event' : 'Add event'}</h2>
          <label htmlFor="ev-title">Event title</label>
          <input id="ev-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label htmlFor="ev-description">Description</label>
          <textarea id="ev-description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <label htmlFor="ev-start">Starts</label>
          <input id="ev-start" type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
          <label htmlFor="ev-end">Ends</label>
          <input id="ev-end" type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} />
          <label htmlFor="ev-location">Location</label>
          <input id="ev-location" value={location} onChange={(e) => setLocation(e.target.value)} />
          <label htmlFor="ev-category">Category</label>
          <input id="ev-category" value={category} onChange={(e) => setCategory(e.target.value)} />
          <label htmlFor="ev-link">Meeting link (HTTP(S))</label>
          <input id="ev-link" type="url" value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} />
          <label htmlFor="ev-attendees">Invite plan readers</label>
          {invitees.error && <p className="field-error" role="alert">{invitees.error.message}</p>}
          <select
            id="ev-attendees"
            multiple
            value={attendeeIds}
            onChange={(e) => setAttendeeIds(Array.from(e.currentTarget.selectedOptions, (option) => option.value))}
          >
            {(invitees.data ?? []).map((invitee) => (
              <option key={invitee.userId} value={invitee.userId}>{invitee.name} ({invitee.email})</option>
            ))}
            {(events.data ?? []).flatMap((ev) => ev.attendees)
              .filter((attendee) => !invitees.data?.some((invitee) => invitee.userId === attendee.userId))
              .filter((attendee, index, all) => all.findIndex((item) => item.userId === attendee.userId) === index)
              .map((attendee) => <option key={attendee.userId} value={attendee.userId}>{attendee.name} ({attendee.email})</option>)}
          </select>
          <p className="muted">Invitees must already have permission to read this plan.</p>
          <div className="row">
            <button className="btn" type="submit">{editingId ? 'Save event' : 'Add event'}</button>
            {editingId && <button className="btn btn-secondary" type="button" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
      )}
    </div>
  );
}

function toLocalDateTime(iso: string): string {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

const NEXT: Record<TaskStatus, TaskStatus[]> = {
  TODO: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['TODO', 'DONE', 'CANCELLED'],
  DONE: ['IN_PROGRESS'],
  CANCELLED: ['TODO'],
};

function Tasks({ plan }: { plan: Plan }) {
  const { user } = useAuth();
  const tasks = useLoad<PageResponse<Task>>(`/api/v1/plans/${plan.id}/tasks?size=100`);
  const teams = useLoad<PlanTeam[]>(`/api/v1/plans/${plan.id}/teams`);
  const [selectedTeam, setSelectedTeam] = useState('');
  const manageable = teams.data?.filter((t) => t.canManageWork) ?? [];
  const teamId = selectedTeam || manageable.find((t) => t.id === plan.teamId)?.id || manageable[0]?.id;
  const canCreate = plan.canEdit || Boolean(teamId);
  const members = useLoad<PlanMember[]>(canCreate ? `/api/v1/plans/${plan.id}/workers${teamId ? `?teamId=${teamId}` : ''}` : null);
  const [title, setTitle] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function add(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) return setError('Title is required.');
    try {
      await apiFetch(`/api/v1/plans/${plan.id}/tasks`, { method: 'POST', body: {
        title, assigneeId: assigneeId || undefined, teamId, deadline: deadline ? new Date(deadline).toISOString() : undefined,
      } });
      setTitle(''); setAssigneeId(''); setDeadline('');
      tasks.reload();
    } catch (err) {
      setError(messageOf(err));
    }
  }
  async function move(t: Task, status: TaskStatus) {
    setError(null);
    try {
      await apiFetch(`/api/v1/tasks/${t.id}`, { method: 'PATCH', body: { status, expectedVersion: t.version } });
    } catch (err) {
      setError(messageOf(err));
    }
    tasks.reload();
  }
  return (
    <div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <LoadState load={tasks} what="tasks">
        {(page) => page.items.length === 0 ? <p className="muted">No tasks yet.</p> : (
          <table>
            <thead><tr><th>Task</th><th>Owning team</th><th>Assignee</th><th>Deadline</th><th>Status</th><th /></tr></thead>
            <tbody>
              {page.items.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>{teams.data?.find((team) => team.id === t.teamId)?.name ?? '—'}</td>
                  <td>{t.assigneeName ?? '—'}</td>
                  <td className={t.overdue ? 'overdue' : undefined}>{fmt(t.deadline)}{t.overdue ? ' (overdue)' : ''}</td>
                  <td><StatusBadge value={t.status} /></td>
                  <td>
                    {plan.status !== 'ARCHIVED' && user?.role !== 'VIEWER' && (plan.canEdit || t.assigneeId === user?.id
                      || manageable.some((team) => team.id === t.teamId)) && NEXT[t.status].map((s) => (
                      <button key={s} type="button" className="btn btn-secondary" onClick={() => void move(t, s)}>
                        → {s.replace('_', ' ')}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </LoadState>
      {canCreate && (
        <form onSubmit={add} noValidate aria-label="Add task">
          <h2>Add task</h2>
          <label htmlFor="task-title">Task title</label>
          <input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          {manageable.length > 0 && <>
            <label htmlFor="task-team">Owning team</label>
            <select id="task-team" value={teamId} onChange={(e) => {
              setSelectedTeam(e.target.value);
              setAssigneeId('');
            }}>
              {manageable.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </>}
          <label htmlFor="task-assignee">Assign to</label>
          <select id="task-assignee" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
            <option value="">Unassigned</option>
            {members.data?.filter((m) => m.userRole !== 'VIEWER').map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
          </select>
          <label htmlFor="task-deadline">Deadline (optional)</label>
          <input id="task-deadline" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          <button className="btn" type="submit">Add task</button>
        </form>
      )}
    </div>
  );
}

function PlanIncidents({ plan }: { plan: Plan }) {
  const { user } = useAuth();
  const incidents = useLoad<PageResponse<Incident>>(`/api/v1/incidents?planId=${plan.id}&size=50`);
  const teams = useLoad<PlanTeam[]>(`/api/v1/plans/${plan.id}/teams`);
  const [selectedTeam, setSelectedTeam] = useState('');
  const teamId = selectedTeam || teams.data?.find((t) => t.id === plan.teamId)?.id || teams.data?.[0]?.id;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<Severity | ''>('');
  const [error, setError] = useState<string | null>(null);
  // One key per form submission attempt: if the network drops and the user clicks again,
  // the server recognises the retry and does not create a second incident.
  const [key, setKey] = useState(() => newIdempotencyKey());

  async function report(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !description.trim()) return setError('Title and description are required.');
    try {
      await apiFetch(`/api/v1/plans/${plan.id}/incidents`, {
        method: 'POST',
        headers: { 'Idempotency-Key': key },
        body: { title, description, severity: severity || undefined, teamId },
      });
      setTitle(''); setDescription(''); setSeverity('');
      setKey(newIdempotencyKey());
      incidents.reload();
    } catch (err) {
      setError(messageOf(err));
    }
  }
  return (
    <div>
      <LoadState load={incidents} what="incidents">
        {(page) => page.items.length === 0 ? <p className="muted">No incidents reported.</p>
          : <IncidentTable items={page.items} teams={teams.data ?? []} />}
      </LoadState>
      {user?.role !== 'VIEWER' && plan.status !== 'ARCHIVED' && (
        <form onSubmit={report} noValidate aria-label="Report incident">
          <h2>Report an incident</h2>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <label htmlFor="inc-title">What happened (short)</label>
          <input id="inc-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label htmlFor="inc-desc">Details</label>
          <textarea id="inc-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          {teams.data && teams.data.length > 0 && <>
            <label htmlFor="incident-team">Owning team</label>
            <select id="incident-team" value={teamId} onChange={(e) => setSelectedTeam(e.target.value)}>
              {teams.data.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </>}
          <label htmlFor="inc-sev">Severity (the system may raise it)</label>
          <select id="inc-sev" value={severity} onChange={(e) => setSeverity(e.target.value as Severity | '')}>
            <option value="">Let the system decide</option>
            {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as Severity[]).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="btn" type="submit">Report incident</button>
        </form>
      )}
    </div>
  );
}

function IncidentTable({ items, teams }: { items: Incident[]; teams: PlanTeam[] }) {
  return (
    <table>
      <thead><tr><th>Incident</th><th>Owning team</th><th>Severity</th><th>Status</th><th>Assignee</th><th>Ack by</th></tr></thead>
      <tbody>
        {items.map((i) => (
          <tr key={i.id}>
            <td><Link to={`/incidents/${i.id}`}>{i.title}</Link></td>
            <td>{teams.find((team) => team.id === i.teamId)?.name ?? '—'}</td>
            <td><SeverityBadge value={i.severity} /></td>
            <td><StatusBadge value={i.status} /></td>
            <td>{i.assigneeName ?? '—'}{i.escalationLevel > 0 ? ` (escalated ×${i.escalationLevel})` : ''}</td>
            <td className={i.ackOverdue ? 'overdue' : undefined}>{i.status === 'ASSIGNED' ? fmt(i.ackDeadline) : '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Members({ plan }: { plan: Plan }) {
  const path = `/api/v1/plans/${plan.id}/members`;
  const members = useLoad<PlanMember[]>(path);
  const canDelegate = plan.canManage && plan.status !== 'ARCHIVED';
  const candidates = useLoad<PlanMember[]>(canDelegate ? `/api/v1/plans/${plan.id}/editor-candidates` : null);
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  async function changeEditor(userId: string, grant: boolean) {
    setBusy(true);
    setError(null);
    setNotice('');
    try {
      await apiFetch(grant ? path : `${path}/${userId}`, {
        method: grant ? 'PUT' : 'DELETE',
        body: grant ? { userId, planRole: 'EDITOR' } : undefined,
      });
      setSelected('');
      setNotice(grant ? 'Editor access granted.' : 'Editor access revoked.');
      members.reload();
      candidates.reload();
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      {canDelegate && (
        <LoadState load={candidates} what="eligible organizers">
          {(list) => (
              <form className="card" onSubmit={(event) => {
                event.preventDefault();
                if (selected) void changeEditor(selected, true);
              }}>
                <h2>Grant plan Editor access</h2>
                <p className="muted">Editors can change the schedule and manage tasks and incidents across this plan.</p>
                {list.length === 0 ? <p>No eligible organizers on this plan or its responder teams.</p> : (
                  <>
                    <label htmlFor="plan-editor">Organizer</label>
                    <select id="plan-editor" value={selected} onChange={(e) => setSelected(e.target.value)}>
                      <option value="">Choose an organizer</option>
                      {list.map((m) => <option key={m.userId} value={m.userId}>{m.name} ({m.email})</option>)}
                    </select>
                    <button type="submit" className="btn" disabled={!selected || busy}>Grant Editor access</button>
                  </>
                )}
              </form>
          )}
        </LoadState>
      )}
      <LoadState load={members} what="members">
        {(list) => (
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Plan role</th>{canDelegate && <th>Access</th>}</tr></thead>
            <tbody>{list.map((m) => (
              <tr key={m.userId}>
                <td>{m.name}</td><td>{m.email}</td><td>{m.planRole}</td>
                {canDelegate && <td>{m.planRole === 'EDITOR' && (
                  <button type="button" className="btn btn-secondary" disabled={busy}
                    aria-label={`Revoke Editor access for ${m.name}`}
                    onClick={() => void changeEditor(m.userId, false)}>Revoke Editor</button>
                )}</td>}
              </tr>
            ))}</tbody>
          </table>
        )}
      </LoadState>
    </div>
  );
}

function PlanAudit({ plan }: { plan: Plan }) {
  const audit = useLoad<PageResponse<AuditEntry>>(`/api/v1/plans/${plan.id}/audit?size=50`);
  return <AuditTable load={audit} />;
}

export function AuditTable({ load }: { load: ReturnType<typeof useLoad<PageResponse<AuditEntry>>> }) {
  return (
    <LoadState load={load} what="audit history">
      {(page) => page.items.length === 0 ? <p className="muted">No history yet.</p> : (
        <table>
          <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Entity</th></tr></thead>
          <tbody>
            {page.items.map((a) => (
              <tr key={a.id}><td>{fmt(a.createdAt)}</td><td>{a.actorName ?? 'system'}</td><td>{a.action}</td><td>{a.entityType}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </LoadState>
  );
}
