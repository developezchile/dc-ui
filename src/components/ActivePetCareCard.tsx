'use client';

import { useState } from 'react';
import { PetCareAssignment } from '@/lib/api';

interface ActivePetCareCardProps {
  assignment: PetCareAssignment;
  onMarkCompleted?: (id: number) => Promise<void>;
}

export default function ActivePetCareCard({ assignment, onMarkCompleted }: ActivePetCareCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [completing, setCompleting] = useState(false);

  const statusStyles: Record<string, string> = {
    WAITING_APPROVAL: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    ACTIVE: 'bg-pine-100 text-pine-700 dark:bg-pine-900/30 dark:text-pine-400',
    UPCOMING: 'bg-pine-100 text-pine-700 dark:bg-pine-900/30 dark:text-pine-400',
    COMPLETED: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-400',
    PAID: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  };

  const formatDateRange = (start: string, end: string) => {
    const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${new Date(start).toLocaleDateString('en-US', opts)} - ${new Date(end).toLocaleDateString('en-US', opts)}`;
  };

  const calculateDaysLeft = () => {
    const endMs = new Date(assignment.endDate).getTime();
    const nowMs = Date.now();
    return Math.ceil((endMs - nowMs) / 86400000);
  };

  const handleComplete = async () => {
    if (!onMarkCompleted) return;
    setCompleting(true);
    try {
      await onMarkCompleted(assignment.id);
    } finally {
      setCompleting(false);
      setConfirming(false);
    }
  };

  return (
    <article className="bg-white dark:bg-stone-900 rounded-xl shadow-sm border border-stone-200 dark:border-stone-800 p-6 hover:shadow-lg transition-shadow">
      <header className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-pine-100 dark:bg-pine-900/30 flex items-center justify-center text-clay-500 dark:text-clay-400 font-bold text-lg">
            {assignment.petName.charAt(0)}
          </div>
          <div>
            <h3 className="font-bold text-lg text-stone-900 dark:text-white">{assignment.petName}</h3>
            <p className="text-sm text-stone-500 dark:text-stone-400">{assignment.petBreed} · {assignment.petType}</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyles[assignment.status]}`}>
          {assignment.status.replace('_', ' ')}
        </span>
      </header>

      <div className="space-y-2 mb-4 text-sm text-stone-600 dark:text-stone-400">
        <p><span className="font-medium">Owner:</span> {assignment.ownerName}</p>
        <p><span className="font-medium">Contact:</span> {assignment.ownerPhone}</p>
        <p><span className="font-medium">Period:</span> {formatDateRange(assignment.startDate, assignment.endDate)}</p>
      </div>

      {assignment.notes && (
        <p className="text-sm text-stone-600 dark:text-stone-400 mb-4 p-3 bg-stone-50 dark:bg-stone-800 rounded-lg italic">
          &quot;{assignment.notes}&quot;
        </p>
      )}

      <footer className="flex items-center justify-between pt-4 border-t border-stone-100 dark:border-stone-800">
        <p className="text-stone-900 dark:text-white">
          <span className="text-2xl font-bold">${assignment.dailyRate}</span>
          <span className="text-sm text-stone-500 dark:text-stone-400">/day</span>
        </p>
        {assignment.status === 'ACTIVE' && (
          <div className="text-right">
            <p className="text-xs text-stone-500 dark:text-stone-400">Days left</p>
            <p className="text-xl font-bold text-clay-500 dark:text-clay-400">{calculateDaysLeft()}</p>
          </div>
        )}
      </footer>

      {assignment.status === 'WAITING_APPROVAL' && (
        <p className="mt-4 text-sm text-amber-600 dark:text-amber-400 italic">
          Waiting for the owner to approve &amp; pay before this sitting starts.
        </p>
      )}

      {assignment.status === 'ACTIVE' && onMarkCompleted && (
        <div className="mt-4">
          {confirming ? (
            <div className="flex gap-2">
              <button
                onClick={handleComplete}
                disabled={completing}
                className="flex-1 px-4 py-2 bg-pine-600 text-white rounded-lg hover:bg-pine-700 transition-colors font-medium disabled:opacity-50"
              >
                {completing ? 'Completing...' : 'Confirm completion'}
              </button>
              <button
                onClick={() => setConfirming(false)}
                disabled={completing}
                className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 transition-colors font-medium dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="w-full px-4 py-2 bg-clay-500 text-white rounded-lg hover:bg-clay-600 transition-colors font-medium"
            >
              Mark as completed
            </button>
          )}
        </div>
      )}
    </article>
  );
}
