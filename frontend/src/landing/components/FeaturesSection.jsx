import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CalendarRange,
  FolderKanban,
  Users,
  CheckSquare,
  Clock,
  Wallet,
  ShieldAlert,
  Sparkles,
  AlertTriangle,
  Check,
} from 'lucide-react';

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-24 bg-planova-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs font-semibold tracking-wider uppercase text-planova-indigo mb-3">
            Platform Capabilities
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-planova-navy tracking-tight mb-4">
            Everything you need to bring a plan to life.
          </h2>
          <p className="text-base text-planova-muted">
            Purpose-built tools designed to work together seamlessly, without workspace bloat.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-6 gap-5"
        >
          {/* 1. Smart Dashboard */}
          <div className="md:col-span-3 bg-white rounded-2xl border border-planova-border p-6 shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-planova-lavender text-planova-indigo flex items-center justify-center mb-4">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">Smart Dashboard</h3>
              <p className="text-sm text-planova-muted mb-5">
                Get a complete overview of upcoming events, pending tasks and progress.
              </p>
            </div>
            <div className="rounded-xl bg-planova-bg border border-planova-border p-3.5 grid grid-cols-3 gap-2.5">
              <div className="bg-white p-2.5 rounded-lg border border-planova-border">
                <p className="text-[10px] text-planova-muted">Upcoming</p>
                <p className="text-base font-bold text-planova-navy mt-0.5">4 Events</p>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-planova-border">
                <p className="text-[10px] text-planova-muted">Pending</p>
                <p className="text-base font-bold text-planova-indigo mt-0.5">7 Tasks</p>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-planova-border">
                <p className="text-[10px] text-planova-muted">Completion</p>
                <p className="text-base font-bold text-emerald-600 mt-0.5">82%</p>
              </div>
            </div>
          </div>

          {/* 2. Intelligent Calendar */}
          <div className="md:col-span-3 bg-white rounded-2xl border border-planova-border p-6 shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <CalendarRange className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">Intelligent Calendar</h3>
              <p className="text-sm text-planova-muted mb-5">
                Manage schedules through day, week, month and agenda views.
              </p>
            </div>
            <div className="rounded-xl bg-planova-bg border border-planova-border p-3.5">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex gap-1 bg-white p-0.5 rounded-md border border-planova-border text-[10px] font-medium">
                  <span className="px-2 py-0.5 rounded bg-planova-lavender text-planova-indigo font-semibold">Week</span>
                  <span className="px-2 py-0.5 text-planova-muted">Month</span>
                  <span className="px-2 py-0.5 text-planova-muted">Agenda</span>
                </div>
                <span className="text-[10px] font-medium text-planova-muted">Dec 2026</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-[10px]">
                <div className="bg-white p-2 rounded-lg border border-planova-border">
                  <span className="text-planova-muted">04</span>
                  <div className="mt-1 px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-medium truncate">Team Sync</div>
                </div>
                <div className="bg-white p-2 rounded-lg border border-planova-border">
                  <span className="text-planova-muted">08</span>
                  <div className="mt-1 px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 font-medium truncate">Birthday</div>
                </div>
                <div className="bg-white p-2 rounded-lg border border-planova-border">
                  <span className="text-planova-muted">12</span>
                  <div className="mt-1 px-1.5 py-0.5 rounded bg-planova-lavender text-planova-indigo font-medium truncate">Launch</div>
                </div>
                <div className="bg-white p-2 rounded-lg border border-planova-border">
                  <span className="text-planova-muted">15</span>
                  <div className="mt-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium truncate">Deadline</div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Event Planning Workspace */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-planova-border p-6 shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-4">
                <FolderKanban className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">Event Planning Workspace</h3>
              <p className="text-sm text-planova-muted mb-5">
                Organize events with timelines, milestones, tasks, notes and documents.
              </p>
            </div>
            <div className="rounded-xl bg-planova-bg border border-planova-border p-3 space-y-2 text-[11px]">
              <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-planova-border">
                <span className="font-medium text-planova-navy">Milestone 1: Venue</span>
                <span className="text-emerald-600 font-semibold">Done</span>
              </div>
              <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-planova-border">
                <span className="font-medium text-planova-navy">Run-of-Show.doc</span>
                <span className="text-planova-indigo font-medium">Attached</span>
              </div>
            </div>
          </div>

          {/* 4. Team Collaboration */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-planova-border p-6 shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">Team Collaboration</h3>
              <p className="text-sm text-planova-muted mb-5">
                Invite people, assign responsibilities and work together.
              </p>
            </div>
            <div className="rounded-xl bg-planova-bg border border-planova-border p-3 space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-planova-indigo text-white text-[10px] font-bold flex items-center justify-center">AL</span>
                  <span className="font-medium text-planova-navy">Alex • Owner</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center justify-center">MK</span>
                  <span className="font-medium text-planova-navy">Maya • Logistics</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-white border border-planova-border text-planova-muted">Assigned</span>
              </div>
            </div>
          </div>

          {/* 5. Task Management */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-planova-border p-6 shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <CheckSquare className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">Task Management</h3>
              <p className="text-sm text-planova-muted mb-5">
                Track priorities, deadlines, ownership and completion.
              </p>
            </div>
            <div className="rounded-xl bg-planova-bg border border-planova-border p-3 space-y-2 text-[11px]">
              <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-planova-border">
                <span className="font-medium text-planova-navy">Finalize speaker list</span>
                <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 font-semibold text-[10px]">High</span>
              </div>
              <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-planova-border">
                <span className="font-medium text-planova-navy">Publish event page</span>
                <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 font-semibold text-[10px]">Dec 10</span>
              </div>
            </div>
          </div>

          {/* 6. Smart Scheduling */}
          <div className="md:col-span-3 bg-white rounded-2xl border border-planova-border p-6 shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">Smart Scheduling</h3>
              <p className="text-sm text-planova-muted mb-5">
                Identify overlapping commitments and find alternative time slots.
              </p>
            </div>
            <div className="rounded-xl bg-planova-bg border border-planova-border p-3 text-[11px] space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-lg border border-amber-200">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Conflict at 2:00 PM</span>
              </div>
              <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-planova-border">
                <span className="text-planova-navy font-medium">Suggested: 4:30 PM</span>
                <span className="text-planova-indigo font-semibold">Free</span>
              </div>
            </div>
          </div>

          {/* 7. Budget Management */}
          <div className="md:col-span-3 bg-white rounded-2xl border border-planova-border p-6 shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
                <Wallet className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">Budget Management</h3>
              <p className="text-sm text-planova-muted mb-5">
                Track expenses, budgets and remaining funds.
              </p>
            </div>
            <div className="rounded-xl bg-planova-bg border border-planova-border p-3 text-[11px]">
              <div className="flex justify-between font-semibold text-planova-navy mb-1.5">
                <span>$3,400 spent</span>
                <span className="text-emerald-600">$1,600 left</span>
              </div>
              <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-planova-border">
                <div className="h-full bg-teal-500 rounded-full w-[68%]" />
              </div>
            </div>
          </div>

          {/* 8. Incident Tracking & Reporting Management */}
          <div className="md:col-span-3 bg-white rounded-2xl border border-planova-border p-6 shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">Incident Tracking &amp; Reporting</h3>
              <p className="text-sm text-planova-muted mb-5">
                Log issues, track severity and resolution owners, and export post-event incident reports.
              </p>
            </div>
            <div className="rounded-xl bg-planova-bg border border-planova-border p-3.5 space-y-2 text-[11px]">
              <div className="flex items-center justify-between bg-white px-2.5 py-2 rounded-lg border border-planova-border">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span className="font-medium text-planova-navy">AV Mic Check Delay • Main Stage</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-600 font-semibold text-[10px]">High • Open</span>
              </div>
              <div className="flex items-center justify-between bg-white px-2.5 py-2 rounded-lg border border-planova-border">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="font-medium text-planova-navy">Badge Printer Jam • Registration</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[10px]">Resolved</span>
              </div>
            </div>
          </div>

          {/* 9. AI Planning Assistant */}
          <div className="md:col-span-3 bg-gradient-to-br from-white to-planova-lavenderSoft rounded-2xl border border-planova-indigo/25 p-6 shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-planova-indigo text-white flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">AI Planning Assistant</h3>
              <p className="text-sm text-planova-muted mb-5">
                Generate draft plans, timelines and task lists using natural-language instructions.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-planova-indigo/20 p-3 text-[11px] space-y-1.5">
              <p className="text-planova-indigo font-medium">“Plan a 2-day product offsite...”</p>
              <div className="flex items-center gap-1.5 text-planova-muted">
                <Check className="w-3 h-3 text-emerald-600" />
                <span>6 milestones &amp; 14 tasks drafted</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
