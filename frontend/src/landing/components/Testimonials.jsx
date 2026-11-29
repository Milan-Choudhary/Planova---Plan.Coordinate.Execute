import React from 'react';

const samples = [
  {
    quote: '“Having our event timeline, speaker checklist, and budget in one place eliminated the endless spreadsheet back-and-forth.”',
    initials: 'EO',
    badgeStyle: 'bg-planova-lavender text-planova-indigo',
    role: 'Event Organizer (Sample)',
    context: 'Campus Hackathon Lead',
  },
  {
    quote: '“Our product launch team finally sees the same calendar, owners, and deadlines without digging through five different apps.”',
    initials: 'PM',
    badgeStyle: 'bg-emerald-50 text-emerald-700',
    role: 'Product Lead (Sample)',
    context: 'Cross-Functional Team',
  },
  {
    quote: '“From coordinating a family celebration to tracking group travel itineraries, everything stays calm and easy to follow.”',
    initials: 'GP',
    badgeStyle: 'bg-amber-50 text-amber-700',
    role: 'Group Planner (Sample)',
    context: 'Personal & Group Events',
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 bg-planova-bg border-t border-planova-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <span className="inline-block text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-white border border-planova-border text-planova-muted mb-3">
            Illustrative Sample Testimonials
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-planova-navy tracking-tight">
            Designed for organizers, teams, and planners.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {samples.map((item) => (
            <blockquote
              key={item.role}
              className="bg-white rounded-2xl border border-planova-border p-6 shadow-card flex flex-col justify-between"
            >
              <p className="text-sm text-planova-navy leading-relaxed mb-5">{item.quote}</p>
              <footer className="flex items-center gap-3 pt-4 border-t border-planova-border">
                <span className={`w-8 h-8 rounded-full ${item.badgeStyle} text-xs font-bold flex items-center justify-center`}>
                  {item.initials}
                </span>
                <div>
                  <p className="text-xs font-bold text-planova-navy">{item.role}</p>
                  <p className="text-[11px] text-planova-muted">{item.context}</p>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
