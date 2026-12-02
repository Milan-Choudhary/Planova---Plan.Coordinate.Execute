import React from 'react';
import { motion } from 'framer-motion';

const steps = [
  { num: '01', title: 'Create Your Plan', desc: 'Define your goal, event or activity.' },
  { num: '02', title: 'Organize Everything', desc: 'Add events, tasks, milestones, people and budgets.' },
  { num: '03', title: 'Coordinate Your Team', desc: 'Assign responsibilities and keep everyone updated.' },
  { num: '04', title: 'Execute with Confidence', desc: 'Track progress, manage schedules and complete your plan.', highlight: true },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-24 bg-white border-y border-planova-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <p className="text-xs font-semibold tracking-wider uppercase text-planova-indigo mb-3">Workflow</p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-planova-navy tracking-tight">
            From idea to execution in four simple steps.
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="hidden md:block absolute top-7 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-planova-lavender via-planova-indigo/40 to-planova-lavender" />
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="relative text-center md:text-left"
            >
              <div
                className={`w-14 h-14 mx-auto md:mx-0 rounded-2xl font-display font-extrabold text-lg flex items-center justify-center border-4 border-white shadow-sm mb-5 relative z-10 ${
                  step.highlight
                    ? 'bg-planova-indigo text-white'
                    : 'bg-planova-lavender text-planova-indigo'
                }`}
              >
                {step.num}
              </div>
              <h3 className="font-display text-base font-bold text-planova-navy mb-2">{step.title}</h3>
              <p className="text-sm text-planova-muted leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
