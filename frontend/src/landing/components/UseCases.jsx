import React from 'react';
import { motion } from 'framer-motion';

const categories = [
  { emoji: '🎉', badge: 'Social', badgeStyle: 'bg-pink-50 text-pink-700', iconBg: 'bg-pink-50', title: 'Celebrations', desc: 'Birthdays, weddings and parties.' },
  { emoji: '🎓', badge: 'Campus', badgeStyle: 'bg-planova-lavender text-planova-indigo', iconBg: 'bg-indigo-50', title: 'Education', desc: 'Hackathons, workshops and college festivals.' },
  { emoji: '💼', badge: 'Work', badgeStyle: 'bg-blue-50 text-blue-700', iconBg: 'bg-blue-50', title: 'Professional', desc: 'Meetings, conferences and launches.' },
  { emoji: '✈️', badge: 'Itineraries', badgeStyle: 'bg-cyan-50 text-cyan-700', iconBg: 'bg-cyan-50', title: 'Travel', desc: 'Trips, itineraries and group activities.' },
  { emoji: '🎯', badge: 'Focus', badgeStyle: 'bg-amber-50 text-amber-700', iconBg: 'bg-amber-50', title: 'Personal', desc: 'Goals, routines and personal milestones.' },
  { emoji: '👥', badge: 'Collaboration', badgeStyle: 'bg-emerald-50 text-emerald-700', iconBg: 'bg-emerald-50', title: 'Team Projects', desc: 'Shared projects and collaborative planning.' },
];

export default function UseCases() {
  return (
    <section id="use-cases" className="py-20 sm:py-24 bg-planova-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs font-semibold tracking-wider uppercase text-planova-indigo mb-3">Use Cases</p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-planova-navy tracking-tight">
            One platform. Endless possibilities.
          </h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {categories.map((cat) => (
            <div
              key={cat.title}
              className="bg-white rounded-2xl border border-planova-border p-6 shadow-card hover:-translate-y-1 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <span className={`w-11 h-11 rounded-xl ${cat.iconBg} flex items-center justify-center text-xl`}>
                  {cat.emoji}
                </span>
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${cat.badgeStyle}`}>
                  {cat.badge}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-1.5">{cat.title}</h3>
              <p className="text-sm text-planova-muted">{cat.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
