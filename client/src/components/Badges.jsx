import React from 'react';

/**
 * Status Badge Component (SaaS style with clean dot indicator)
 * - Pending: Warm Amber
 * - In Progress: Modern Blue
 * - Resolved: Emerald Green
 */
export const StatusBadge = ({ status }) => {
  const normalized = status || 'Pending';

  let colorClasses = 'bg-amber-50/90 text-amber-700 border-amber-200/80';
  let dotClass = 'bg-amber-500';

  if (normalized === 'In Progress') {
    colorClasses = 'bg-blue-50/90 text-blue-700 border-blue-200/80';
    dotClass = 'bg-blue-500 animate-pulse';
  } else if (normalized === 'Resolved') {
    colorClasses = 'bg-emerald-50/90 text-emerald-700 border-emerald-200/80';
    dotClass = 'bg-emerald-500';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${colorClasses} tracking-tight shadow-xs`}
    >
      <span className={`w-1.5 h-1.5 mr-1.5 rounded-full ${dotClass}`}></span>
      {normalized}
    </span>
  );
};

/**
 * Priority Badge Component
 * - Low: Soft slate
 * - Medium: Amber
 * - High: Orange / Coral
 * - Critical: Rose / Crimson
 */
export const PriorityBadge = ({ priority, score }) => {
  const normalized = priority || 'Low';

  let colorClasses = 'bg-slate-100/90 text-slate-700 border-slate-200';
  let dotColor = 'bg-slate-400';

  if (normalized === 'Critical') {
    colorClasses = 'bg-rose-50 text-rose-700 border-rose-200';
    dotColor = 'bg-rose-500';
  } else if (normalized === 'High') {
    colorClasses = 'bg-orange-50 text-orange-700 border-orange-200';
    dotColor = 'bg-orange-500';
  } else if (normalized === 'Medium') {
    colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
    dotColor = 'bg-amber-500';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${colorClasses} tracking-tight shadow-xs`}
      title={score !== undefined ? `Dynamic Priority Score: ${score}` : undefined}
    >
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${dotColor}`}></span>
      <span>{normalized} Priority</span>
      {score !== undefined && (
        <span className="ml-1 text-[10px] opacity-75 font-mono">({score})</span>
      )}
    </span>
  );
};

/**
 * Category Badge Component
 */
export const CategoryBadge = ({ category }) => {
  const categoryIcons = {
    Road: '🛣️',
    Garbage: '🗑️',
    Water: '💧',
    Electricity: '⚡',
    Other: '📌',
  };

  const icon = categoryIcons[category] || '🏷️';

  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100/80 text-slate-700 border border-slate-200/60 shadow-xs">
      <span className="mr-1.5 text-[11px]">{icon}</span>
      <span>{category || 'General'}</span>
    </span>
  );
};

/**
 * Role Badge Component
 */
export const RoleBadge = ({ role }) => {
  const isOfficer = role === 'officer';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border ${
        isOfficer
          ? 'bg-purple-50 text-purple-700 border-purple-200'
          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
      }`}
    >
      {isOfficer ? '🛡️ Officer' : '👤 Citizen'}
    </span>
  );
};

export default { StatusBadge, PriorityBadge, CategoryBadge, RoleBadge };
