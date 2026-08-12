'use client';

import { useState } from 'react';
import { bankAccountApi, SitterBankAccount } from '@/lib/api';
import { Notyf } from 'notyf';

// Fintoc's institution_id values for Chile's main banks — sent verbatim as the Transfer
// counterparty's institution_id, so these codes must match Fintoc's vocabulary exactly.
const CHILEAN_BANKS = [
  { code: 'cl_banco_de_chile', name: 'Banco de Chile' },
  { code: 'cl_banco_estado', name: 'BancoEstado' },
  { code: 'cl_banco_santander', name: 'Banco Santander' },
  { code: 'cl_banco_bci', name: 'Banco BCI' },
  { code: 'cl_banco_itau', name: 'Banco Itaú' },
  { code: 'cl_scotiabank', name: 'Scotiabank' },
  { code: 'cl_banco_falabella', name: 'Banco Falabella' },
  { code: 'cl_banco_security', name: 'Banco Security' },
  { code: 'cl_banco_consorcio', name: 'Banco Consorcio' },
];

interface BankAccountFormProps {
  existing?: SitterBankAccount | null;
  onSaved: () => void;
}

export default function BankAccountForm({ existing, onSaved }: BankAccountFormProps) {
  const [bankCode, setBankCode] = useState(existing?.bankCode ?? CHILEAN_BANKS[0].code);
  const [accountType, setAccountType] = useState(existing?.accountType ?? 'checking_account');
  const [accountNumber, setAccountNumber] = useState('');
  const [rut, setRut] = useState(existing?.rut ?? '');
  const [holderName, setHolderName] = useState(existing?.holderName ?? '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const notyf = new Notyf({ duration: 3000, position: { x: 'center', y: 'center' } });
    try {
      const bank = CHILEAN_BANKS.find((b) => b.code === bankCode);
      await bankAccountApi.save({
        bankCode,
        bankName: bank?.name,
        accountType,
        accountNumber,
        rut,
        holderName,
      });
      notyf.success('Bank account saved — any held payouts will be sent shortly.');
      onSaved();
    } catch (err) {
      notyf.error(err instanceof Error ? err.message : 'Failed to save bank account');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 bg-white dark:bg-stone-900 rounded-xl p-6 border border-stone-200 dark:border-stone-800">
      <h3 className="font-semibold text-stone-900 dark:text-white">
        {existing ? 'Update payout bank account' : 'Add a payout bank account'}
      </h3>
      <p className="text-sm text-stone-500 dark:text-stone-400">
        Your share of each completed payment is sent here automatically via Fintoc.
      </p>

      <div>
        <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1">Bank</label>
        <select
          value={bankCode}
          onChange={(e) => setBankCode(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white"
        >
          {CHILEAN_BANKS.map((b) => (
            <option key={b.code} value={b.code}>{b.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1">Account type</label>
        <select
          value={accountType}
          onChange={(e) => setAccountType(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white"
        >
          <option value="checking_account">Checking account</option>
          <option value="sight_account">Sight account (Cuenta Vista)</option>
        </select>
      </div>

      <div>
        <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1">Account number</label>
        <input
          type="text"
          required
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
          placeholder={existing ? existing.accountNumberMasked : ''}
          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white"
        />
      </div>

      <div>
        <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1">RUT</label>
        <input
          type="text"
          required
          value={rut}
          onChange={(e) => setRut(e.target.value)}
          placeholder="11.111.111-1"
          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white"
        />
      </div>

      <div>
        <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1">Account holder name</label>
        <input
          type="text"
          required
          value={holderName}
          onChange={(e) => setHolderName(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full px-4 py-2 bg-clay-500 text-white rounded-lg hover:bg-clay-600 transition-colors font-medium disabled:opacity-50"
      >
        {saving ? 'Saving…' : 'Save bank account'}
      </button>
    </form>
  );
}
