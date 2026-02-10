'use client';

import React from 'react';
import { cn } from '@/lib/utils';

type GateStatus = 'passed' | 'pending' | 'locked' | 'blocked';

interface Requirement {
  id: string;
  label: string;
  status: 'complete' | 'incomplete' | 'pending';
  owner?: string;
}

interface GateCheckpointProps {
  name: string;
  status: GateStatus;
  description?: string;
  requirements?: Requirement[];
  passedAt?: Date;
  passedBy?: string;
  onReview?: () => void;
  className?: string;
}

const gateConfig = {
  passed: {
    icon: '✓',
    color: 'var(--gate-passed)',
    bg: 'var(--gate-passed-bg)',
    label: 'Passed',
    emoji: '✅',
  },
  pending: {
    icon: '⏳',
    color: 'var(--gate-pending)',
    bg: 'var(--gate-pending-bg)',
    label: 'Pending Review',
    emoji: '⏳',
  },
  locked: {
    icon: '🔒',
    color: 'var(--gate-locked)',
    bg: 'var(--gate-locked-bg)',
    label: 'Locked',
    emoji: '🔒',
  },
  blocked: {
    icon: '⚠',
    color: 'var(--gate-blocked)',
    bg: 'var(--gate-blocked-bg)',
    label: 'Blocked',
    emoji: '⚠️',
  },
};

const requirementStatusConfig = {
  complete: { color: 'var(--success)', icon: '✓' },
  incomplete: { color: 'var(--error)', icon: '✗' },
  pending: { color: 'var(--warning)', icon: '○' },
};

export function GateCheckpoint({
  name,
  status,
  description,
  requirements = [],
  passedAt,
  passedBy,
  onReview,
  className,
}: GateCheckpointProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const config = gateConfig[status];

  const completedReqs = requirements.filter((r) => r.status === 'complete').length;
  const totalReqs = requirements.length;
  const progress = totalReqs > 0 ? (completedReqs / totalReqs) * 100 : 0;

  return (
    <div
      className={cn(
        'gate-checkpoint',
        'relative overflow-hidden',
        'bg-[var(--bg-secondary)] border-2 rounded-lg',
        'transition-all duration-300',
        className
      )}
      style={{
        borderColor: config.color,
        boxShadow: status === 'pending' ? `0 0 20px ${config.color}40` : undefined,
      }}
    >
      {/* Status Bar */}
      <div
        className="absolute inset-x-0 top-0 h-1 transition-all duration-500"
        style={{
          background: `linear-gradient(to right, ${config.color} ${progress}%, var(--bg-tertiary) ${progress}%)`,
        }}
      />

      {/* Main Content */}
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-4 mb-3">
          {/* Gate Icon */}
          <div
            className={cn(
              'flex items-center justify-center',
              'w-12 h-12 rounded-lg border-2 font-display text-2xl',
              'transition-all duration-300',
              status === 'pending' && 'animate-pulse'
            )}
            style={{
              borderColor: config.color,
              backgroundColor: config.bg,
            }}
          >
            {config.emoji}
          </div>

          {/* Gate Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">{name}</h3>
              <span
                className="px-2 py-0.5 rounded-md text-xs font-mono font-semibold uppercase tracking-wide border"
                style={{
                  color: config.color,
                  borderColor: config.color,
                  backgroundColor: config.bg,
                }}
              >
                {config.label}
              </span>
            </div>

            {description && (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
            )}

            {/* Pass Info */}
            {status === 'passed' && passedAt && (
              <div className="flex items-center gap-2 mt-2 text-xs text-[var(--text-tertiary)]">
                <span>✓ Passed {formatDate(passedAt)}</span>
                {passedBy && <span>• by {passedBy}</span>}
              </div>
            )}
          </div>

          {/* Expand Toggle */}
          {requirements.length > 0 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={cn(
                'w-8 h-8 rounded-md flex items-center justify-center',
                'bg-[var(--bg-tertiary)] text-[var(--text-secondary)]',
                'hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
                'transition-all duration-200 border border-[var(--border-default)]'
              )}
            >
              <span className={cn('transition-transform duration-200', isExpanded && 'rotate-180')}>
                ↓
              </span>
            </button>
          )}
        </div>

        {/* Requirements Progress Bar */}
        {requirements.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Requirements: {completedReqs}/{totalReqs}
              </span>
              <span className="text-xs font-mono text-[var(--text-tertiary)]">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-500 rounded-full"
                style={{
                  width: `${progress}%`,
                  backgroundColor: config.color,
                }}
              />
            </div>
          </div>
        )}

        {/* Expandable Requirements */}
        <div
          className={cn(
            'overflow-hidden transition-all duration-300',
            isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
          )}
        >
          <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
            {requirements.map((req) => (
              <div
                key={req.id}
                className="flex items-center gap-3 p-2 rounded-md bg-[var(--bg-tertiary)] border border-[var(--border-subtle)]"
              >
                {/* Status Icon */}
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    color: requirementStatusConfig[req.status].color,
                    backgroundColor: `${requirementStatusConfig[req.status].color}20`,
                  }}
                >
                  {requirementStatusConfig[req.status].icon}
                </div>

                {/* Label */}
                <span
                  className={cn(
                    'flex-1 text-sm',
                    req.status === 'complete'
                      ? 'text-[var(--text-secondary)] line-through'
                      : 'text-[var(--text-primary)]'
                  )}
                >
                  {req.label}
                </span>

                {/* Owner */}
                {req.owner && (
                  <span className="text-xs text-[var(--text-tertiary)] font-mono">{req.owner}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        {onReview && status !== 'locked' && (
          <button
            onClick={onReview}
            disabled={status === 'locked'}
            className={cn(
              'w-full mt-4 px-4 py-2 rounded-md font-medium text-sm transition-all',
              'border focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-secondary)]',
              status === 'passed'
                ? 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-default)] hover:bg-[var(--bg-elevated)]'
                : 'text-white border-transparent'
            )}
            style={{
              backgroundColor: status !== 'passed' ? config.color : undefined,
              boxShadow: status === 'pending' ? `0 0 15px ${config.color}40` : undefined,
            }}
          >
            {status === 'passed' ? 'View Details' : status === 'pending' ? 'Review Gate' : 'Check Requirements'}
          </button>
        )}
      </div>

      {/* Glow Effect for Pending */}
      {status === 'pending' && (
        <div
          className="absolute inset-0 opacity-30 pointer-events-none animate-pulse"
          style={{
            background: `radial-gradient(circle at 50% 0%, ${config.color}40 0%, transparent 70%)`,
          }}
        />
      )}
    </div>
  );
}

// Compact variant for timeline/list view
export function GateCheckpointCompact({
  name,
  status,
  requirements,
  className,
}: Pick<GateCheckpointProps, 'name' | 'status' | 'requirements' | 'className'>) {
  const config = gateConfig[status];
  const completedReqs = requirements?.filter((r) => r.status === 'complete').length || 0;
  const totalReqs = requirements?.length || 0;

  return (
    <div
      className={cn(
        'gate-checkpoint-compact',
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full',
        'border text-xs font-mono font-medium transition-all',
        status === 'pending' && 'animate-pulse',
        className
      )}
      style={{
        color: config.color,
        borderColor: config.color,
        backgroundColor: config.bg,
      }}
    >
      <span>{config.emoji}</span>
      <span>{name}</span>
      {totalReqs > 0 && (
        <span className="text-[10px] opacity-75">
          {completedReqs}/{totalReqs}
        </span>
      )}
    </div>
  );
}

// Helper functions
function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / 86400000);

  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
