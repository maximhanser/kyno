'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Card, Button } from '@/components/ui';

export function CreateDossierForm() {
  const router = useRouter();
  const [clientType, setClientType] = useState<'individual' | 'company' | ''>('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!clientType) return;

    setLoading(true);
    try {
      const res = await fetch('/api/dossiers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientType }),
      });

      if (!res.ok) throw new Error('Failed to create dossier');

      const dossier = await res.json();
      router.push(`/dossier/${dossier.id}`);
    } catch (error) {
      console.error('Error:', error);
      alert('Erreur lors de la création du dossier');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold mb-4">Type de client</h2>
      <p className="text-gray-600 mb-6">Sélectionnez le type de client pour ce dossier</p>

      <div className="space-y-3 mb-6">
        <label className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
          <input
            type="radio"
            name="clientType"
            value="individual"
            checked={clientType === 'individual'}
            onChange={(e) => setClientType(e.target.value as 'individual')}
            className="mr-3"
          />
          <div>
            <p className="font-medium">Particulier</p>
            <p className="text-sm text-gray-500">Client personne physique</p>
          </div>
        </label>

        <label className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
          <input
            type="radio"
            name="clientType"
            value="company"
            checked={clientType === 'company'}
            onChange={(e) => setClientType(e.target.value as 'company')}
            className="mr-3"
          />
          <div>
            <p className="font-medium">Entreprise</p>
            <p className="text-sm text-gray-500">Client personne morale</p>
          </div>
        </label>
      </div>

      <Button onClick={handleCreate} disabled={!clientType || loading}>
        {loading ? 'Création...' : 'Créer le dossier'}
      </Button>
    </Card>
  );
}
