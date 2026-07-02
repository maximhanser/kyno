'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';
import { Card } from '@/components/ui';

interface ClientData {
  id: string;
  fieldName: string;
  fieldValue: string | null;
  isRequired: number;
  dataType: string;
}

export interface DossierFormFieldsHandle {
  save: () => Promise<boolean>;
}

interface DossierFormFieldsProps {
  dossierId: string;
  onDataUpdate?: () => void;
  isEditable: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  onSavingChange?: (saving: boolean) => void;
  focusFieldName?: string | null;
  onFieldFocused?: () => void;
}

export const DossierFormFields = forwardRef<DossierFormFieldsHandle, DossierFormFieldsProps>(function DossierFormFields({
  dossierId,
  onDataUpdate,
  isEditable,
  onDirtyChange,
  onSavingChange,
  focusFieldName,
  onFieldFocused,
}, ref) {
  const [fields, setFields] = useState<ClientData[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [initialValues, setInitialValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [cityOptions, setCityOptions] = useState<string[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);

  useEffect(() => {
    const fetchFields = async () => {
      try {
        const res = await fetch(`/api/dossiers/${dossierId}`);
        const data = await res.json();
        setFields(data.clientData);

        const initialValues: Record<string, string> = {};
        data.clientData.forEach((field: ClientData) => {
          initialValues[field.fieldName] = field.fieldValue || '';
        });
        setValues(initialValues);
        setInitialValues(initialValues);
      } catch (error) {
        console.error('Failed to fetch fields:', error);
      }
    };

    fetchFields();
  }, [dossierId]);

  const handleChange = (fieldName: string, value: string) => {
    if (!isEditable) return;

    setValues(prev => {
      if (fieldName === 'postalCode') {
        return {
          ...prev,
          postalCode: value,
          city: '',
        };
      }

      return { ...prev, [fieldName]: value };
    });
  };

  useEffect(() => {
    const postalCode = (values.postalCode || '').replace(/\D/g, '');
    if (postalCode.length !== 5) {
      setCityOptions([]);
      return;
    }

    const fallbackMap: Record<string, string[]> = {
      '75001': ['Paris'],
      '13001': ['Marseille'],
      '13002': ['Marseille'],
      '69001': ['Lyon'],
      '31000': ['Toulouse'],
      '33000': ['Bordeaux'],
      '44000': ['Nantes'],
      '59000': ['Lille'],
      '06000': ['Nice'],
      '67000': ['Strasbourg'],
    };

    const fetchCities = async () => {
      setLoadingCities(true);
      try {
        const res = await fetch(`https://geo.api.gouv.fr/communes?codePostal=${postalCode}&fields=nom&format=json`);
        if (!res.ok) {
          setCityOptions(fallbackMap[postalCode] || []);
          return;
        }

        const data = await res.json() as Array<{ nom: string }>;
        const uniqueCities = Array.from(new Set(data.map(entry => entry.nom))).sort((a, b) => a.localeCompare(b, 'fr'));
        setCityOptions(uniqueCities.length > 0 ? uniqueCities : (fallbackMap[postalCode] || []));
      } catch (error) {
        console.error('Failed to fetch cities by postal code:', error);
        setCityOptions(fallbackMap[postalCode] || []);
      } finally {
        setLoadingCities(false);
      }
    };

    fetchCities();
  }, [values.postalCode]);

  const isDirty = fields.some(field => (values[field.fieldName] || '') !== (initialValues[field.fieldName] || ''));

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    onSavingChange?.(saving);
  }, [saving, onSavingChange]);

  const handleSave = useCallback(async () => {
    if (!isDirty) return true;

    setSaving(true);
    try {
      const res = await fetch(`/api/dossiers/${dossierId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: values }),
      });

      if (!res.ok) throw new Error('Failed to save');

      setInitialValues(values);
      onDirtyChange?.(false);
      onDataUpdate?.();
      return true;
    } catch (error) {
      console.error('Error:', error);
      alert('Erreur lors de la sauvegarde');
      return false;
    } finally {
      setSaving(false);
    }
  }, [dossierId, isDirty, onDataUpdate, onDirtyChange, values]);

  useImperativeHandle(ref, () => ({
    save: handleSave,
  }), [handleSave]);

  const fieldLabels: Record<string, string> = {
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'Email',
    phone: 'Téléphone',
    dateOfBirth: 'Date de naissance',
    nationality: 'Nationalité',
    address: 'Adresse',
    postalCode: 'Code postal',
    city: 'Ville',
    idType: 'Type de pièce d\'identité',
    idNumber: 'Numéro de pièce d\'identité',
    idExpiryDate: 'Date d\'expiration',
    companyName: 'Raison sociale',
    siret: 'SIRET',
    siren: 'SIREN',
    legalForm: 'Forme juridique',
    creationDate: 'Date de création',
    representativeName: 'Nom du représentant',
    representativeEmail: 'Email du représentant',
  };

  const identityOptions = [
    'Carte nationale d\'identite (CNI)',
    'Passeport',
    'Titre de sejour',
    'Recepisse de demande de titre de sejour',
  ];

  const requiredFields = fields.filter(field => field.isRequired);
  const optionalFields = fields.filter(field => !field.isRequired);

  const renderField = (field: ClientData) => (
    <div key={field.id} className="rounded-xl border border-slate-200 bg-white p-4">
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        {fieldLabels[field.fieldName] || field.fieldName}
        {field.isRequired ? <span className="text-sky-400"> *</span> : ''}
      </label>
      {field.fieldName === 'idType' ? (
        <select
          id={`field-${field.fieldName}`}
          value={values[field.fieldName] || ''}
          onChange={(e) => handleChange(field.fieldName, e.target.value)}
          disabled={!isEditable || saving}
          className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition ${
            isEditable
              ? 'focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              : 'cursor-not-allowed bg-slate-100 text-slate-500'
          }`}
        >
          <option value="">Selectionnez une piece d&apos;identite</option>
          {identityOptions.map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : field.fieldName === 'city' ? (
        <select
          id={`field-${field.fieldName}`}
          value={values[field.fieldName] || ''}
          onChange={(e) => handleChange(field.fieldName, e.target.value)}
          disabled={!isEditable || saving || !values.postalCode || cityOptions.length === 0}
          className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition ${
            isEditable
              ? 'focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              : 'cursor-not-allowed bg-slate-100 text-slate-500'
          }`}
        >
          <option value="">
            {!values.postalCode
              ? "Renseignez d'abord le code postal"
              : loadingCities
                ? 'Chargement des villes...'
                : cityOptions.length === 0
                  ? 'Aucune ville trouvee pour ce code postal'
                  : 'Selectionnez une ville'}
          </option>
          {cityOptions.map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input
          id={`field-${field.fieldName}`}
          type={field.dataType === 'date' ? 'date' : field.dataType === 'number' ? 'number' : 'text'}
          value={values[field.fieldName] || ''}
          onChange={(e) => handleChange(field.fieldName, e.target.value)}
          disabled={!isEditable || saving}
          className={`w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition ${
            isEditable
              ? 'focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              : 'cursor-not-allowed bg-slate-100 text-slate-500'
          }`}
          placeholder={`Entrez ${fieldLabels[field.fieldName] || field.fieldName}`}
        />
      )}
    </div>
  );

  useEffect(() => {
    if (!focusFieldName) return;

    const target = document.getElementById(`field-${focusFieldName}`) as HTMLInputElement | HTMLSelectElement | null;
    if (!target) return;

    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.focus();
    onFieldFocused?.();
  }, [focusFieldName, onFieldFocused]);

  return (
    <Card className="border-slate-200 p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Informations client</h2>
          <p className="mt-1 text-sm text-slate-600">
            {isEditable
              ? 'Mode edition actif: modifiez les champs puis cliquez sur Enregistrer.'
              : 'Lecture seule: cliquez sur Editer pour modifier les informations.'}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Champs obligatoires</h3>
            <span className="text-xs text-slate-500">{requiredFields.length} champs</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {requiredFields.map(renderField)}
          </div>
        </section>

        {optionalFields.length > 0 && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Champs optionnels</h3>
              <span className="text-xs text-slate-500">{optionalFields.length} champs</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {optionalFields.map(renderField)}
            </div>
          </section>
        )}
      </div>
    </Card>
  );
});
