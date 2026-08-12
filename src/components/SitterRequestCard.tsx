'use client';

import { useState } from 'react';
import { PetToCare, petsToCareApi, authApi } from '@/lib/api';
import { Notyf } from 'notyf';


interface SitterRequestProps {
  pet: PetToCare;
  onSuccess?: () => void;
}

export default function SitterRequestCard({ pet, onSuccess }: SitterRequestProps) {
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = async () => {
    setIsApplying(true);
    try {
      const user = authApi.getUser();
      const today = new Date().toISOString().split('T')[0];
      await petsToCareApi.applyToSit(pet.petId, {
        sitterId: user?.id ?? 0,
        startDate: today,
        endDate: today,
        dailyRate: pet.dailyRate,
        totalAmount: pet.totalAmount,
        notes: '',
      });
        const notyf = new Notyf({
        duration: 3000,
        position: {
          x: 'center',
          y: 'center',
        }
      });
      notyf.success('Application submitted successfully!');
      onSuccess?.();
    } catch (error) {
        const notyf = new Notyf({
        duration: 3000,
        position: {
          x: 'center',
          y: 'center',
        }
      });
      notyf.error('Failed to apply to sit');
    } finally {
      setIsApplying(false);
    }
  };

  const {
    ownerName,
    petName,
    startDate,
    endDate,
    location,
    notes,
    dailyRate,
    totalAmount,
  } = pet;
  const initials = ownerName.slice(0, 2).toUpperCase();
  const dateRange = `${startDate} - ${endDate}`;

  return (
    <article className="bg-white dark:bg-stone-900 rounded-xl shadow-sm border border-stone-200 dark:border-stone-800 p-6 hover:shadow-lg transition-shadow">
      {/* Owner Section */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-pine-100 dark:bg-pine-900/30 flex items-center justify-center text-clay-500 dark:text-clay-400 font-semibold text-sm">
            {initials}
          </div>
          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wide">Owner</p>
            <p className="font-semibold text-stone-900 dark:text-white">{ownerName}</p>
          </div>
        </div>
      </div>

      {/* Pet Info Section */}
      <div className="mb-4 pb-4 border-b border-stone-100 dark:border-stone-800">
        <p className="text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wide mb-1">Pet Name</p>
        <p className="text-lg font-bold text-stone-900 dark:text-white">{petName}</p>
      </div>

      {/* Pet Details Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wide mb-1">Location</p>
          <p className="text-sm font-medium text-stone-900 dark:text-white">{location}</p>
        </div>
        <div>
          <p className="text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wide mb-1">Date Range</p>
          <div className="flex items-center gap-1.5">
            <svg className="h-3.5 w-3.5 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm font-medium text-stone-900 dark:text-white">{dateRange}</p>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mb-4">
        <p className="text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wide mb-1">Notes</p>
        <p className="text-sm text-stone-600 dark:text-stone-400 line-clamp-3">{notes}</p>
      </div>

      {/* Rate & Action */}
      <div className="flex items-center justify-between pt-4 border-t border-stone-100 dark:border-stone-800">
        <div>
          <p className="text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wide mb-1">Rate</p>
          <p className="text-stone-900 dark:text-white">
            <span className="text-2xl font-bold">${dailyRate}</span>
            <span className="text-sm text-stone-500 dark:text-stone-400">/day</span>
          </p>
          <p className="text-stone-900 dark:text-white">
            <span className="text-sm text-stone-500 dark:text-stone-400">Total Amount</span>
            <span className="text-2xl font-bold">${totalAmount}</span>
          </p>

        </div>
        <button
          onClick={handleApply}
          disabled={isApplying}
          className="px-4 py-2 bg-clay-500 text-white text-sm font-medium rounded-lg hover:bg-clay-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isApplying ? 'Applying...' : 'Apply to Sit'}
        </button>
      </div>
    </article>
  );
}
