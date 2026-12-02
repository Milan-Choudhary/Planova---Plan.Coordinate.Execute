import React, { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

const presets = {
  hackathon: {
    label: 'College Hackathon',
    prompt: '"Help me organize a college hackathon for 200 students in 30 days."',
    steps: [
      'Finalize venue.',
      'Contact sponsors.',
      'Open registrations.',
      'Arrange volunteers.',
      'Prepare event infrastructure.',
      'Finalize event-day schedule.',
    ],
  },
  launch: {
    label: 'Product Launch',
    prompt: '"Plan a SaaS product launch campaign for Dec 12 with a 4-person team."',
    steps: [
      'Lock launch messaging & demo.',
      'Publish changelog & landing page.',
      'Schedule social & email announcements.',
      'Coordinate customer support readiness.',
      'Run final QA & staging check.',
      'Host live launch-day Q&A.',
    ],
  },
  trip: {
    label: 'Group Trip',
    prompt: '"Organize a 5-day group mountain trip for 8 friends next month."',
    steps: [
      'Confirm travel dates & headcount.',
      'Book group accommodation.',
      'Split shared transport & budget.',
      'Build day-by-day activity itinerary.',
      'Assign packing & gear checklist.',
      'Share offline maps & emergency contacts.',
    ],
  },
};

export default function AIPlanning() {
  const [selected, setSelected] = useState('hackathon');
  const current = presets[selected];

  return (
    <section
      id="ai-planning"
      className="py-20 sm:py-24 bg-gradient-to-br from-[#F3F1FF] via-[#EAE7FF]/70 to-[#F8F9FC] border-y border-planova-indigo/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-white text-planova-indigo border border-planova-indigo/20 mb-4">
              <Sparkles className="w-3.5 h-3.5" /> Smart Planning Preview
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-planova-navy tracking-tight mb-4">
              Tell us your idea. We'll help you plan it.
            </h2>
            <p className="text-base text-planova-muted leading-relaxed mb-4">
              Turn a simple instruction into an actionable plan with tasks, timelines and milestones.
            </p>
            <p className="text-xs text-planova-muted mb-6">
              Interactive concept preview showing how natural-language prompts structure into ready-to-assign steps.
            </p>
            <a
              href="#product-preview"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-planova-indigo hover:bg-planova-indigoDark text-white font-semibold text-sm shadow-sm transition-all"
            >
              Discover Smart Planning
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-planova-indigo/20 shadow-dashboard p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="text-[11px] font-semibold text-planova-muted mr-1">Try scenario:</span>
                {Object.entries(presets).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelected(key)}
                    className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                      selected === key
                        ? 'font-semibold bg-planova-lavender text-planova-indigo'
                        : 'font-medium bg-gray-100 text-planova-muted hover:text-planova-navy'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-planova-bg border border-planova-border mb-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-planova-indigo mb-1">Prompt</p>
                <p className="text-sm font-medium text-planova-navy">{current.prompt}</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-bold text-planova-navy">Generated Plan Preview</p>
                  <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    6 Milestones
                  </span>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                  {current.steps.map((step, i) => (
                    <li
                      key={step}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-planova-bg border border-planova-border"
                    >
                      <span className="w-5 h-5 rounded-full bg-planova-lavender text-planova-indigo text-[11px] font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-planova-navy font-medium">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
