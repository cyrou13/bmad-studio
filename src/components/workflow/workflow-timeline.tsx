'use client';

import React from 'react';
import { cn } from '@/lib/utils';

type PhaseStatus = 'completed' | 'active' | 'pending' | 'locked';
type GateStatus = 'passed' | 'pending' | 'locked' | 'blocked';

interface Phase {
  id: string;
  name: string;
  status: PhaseStatus;
  color: string;
}

interface Gate {
  id: string;
  name: string;
  status: GateStatus;
}

interface WorkflowTimelineProps {
  currentPhase: string;
  phases: Phase[];
  gates: Gate[];
  className?: string;
}

const phaseColors: Record<string, string> = {
  analysis: 'var(--phase-analysis)',
  planning: 'var(--phase-planning)',
  solutioning: 'var(--phase-solutioning)',
  sprint: 'var(--phase-sprint)',
  release: 'var(--phase-release)',
};

const gateIcons: Record<GateStatus, string> = {
  passed: '✓',
  pending: '⏳',
  locked: '🔒',
  blocked: '⚠',
};

const gateColors: Record<GateStatus, string> = {
  passed: 'var(--gate-passed)',
  pending: 'var(--gate-pending)',
  locked: 'var(--gate-locked)',
  blocked: 'var(--gate-blocked)',
};

export function WorkflowTimeline({
  currentPhase,
  phases,
  gates,
  className,
}: WorkflowTimelineProps) {
  const getPhaseStatus = (phase: Phase): PhaseStatus => {
    if (phase.id === currentPhase) return 'active';
    const currentIndex = phases.findIndex((p) => p.id === currentPhase);
    const phaseIndex = phases.findIndex((p) => p.id === phase.id);
    if (phaseIndex < currentIndex) return 'completed';
    return 'pending';
  };

  return (
    <div
      className={cn(
        'workflow-timeline',
        'relative w-full px-8 py-4',
        'bg-[var(--bg-secondary)] border-b border-[var(--border-default)]',
        className
      )}
    >
      {/* Progress Bar Background */}
      <div className="absolute top-1/2 left-8 right-8 h-[2px] bg-[var(--border-subtle)] -translate-y-1/2" />

      {/* Active Progress Fill */}
      <div
        className="absolute top-1/2 left-8 h-[2px] bg-gradient-to-r from-[var(--phase-analysis)] via-[var(--phase-planning)] to-[var(--phase-solutioning)] -translate-y-1/2 transition-all duration-700"
        style={{
          width: `${(phases.findIndex((p) => p.id === currentPhase) / (phases.length - 1)) * 100}%`,
        }}
      />

      {/* Phases & Gates */}
      <div className="relative flex items-center justify-between">
        {phases.map((phase, idx) => {
          const status = getPhaseStatus(phase);
          const gate = gates[idx];
          const isActive = phase.id === currentPhase;
          const isCompleted = status === 'completed';
          const isPending = status === 'pending';

          return (
            <React.Fragment key={phase.id}>
              {/* Phase Node */}
              <div className="flex flex-col items-center gap-2 animate-fadeIn" style={{ animationDelay: `${idx * 50}ms` }}>
                {/* Phase Circle */}
                <div
                  className={cn(
                    'relative flex items-center justify-center',
                    'w-10 h-10 rounded-full border-2 transition-all duration-300',
                    'font-mono text-sm font-semibold z-10',
                    isActive && 'scale-110 shadow-lg animate-pulse',
                    isCompleted && 'bg-gradient-to-br shadow-md',
                    isPending && 'border-[var(--border-default)] bg-[var(--bg-secondary)]'
                  )}
                  style={{
                    borderColor: isActive || isCompleted ? phaseColors[phase.id] : 'var(--border-default)',
                    backgroundColor: isCompleted ? phaseColors[phase.id] : isActive ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                    color: isCompleted ? 'var(--text-inverse)' : isActive ? phaseColors[phase.id] : 'var(--text-tertiary)',
                    boxShadow: isActive ? `0 0 20px ${phaseColors[phase.id]}40` : undefined,
                  }}
                >
                  {isCompleted ? '✓' : idx + 1}

                  {/* Active Pulse Ring */}
                  {isActive && (
                    <div
                      className="absolute inset-0 rounded-full animate-ping opacity-75"
                      style={{ backgroundColor: phaseColors[phase.id] }}
                    />
                  )}
                </div>

                {/* Phase Label */}
                <div className="flex flex-col items-center gap-1 min-w-[100px]">
                  <span
                    className={cn(
                      'text-xs font-medium transition-colors',
                      isActive && 'font-semibold',
                      isCompleted ? 'text-[var(--text-primary)]' : isPending ? 'text-[var(--text-tertiary)]' : ''
                    )}
                    style={{
                      color: isActive ? phaseColors[phase.id] : undefined,
                    }}
                  >
                    {phase.name}
                  </span>

                  {/* Gate Status */}
                  {gate && (
                    <div
                      className={cn(
                        'flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border transition-all',
                        gate.status === 'passed' && 'bg-[var(--gate-passed-bg)] border-[var(--gate-passed)]',
                        gate.status === 'pending' && 'bg-[var(--gate-pending-bg)] border-[var(--gate-pending)]',
                        gate.status === 'locked' && 'bg-[var(--gate-locked-bg)] border-[var(--gate-locked)]',
                        gate.status === 'blocked' && 'bg-[var(--gate-blocked-bg)] border-[var(--gate-blocked)]'
                      )}
                    >
                      <span>{gateIcons[gate.status]}</span>
                      <span style={{ color: gateColors[gate.status] }}>{gate.name}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Connector Line (except after last phase) */}
              {idx < phases.length - 1 && (
                <div className="flex-1 h-[2px] relative" style={{ zIndex: 0 }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

// Compact variant for mobile or sidebar
export function WorkflowTimelineCompact({
  currentPhase,
  phases,
  gates,
  className,
}: WorkflowTimelineProps) {
  return (
    <div className={cn('workflow-timeline-compact', 'flex flex-col gap-2', className)}>
      {phases.map((phase, idx) => {
        const isActive = phase.id === currentPhase;
        const gate = gates[idx];

        return (
          <div key={phase.id} className="flex items-center gap-3">
            {/* Phase Indicator */}
            <div
              className={cn(
                'w-2 h-2 rounded-full transition-all',
                isActive && 'w-3 h-3 shadow-lg animate-pulse'
              )}
              style={{
                backgroundColor: isActive ? phaseColors[phase.id] : 'var(--border-default)',
                boxShadow: isActive ? `0 0 10px ${phaseColors[phase.id]}` : undefined,
              }}
            />

            {/* Phase Info */}
            <div className="flex-1 flex items-center justify-between">
              <span
                className={cn(
                  'text-xs font-medium transition-colors',
                  isActive ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-tertiary)]'
                )}
              >
                {phase.name}
              </span>

              {gate && (
                <span className="text-[10px]" title={gate.name}>
                  {gateIcons[gate.status]}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
