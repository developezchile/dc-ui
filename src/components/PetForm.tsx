'use client';

import { Pet } from '@/lib/api';
import { useState } from 'react';

interface PetFormProps {
  pet?: Pet | null;
  ownerId: number;
  onSubmit: (pet: Omit<Pet, 'petId'>) => void;
  onCancel: () => void;
}

export default function PetForm({ pet, ownerId, onSubmit, onCancel }: PetFormProps) {
  const [formData, setFormData] = useState(() => ({
    name: pet?.name ?? '',
    type: pet?.type ?? '',
    breed: pet?.breed ?? '',
    age: pet?.age ?? 0,
    weight: pet?.weight ?? 0,
    status: pet?.status ?? '',
    notes: pet?.notes ?? '',
    ownerId: pet?.ownerId ?? ownerId,
    petStatus: pet?.petStatus ?? '',
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
          Name
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
          Type
        </label>
        <input
          type="text"
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
          Breed
        </label>
        <input
          type="text"
          value={formData.breed}
          onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
          className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
            Age (years)
          </label>
          <input
            type="number"
            min="0"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
            Weight (kg)
          </label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={formData.weight}
            onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
          Status
        </label>
        <select
          value={formData.petStatus}
          onChange={(e) => setFormData({ ...formData, petStatus: e.target.value })}
          className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
          required
        >
          <option value="">Select status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
          Notes
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-stone-700 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors dark:bg-stone-700 dark:text-stone-300 dark:hover:bg-stone-600"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-white bg-clay-500 rounded-lg hover:bg-clay-600 transition-colors"
        >
          {pet ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
}
