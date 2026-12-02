import React from 'react';
import { motion } from 'framer-motion';
import { Layers, ClockAlert, Users, Sparkles, CalendarDays, ListChecks, Wallet, UsersRound } from 'lucide-react';

const problems = [
  {
    icon: Layers,
    tint: 'bg-rose-50 text-rose-600',
    title: 'Scattered Information',
    desc: 'Events, tasks and conversations live in different places.',
  },
  {
    icon: ClockAlert,
    tint: 'bg-amber-50 text-amber-600',
    title: 'Missed Deadlines',
    desc: 'Important responsibilities and schedules get overlooked.',
  },
  {
    icon: Users,
    tint: 'bg-slate-100 text-slate-700',
    title: 'Disconnected Teams',
    desc: 'People struggle to stay aligned and informed.',
  },
];

export default function ProblemSection() {
  return (
    <section id="about" className="py-20 sm:py-24 bg-white border-y border-planova-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs font-semibold tracking-wider uppercase text-planova-indigo mb-3">Why Planova</p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-planova-navy tracking-tight mb-4">
            Planning shouldn't feel like another project.
          </h2>
          <p className="text-base text-planova-muted leading-relaxed">
            Juggling calendars, chat threads, spreadsheets, and scattered checklists creates friction before the work even begins.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {problems.map((p, idx) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="p-6 rounded-2xl bg-planova-bg border border-planova-border"
              >
                <div className={`w-10 h-10 rounded-xl ${p.tint} flex items-center justify-center mb-4`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-planova-navy mb-2">{p.title}</h3>
                <p className="text-sm text-planova-muted leading-relaxed">{p.desc}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-planova-lavenderSoft via-white to-planova-lavenderSoft border border-planova-indigo/20 p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-planova-indigo bg-planova-lavender px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Unified Workspace
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-planova-navy mb-2">
              One workspace. Complete clarity.
            </h3>
            <p className="text-sm sm:text-base text-planova-muted leading-relaxed">
              Planova connects your timelines, tasks, calendars, budgets, and collaborators in a single shared source of truth—so every plan moves smoothly from idea to execution.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto shrink-0">
            {[
              { icon: CalendarDays, label: 'Schedules', color: 'text-planova-indigo' },
              { icon: ListChecks, label: 'Tasks', color: 'text-emerald-600' },
              { icon: Wallet, label: 'Budgets', color: 'text-amber-600' },
              { icon: UsersRound, label: 'Teams', color: 'text-blue-600' },
            ].map((hub) => {
              const Icon = hub.icon;
              return (
                <div key={hub.label} className="bg-white p-3.5 rounded-xl border border-planova-border text-center shadow-sm">
                  <Icon className={`w-5 h-5 ${hub.color} mx-auto mb-1.5`} />
                  <p className="text-xs font-semibold text-planova-navy">{hub.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
