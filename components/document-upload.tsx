'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui';

interface Document {
  id: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  uploadedAt: string;
}

interface RequiredDocument {
  id: string;
  label: string;
  hint: string;
  keywords: string[];
}

interface DossierSummaryResponse {
  clientData: Array<{
    fieldName: string;
    fieldValue: string | null;
  }>;
}

export function DocumentUpload({ dossierId, onUploadSuccess }: { dossierId: string; onUploadSuccess?: () => void }) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [requiredDocuments, setRequiredDocuments] = useState<RequiredDocument[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOverRequirementId, setDragOverRequirementId] = useState<string | null>(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const res = await fetch(`/api/documents/${dossierId}`);
        const data = await res.json();
        setDocuments(data);
      } catch (error) {
        console.error('Failed to fetch documents:', error);
      }
    };

    fetchDocuments();
  }, [dossierId]);

  useEffect(() => {
    const fetchRequirements = async () => {
      try {
        const res = await fetch(`/api/dossiers/${dossierId}`);
        if (!res.ok) return;

        const data = (await res.json()) as DossierSummaryResponse;
        const dateOfBirth = data.clientData.find(field => field.fieldName === 'dateOfBirth')?.fieldValue;

        const required: RequiredDocument[] = [
          {
            id: 'client-id-proof',
            label: 'Piece d\'identite du client',
            hint: 'CNI ou passeport',
            keywords: ['cni', 'carte identite', 'carte nationale', 'piece identite', 'passeport', 'passport'],
          },
          {
            id: 'proof-of-address',
            label: 'Justificatif de domicile',
            hint: 'Document date de moins de 3 mois',
            keywords: ['justificatif', 'domicile', 'adresse', 'edf', 'facture'],
          },
        ];

        if (isMinor(dateOfBirth)) {
          required.push({
            id: 'hosting-certificate',
            label: 'Attestation d\'hebergement',
            hint: 'Obligatoire pour les mineurs',
            keywords: ['attestation', 'hebergement', 'hebergeant'],
          });

          required.push({
            id: 'host-id-proof',
            label: 'Piece d\'identite de l\'hebergeant',
            hint: 'CNI ou passeport de l\'hebergeant',
            keywords: [
              'hebergeant cni',
              'hebergeant passeport',
              'identite hebergeant',
              'piece identite hebergeant',
              'cni hebergeant',
              'passeport hebergeant',
            ],
          });
        }

        setRequiredDocuments(required);
      } catch (error) {
        console.error('Failed to compute document requirements:', error);
      }
    };

    fetchRequirements();
  }, [dossierId]);

  const uploadDocument = async (file: File, requirement?: RequiredDocument) => {
    setUploading(true);
    try {
      const formData = new FormData();
      const preparedFile = requirement ? tagFileForRequirement(file, requirement) : file;
      formData.append('file', preparedFile);

      const res = await fetch(`/api/documents/${dossierId}`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');

      const doc = await res.json();
      setDocuments(prev => [doc, ...prev]);
      onUploadSuccess?.();
    } catch (error) {
      console.error('Error:', error);
      alert('Erreur lors du téléversement');
    } finally {
      setUploading(false);
    }
  };

  const handleRequirementFileChange = async (e: React.ChangeEvent<HTMLInputElement>, requirement: RequiredDocument) => {
    const file = e.target.files?.[0];
    if (!file) return;

    await uploadDocument(file, requirement);
    e.target.value = '';
  };

  const handleRequirementDrop = async (e: React.DragEvent<HTMLDivElement>, requirement: RequiredDocument) => {
    e.preventDefault();
    setDragOverRequirementId(null);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    await uploadDocument(file, requirement);
  };

  const completionByRequirement = requiredDocuments.map(requirement => {
    const matchedDocument = documents.find(doc => {
      const normalizedFileName = normalizeText(doc.fileName);

      return requirement.keywords.some(keyword =>
        normalizedFileName.includes(normalizeText(keyword))
      );
    });

    const isProvided = Boolean(matchedDocument);

    return {
      ...requirement,
      isProvided,
      matchedDocumentName: matchedDocument?.fileName ?? null,
    };
  });

  const missingRequiredCount = completionByRequirement.filter(item => !item.isProvided).length;

  return (
    <Card className="border-slate-200 p-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Documents</h2>
          <p className="mt-1 text-sm text-slate-600">Centralisez les pieces justificatives et gardez un historique clair par dossier.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          {documents.length} fichier{documents.length > 1 ? 's' : ''}
        </span>
      </div>

      {requiredDocuments.length > 0 && (
        <div className="mb-6 rounded-xl border border-slate-300 bg-slate-50 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Pieces justificatives necessaires</p>
              <p className="text-xs text-slate-600">Controle automatique selon le profil du dossier</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              missingRequiredCount === 0
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}>
              {missingRequiredCount === 0 ? 'Complet' : `${missingRequiredCount} manquant${missingRequiredCount > 1 ? 's' : ''}`}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {completionByRequirement.map(requirement => (
              <div
                key={requirement.id}
                className={`rounded-xl border bg-white p-4 transition ${
                  dragOverRequirementId === requirement.id
                    ? 'border-blue-500 bg-blue-50/40'
                    : requirement.isProvided
                      ? 'border-emerald-300'
                      : 'border-slate-200'
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverRequirementId(requirement.id);
                }}
                onDragLeave={() => setDragOverRequirementId(current => (current === requirement.id ? null : current))}
                onDrop={(e) => void handleRequirementDrop(e, requirement)}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-slate-500">Deposer dans cette case</p>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => {
                      const input = document.getElementById(`requirement-upload-${requirement.id}`) as HTMLInputElement | null;
                      input?.click();
                    }}
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-full border text-sm font-bold transition ${
                      uploading
                        ? 'cursor-not-allowed border-slate-300 bg-slate-200 text-slate-400'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-700'
                    }`}
                    aria-label={`Ajouter ${requirement.label}`}
                  >
                    +
                  </button>
                  <input
                    id={`requirement-upload-${requirement.id}`}
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => void handleRequirementFileChange(e, requirement)}
                  />
                </div>

                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-sm font-bold ${
                    requirement.isProvided
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white text-transparent'
                  }`}>
                    ✓
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">{requirement.label}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{requirement.hint}</p>
                    <p className={`mt-2 text-xs font-medium ${
                      requirement.isProvided ? 'text-emerald-700' : 'text-amber-700'
                    }`}>
                      {requirement.isProvided ? 'Document depose' : 'Document a deposer'}
                    </p>
                    {requirement.matchedDocumentName && (
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {requirement.matchedDocumentName}
                      </p>
                    )}
                    {!requirement.matchedDocumentName && (
                      <p className="mt-1 text-xs text-slate-500">Cliquez sur + ou glissez un fichier ici</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function tagFileForRequirement(file: File, requirement: RequiredDocument) {
  const extensionIndex = file.name.lastIndexOf('.');
  const hasExtension = extensionIndex > 0;
  const extension = hasExtension ? file.name.slice(extensionIndex) : '';
  const baseName = hasExtension ? file.name.slice(0, extensionIndex) : file.name;
  const normalizedLabel = normalizeText(requirement.label).replace(/\s+/g, '-');
  const taggedName = `${normalizedLabel}--${baseName}${extension}`;

  return new File([file], taggedName, { type: file.type || 'application/octet-stream' });
}

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function isMinor(dateOfBirth: string | null | undefined) {
  if (!dateOfBirth) return false;

  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return false;

  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDelta = today.getMonth() - dob.getMonth();

  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }

  return age < 18;
}
