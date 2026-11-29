import React from 'react';

const tabs = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'workspace', label: 'Plan Workspace' },
  { id: 'tasks', label: 'Team Tasks' },
  { id: 'incidents', label: 'Incidents & Reports' },
];

export default function ProductPreview({ activeTab, onTabChange }) {
  return (
    <section id="product-preview" className="py-20 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <p className="text-xs font-semibold tracking-wider uppercase text-planova-indigo mb-3">
            Interactive Workspace
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-planova-navy tracking-tight mb-4">
            Built for clarity at every stage.
          </h2>
          <p className="text-base text-planova-muted">
            Switch seamlessly between your overview, calendar, dedicated plan workspace, team tasks, and incident reports.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-8" role="tablist" aria-label="Product interface views">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-sm transition-all ${
                  active
                    ? 'font-semibold bg-planova-indigo text-white shadow-sm'
                    : 'font-medium bg-planova-bg text-planova-muted hover:text-planova-navy border border-planova-border'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="max-w-5xl mx-auto bg-white rounded-2xl border border-planova-border shadow-dashboard overflow-hidden p-6 sm:p-8 min-h-[360px]">
          {activeTab === 'dashboard' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-planova-border">
                <div>
                  <h3 className="font-display text-lg font-bold text-planova-navy">Executive Overview</h3>
                  <p className="text-xs text-planova-muted">Real-time snapshot across active plans, budgets, and deadlines.</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  On Track • December
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-planova-bg border border-planova-border">
                  <p className="text-xs text-planova-muted">Active Plans</p>
                  <p className="font-display text-2xl font-extrabold text-planova-navy mt-1">4</p>
                  <p className="text-[11px] text-planova-indigo font-medium mt-1">Product Launch leads</p>
                </div>
                <div className="p-4 rounded-xl bg-planova-bg border border-planova-border">
                  <p className="text-xs text-planova-muted">Tasks Completed</p>
                  <p className="font-display text-2xl font-extrabold text-planova-navy mt-1">18 / 24</p>
                  <p className="text-[11px] text-emerald-600 font-medium mt-1">75% team completion</p>
                </div>
                <div className="p-4 rounded-xl bg-planova-bg border border-planova-border">
                  <p className="text-xs text-planova-muted">Budget Remaining</p>
                  <p className="font-display text-2xl font-extrabold text-planova-navy mt-1">$1,600</p>
                  <p className="text-[11px] text-planova-muted mt-1">Out of $5,000 allocated</p>
                </div>
              </div>
              <div className="p-4 rounded-xl border border-planova-border bg-[#FAFBFD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-planova-navy">Next Priority Milestone: Product Launch — Dec 12</p>
                  <p className="text-xs text-planova-muted mt-0.5">All 3 pre-launch deliverables assigned and scheduled.</p>
                </div>
                <button
                  type="button"
                  onClick={() => onTabChange('workspace')}
                  className="text-xs font-semibold text-planova-indigo hover:underline"
                >
                  View Workspace →
                </button>
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-planova-border">
                <div>
                  <h3 className="font-display text-lg font-bold text-planova-navy">December 2026 Schedule</h3>
                  <p className="text-xs text-planova-muted">Conflict-free calendar across personal and team commitments.</p>
                </div>
                <div className="flex gap-1.5 text-xs font-medium">
                  <span className="px-2.5 py-1 rounded-lg bg-planova-lavender text-planova-indigo font-semibold">Month</span>
                  <span className="px-2.5 py-1 rounded-lg bg-planova-bg text-planova-muted">Week</span>
                  <span className="px-2.5 py-1 rounded-lg bg-planova-bg text-planova-muted">Agenda</span>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { date: 'Dec 04', title: 'Team Meeting', time: '10:00 AM – 11:00 AM', style: 'border-blue-200 bg-blue-50/60', text: 'text-blue-800' },
                  { date: 'Dec 08', title: 'Birthday Celebration', time: '7:30 PM – 10:30 PM', style: 'border-pink-200 bg-pink-50/60', text: 'text-pink-800' },
                  { date: 'Dec 12', title: 'Product Launch', time: '9:00 AM – 1:00 PM', style: 'border-planova-indigo/30 bg-planova-lavenderSoft', text: 'text-planova-indigo' },
                  { date: 'Dec 15', title: 'Project Deadline', time: '5:00 PM • Final Sign-off', style: 'border-emerald-200 bg-emerald-50/60', text: 'text-emerald-800' },
                ].map((ev) => (
                  <div key={ev.date} className={`p-3.5 rounded-xl border ${ev.style}`}>
                    <p className={`text-xs font-bold ${ev.text}`}>{ev.date}</p>
                    <p className="text-sm font-bold text-planova-navy mt-1">{ev.title}</p>
                    <p className="text-xs text-planova-muted mt-1">{ev.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'workspace' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-planova-border">
                <div>
                  <span className="text-[11px] font-semibold text-planova-indigo uppercase tracking-wider">Plan Workspace</span>
                  <h3 className="font-display text-lg font-bold text-planova-navy">Product Launch — Dec 12</h3>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-planova-lavender text-planova-indigo">4 Collaborators</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-planova-bg border border-planova-border space-y-2.5">
                  <p className="text-xs font-bold text-planova-navy">Key Milestones</p>
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-planova-border text-xs">
                    <span className="font-medium text-planova-navy">1. Press &amp; Launch Assets</span>
                    <span className="text-emerald-600 font-semibold">Completed</span>
                  </div>
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-planova-border text-xs">
                    <span className="font-medium text-planova-navy">2. Staging Dry Run</span>
                    <span className="text-planova-indigo font-semibold">In Progress</span>
                  </div>
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-planova-border text-xs">
                    <span className="font-medium text-planova-navy">3. Go-Live &amp; Monitoring</span>
                    <span className="text-planova-muted">Dec 12</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-planova-bg border border-planova-border space-y-2.5">
                  <p className="text-xs font-bold text-planova-navy">Linked Notes &amp; Budget</p>
                  <div className="bg-white p-3 rounded-lg border border-planova-border text-xs text-planova-muted leading-relaxed">
                    <strong className="text-planova-navy block mb-1">Launch Brief.md</strong>
                    Keynote slides approved. Demo environment locked 48 hours prior to Dec 12 kickoff.
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-planova-border flex items-center justify-between text-xs">
                    <span className="font-medium text-planova-navy">Launch Budget</span>
                    <span className="font-bold text-emerald-600">$2,450 / $3,000</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-planova-border">
                <div>
                  <h3 className="font-display text-lg font-bold text-planova-navy">Team Tasks &amp; Ownership</h3>
                  <p className="text-xs text-planova-muted">Clear assignees, priorities, and due dates across every plan.</p>
                </div>
                <span className="text-xs font-medium text-planova-muted">4 Active Items</span>
              </div>
              <div className="space-y-2.5 text-xs">
                {[
                  { title: 'Finalize keynote deck', owner: 'Alex (Owner)', prio: 'High', prioStyle: 'bg-rose-50 text-rose-600', status: 'Done', statusStyle: 'text-emerald-600' },
                  { title: 'Confirm catering & setup', owner: 'Maya', prio: 'Medium', prioStyle: 'bg-amber-50 text-amber-700', status: 'Dec 07', statusStyle: 'text-planova-indigo' },
                  { title: 'Publish registration link', owner: 'Sam', prio: 'High', prioStyle: 'bg-rose-50 text-rose-600', status: 'Done', statusStyle: 'text-emerald-600' },
                  { title: 'Final QA sign-off', owner: 'Alex & Sam', prio: 'Normal', prioStyle: 'bg-blue-50 text-blue-700', status: 'Dec 15', statusStyle: 'text-planova-navy' },
                ].map((row) => (
                  <div key={row.title} className="grid grid-cols-12 items-center p-3 rounded-xl bg-planova-bg border border-planova-border gap-2">
                    <span className="col-span-5 font-semibold text-planova-navy">{row.title}</span>
                    <span className="col-span-3 text-planova-muted">{row.owner}</span>
                    <span className="col-span-2">
                      <span className={`px-2 py-0.5 rounded font-semibold ${row.prioStyle}`}>{row.prio}</span>
                    </span>
                    <span className={`col-span-2 text-right font-semibold ${row.statusStyle}`}>{row.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'incidents' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-planova-border">
                <div>
                  <h3 className="font-display text-lg font-bold text-planova-navy">Incident Tracking &amp; Reporting</h3>
                  <p className="text-xs text-planova-muted">Monitor live issues, assign resolution owners, and review post-event reports.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold">1 Open</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">2 Resolved</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                <div className="p-3.5 rounded-xl bg-planova-bg border border-planova-border">
                  <p className="text-[11px] text-planova-muted">Total Logged</p>
                  <p className="font-display text-xl font-extrabold text-planova-navy mt-0.5">3 Incidents</p>
                </div>
                <div className="p-3.5 rounded-xl bg-planova-bg border border-planova-border">
                  <p className="text-[11px] text-planova-muted">Avg. Resolution Time</p>
                  <p className="font-display text-xl font-extrabold text-planova-indigo mt-0.5">18 mins</p>
                </div>
                <div className="p-3.5 rounded-xl bg-planova-bg border border-planova-border">
                  <p className="text-[11px] text-planova-muted">Report Status</p>
                  <p className="font-display text-xl font-extrabold text-emerald-600 mt-0.5">Export Ready</p>
                </div>
              </div>
              <div className="space-y-2.5 text-xs">
                {[
                  { title: 'AV mic check delay • Main Stage', owner: 'Maya (Ops)', sev: 'High', sevStyle: 'bg-rose-50 text-rose-600', status: 'Open', statusStyle: 'text-rose-600' },
                  { title: 'Badge printer jam • Desk B', owner: 'Sam (Support)', sev: 'Medium', sevStyle: 'bg-amber-50 text-amber-700', status: 'Resolved', statusStyle: 'text-emerald-600' },
                  { title: 'Wi-Fi voucher batch exhausted', owner: 'Alex (IT)', sev: 'Low', sevStyle: 'bg-blue-50 text-blue-700', status: 'Resolved', statusStyle: 'text-emerald-600' },
                ].map((inc) => (
                  <div key={inc.title} className="grid grid-cols-12 items-center p-3 rounded-xl bg-planova-bg border border-planova-border gap-2">
                    <span className="col-span-5 font-semibold text-planova-navy">{inc.title}</span>
                    <span className="col-span-3 text-planova-muted">{inc.owner}</span>
                    <span className="col-span-2">
                      <span className={`px-2 py-0.5 rounded font-semibold ${inc.sevStyle}`}>{inc.sev}</span>
                    </span>
                    <span className={`col-span-2 text-right font-semibold ${inc.statusStyle}`}>{inc.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
