'use client';

import { useState } from 'react';
import { bankAccountApi, SitterBankAccount } from '@/lib/api';
import { Notyf } from 'notyf';
import Spinner from '@/components/Spinner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// Bank codes for Chile's main banks (Fintoc's institution_id vocabulary, kept in case Fintoc
// payouts are switched back on). The admin pays by hand from the bank name shown.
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
      notyf.success('Cuenta bancaria guardada. Te pagaremos aquí cuando termine cada cuidado.');
      onSaved();
    } catch (err) {
      notyf.error(err instanceof Error ? err.message : 'No se pudo guardar la cuenta bancaria');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="px-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-ink">
            {existing ? 'Actualiza tu cuenta bancaria para pagos' : 'Agrega una cuenta bancaria para pagos'}
          </h3>
          <p className="text-sm text-muted-foreground">
            Si eliges transferencia bancaria, te enviamos aquí tu parte de cada cuidado terminado.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bank-code">Banco</Label>
            <select
              id="bank-code"
              value={bankCode}
              onChange={(e) => setBankCode(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-input bg-card px-3.5 py-2 text-base text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40 md:text-sm"
            >
              {CHILEAN_BANKS.map((b) => (
                <option key={b.code} value={b.code}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="account-type">Tipo de cuenta</Label>
            <select
              id="account-type"
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-input bg-card px-3.5 py-2 text-base text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40 md:text-sm"
            >
              <option value="checking_account">Cuenta corriente</option>
              <option value="sight_account">Cuenta vista</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="account-number">Número de cuenta</Label>
            <Input
              id="account-number"
              type="text"
              required
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder={existing ? existing.accountNumberMasked : ''}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="account-rut">RUT</Label>
            <Input
              id="account-rut"
              type="text"
              required
              value={rut}
              onChange={(e) => setRut(e.target.value)}
              placeholder="11.111.111-1"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="account-holder">Nombre del titular</Label>
            <Input
              id="account-holder"
              type="text"
              required
              value={holderName}
              onChange={(e) => setHolderName(e.target.value)}
            />
          </div>
        </div>

        <Button type="submit" disabled={saving} className="w-full">
          {saving && <Spinner />}
          {saving ? 'Guardando…' : 'Guardar cuenta bancaria'}
        </Button>
      </form>
    </Card>
  );
}
