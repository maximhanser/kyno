import { v4 as uuidv4 } from 'uuid';
import db from './db';

export const FIELD_SCHEMAS = {
  individual: [
    { name: 'firstName', label: 'Prénom', type: 'text', required: true },
    { name: 'lastName', label: 'Nom', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'text', required: true },
    { name: 'phone', label: 'Téléphone', type: 'text', required: true },
    { name: 'dateOfBirth', label: 'Date de naissance', type: 'date', required: true },
    { name: 'nationality', label: 'Nationalité', type: 'text', required: true },
    { name: 'address', label: 'Adresse', type: 'text', required: true },
    { name: 'postalCode', label: 'Code postal', type: 'text', required: true },
    { name: 'city', label: 'Ville', type: 'text', required: true },
    { name: 'idType', label: 'Type de pièce d\'identité', type: 'text', required: true },
    { name: 'idNumber', label: 'Numéro de pièce d\'identité', type: 'text', required: true },
    { name: 'idExpiryDate', label: 'Date d\'expiration', type: 'date', required: true },
  ],
  company: [
    { name: 'companyName', label: 'Raison sociale', type: 'text', required: true },
    { name: 'siret', label: 'SIRET', type: 'text', required: true },
    { name: 'siren', label: 'SIREN', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'text', required: true },
    { name: 'phone', label: 'Téléphone', type: 'text', required: true },
    { name: 'legalForm', label: 'Forme juridique', type: 'text', required: true },
    { name: 'address', label: 'Adresse du siège', type: 'text', required: true },
    { name: 'postalCode', label: 'Code postal du siège', type: 'text', required: true },
    { name: 'city', label: 'Ville du siège', type: 'text', required: true },
    { name: 'creationDate', label: 'Date de création', type: 'date', required: true },
    { name: 'representativeName', label: 'Nom du représentant', type: 'text', required: true },
    { name: 'representativeEmail', label: 'Email du représentant', type: 'text', required: true },
  ],
};

export interface Dossier {
  id: string;
  clientId: string;
  name: string;
  description: string | null;
  status: 'draft' | 'incomplete' | 'to_review' | 'ready';
  clientType: 'individual' | 'company';
  completeness: number;
  createdAt: string;
  updatedAt: string;
}

export interface DossierDashboardItem extends Dossier {
  displayName: string;
  searchIndex: string;
}

export interface Client {
  id: string;
  type: 'individual' | 'company';
  firstName?: string;
  lastName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  address?: string;
  createdAt: string;
}

export interface ClientData {
  id: string;
  dossierId: string;
  fieldName: string;
  fieldValue: string | null;
  dataType: string;
  isRequired: number;
  isValid: number;
  validationError: string | null;
}

export interface Document {
  id: string;
  dossierId: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  uploadedAt: string;
}

export interface Inconsistency {
  id: string;
  dossierId: string;
  type: 'missing_field' | 'invalid_value' | 'data_conflict';
  severity: 'info' | 'warning' | 'error';
  message: string;
  fieldName: string | null;
  createdAt: string;
}

const FIELD_DISPLAY_NAMES: Record<string, string> = {
  firstName: 'le prenom',
  lastName: 'le nom',
  email: 'l\'email',
  phone: 'le telephone',
  dateOfBirth: 'la date de naissance',
  nationality: 'la nationalite',
  address: 'l\'adresse',
  postalCode: 'le code postal',
  city: 'la ville',
  idType: 'le type de piece d\'identite',
  idNumber: 'le numero de piece d\'identite',
  idExpiryDate: 'la date d\'expiration de la piece d\'identite',
  companyName: 'le nom de l\'entreprise',
  siret: 'le SIRET',
  siren: 'le SIREN',
  legalForm: 'la forme juridique',
  creationDate: 'la date de creation',
  representativeName: 'le nom du representant',
  representativeEmail: 'l\'email du representant',
  tin: 'le NIF',
  TIN: 'le NIF',
};

// Dossier operations
export function createDossier(clientType: 'individual' | 'company'): Dossier {
  const id = uuidv4();
  const clientId = uuidv4();
  const now = new Date().toISOString();

  const insertClient = db.prepare(`
    INSERT INTO clients (id, type) VALUES (?, ?)
  `);
  insertClient.run(clientId, clientType);

  const insertDossier = db.prepare(`
    INSERT INTO dossiers (id, clientId, name, clientType, status, updatedAt)
    VALUES (?, ?, ?, ?, 'draft', ?)
  `);
  insertDossier.run(id, clientId, `Dossier ${clientType === 'individual' ? 'particulier' : 'entreprise'}`, clientType, now);

  // Initialize field data
  const fields = FIELD_SCHEMAS[clientType];
  const insertField = db.prepare(`
    INSERT INTO client_data (id, dossierId, fieldName, dataType, isRequired)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const field of fields) {
    insertField.run(uuidv4(), id, field.name, field.type, field.required ? 1 : 0);
  }

  return getDossier(id)!;
}

export function getDossier(id: string): Dossier | null {
  const query = db.prepare('SELECT * FROM dossiers WHERE id = ?');
  return query.get(id) as Dossier | null;
}

export function getDossiers(): Dossier[] {
  const query = db.prepare('SELECT * FROM dossiers ORDER BY updatedAt DESC');
  return query.all() as Dossier[];
}

export function getDossiersForDashboard(): DossierDashboardItem[] {
  const dossiers = getDossiers();

  return dossiers.map((dossier) => {
    const clientData = getClientData(dossier.id);
    const displayName = buildDashboardDisplayName(dossier, clientData);
    const searchIndex = buildDashboardSearchIndex(dossier, clientData, displayName);

    return {
      ...dossier,
      displayName,
      searchIndex,
    };
  });
}

export function deleteDossier(id: string) {
  const dossier = getDossier(id);
  if (!dossier) return;

  const deleteDossierQuery = db.prepare('DELETE FROM dossiers WHERE id = ?');
  deleteDossierQuery.run(id);

  // Clean up orphan client rows when they are no longer linked to any dossier.
  const countQuery = db.prepare('SELECT COUNT(*) as count FROM dossiers WHERE clientId = ?');
  const result = countQuery.get(dossier.clientId) as { count: number };

  if (result.count === 0) {
    const deleteClientQuery = db.prepare('DELETE FROM clients WHERE id = ?');
    deleteClientQuery.run(dossier.clientId);
  }
}

export function updateDossier(id: string, updates: Partial<Dossier>) {
  const now = new Date().toISOString();
  const fields = Object.keys(updates)
    .filter(k => k !== 'id')
    .map(k => `${k} = ?`);
  
  if (fields.length === 0) return;

  const query = db.prepare(`
    UPDATE dossiers SET ${fields.join(', ')}, updatedAt = ? WHERE id = ?
  `);
  query.run(...Object.values(updates).filter((_, i) => i < fields.length), now, id);
}

// Client data operations
export function updateClientData(dossierId: string, fieldName: string, fieldValue: string) {
  const query = db.prepare(`
    UPDATE client_data SET fieldValue = ?, updatedAt = ? WHERE dossierId = ? AND fieldName = ?
  `);
  query.run(fieldValue, new Date().toISOString(), dossierId, fieldName);
}

function ensureClientDataFields(dossierId: string, clientType: 'individual' | 'company') {
  const existing = db.prepare('SELECT fieldName FROM client_data WHERE dossierId = ?').all(dossierId) as Array<{ fieldName: string }>;
  const existingFieldNames = new Set(existing.map(entry => entry.fieldName));
  const insertField = db.prepare(`
    INSERT INTO client_data (id, dossierId, fieldName, dataType, isRequired)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const field of FIELD_SCHEMAS[clientType]) {
    if (existingFieldNames.has(field.name)) continue;
    insertField.run(uuidv4(), dossierId, field.name, field.type, field.required ? 1 : 0);
  }
}

export function getClientData(dossierId: string): ClientData[] {
  const dossier = getDossier(dossierId);
  if (dossier) {
    ensureClientDataFields(dossierId, dossier.clientType);
  }

  const query = db.prepare('SELECT * FROM client_data WHERE dossierId = ?');
  return query.all(dossierId) as ClientData[];
}

// Document operations
export function addDocument(dossierId: string, fileName: string, filePath: string, fileSize: number, fileType: string): Document {
  const id = uuidv4();
  const query = db.prepare(`
    INSERT INTO documents (id, dossierId, fileName, filePath, fileSize, fileType)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  query.run(id, dossierId, fileName, filePath, fileSize, fileType);
  
  return getDocument(id)!;
}

export function getDocument(id: string): Document | null {
  const query = db.prepare('SELECT * FROM documents WHERE id = ?');
  return query.get(id) as Document | null;
}

export function getDocuments(dossierId: string): Document[] {
  const query = db.prepare('SELECT * FROM documents WHERE dossierId = ? ORDER BY uploadedAt DESC');
  return query.all(dossierId) as Document[];
}

export function deleteDocument(id: string) {
  const query = db.prepare('DELETE FROM documents WHERE id = ?');
  query.run(id);
}

// Validation and inconsistencies
export function validateDossier(dossierId: string) {
  const dossier = getDossier(dossierId);
  if (!dossier) return;

  const clientData = getClientData(dossierId);
  
  // Clear existing inconsistencies
  const deleteQuery = db.prepare('DELETE FROM inconsistencies WHERE dossierId = ?');
  deleteQuery.run(dossierId);

  let missingFields = 0;
  let invalidFields = 0;
  const totalRequired = clientData.filter(d => d.isRequired).length;

  // Check for missing required fields
  for (const data of clientData) {
    const fieldLabel = getFieldDisplayName(data.fieldName);

    if (data.isRequired && !data.fieldValue) {
      addInconsistency(dossierId, 'missing_field', 'error', `Veuillez renseigner ${fieldLabel}`, data.fieldName);
      missingFields++;
    } else if (data.fieldValue && !validateField(data.fieldName, data.fieldValue, data.dataType)) {
      addInconsistency(dossierId, 'invalid_value', 'warning', `Veuillez verifier ${fieldLabel}`, data.fieldName);
      invalidFields++;
    }
  }

  // Check for data conflicts (simple validation)
  checkDataConflicts(dossierId, dossier.clientType, clientData);

  // Update dossier completeness and status
  const completedFields = clientData.filter(d => d.fieldValue).length;
  const completeness = Math.round((completedFields / totalRequired) * 100);
  
  let newStatus: 'draft' | 'incomplete' | 'to_review' | 'ready' = 'draft';
  if (completeness === 0) {
    newStatus = 'draft';
  } else if (completeness < 100 || missingFields > 0) {
    newStatus = 'incomplete';
  } else if (invalidFields > 0) {
    newStatus = 'to_review';
  } else {
    newStatus = 'ready';
  }

  updateDossier(dossierId, { completeness, status: newStatus });
}

export function addInconsistency(dossierId: string, type: 'missing_field' | 'invalid_value' | 'data_conflict', severity: 'info' | 'warning' | 'error', message: string, fieldName?: string) {
  const id = uuidv4();
  const query = db.prepare(`
    INSERT INTO inconsistencies (id, dossierId, type, severity, message, fieldName)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  query.run(id, dossierId, type, severity, message, fieldName || null);
}

export function getInconsistencies(dossierId: string): Inconsistency[] {
  const query = db.prepare('SELECT * FROM inconsistencies WHERE dossierId = ? ORDER BY severity DESC');
  const inconsistencies = query.all(dossierId) as Inconsistency[];

  return inconsistencies.map((item) => {
    if (!item.fieldName) return item;

    const fieldLabel = getFieldDisplayName(item.fieldName);

    if (item.type === 'missing_field') {
      return {
        ...item,
        message: `Veuillez renseigner ${fieldLabel}`,
      };
    }

    if (item.type === 'invalid_value') {
      return {
        ...item,
        message: `Veuillez verifier ${fieldLabel}`,
      };
    }

    return item;
  });
}

// Helper functions
function validateField(fieldName: string, value: string, dataType: string): boolean {
  if (!value) return false;

  switch (dataType) {
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    case 'phone':
      return /^[\d\s\-\+\(\)]{6,}$/.test(value);
    case 'date':
      return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value).getTime());
    case 'number':
      return !isNaN(Number(value));
    case 'text':
      return value.length > 0;
    default:
      return true;
  }
}

function checkDataConflicts(dossierId: string, clientType: 'individual' | 'company', clientData: ClientData[]) {
  if (clientType === 'individual') {
    const email = clientData.find(d => d.fieldName === 'email')?.fieldValue;
    const phone = clientData.find(d => d.fieldName === 'phone')?.fieldValue;

    if (email && !validateField('email', email, 'email')) {
      addInconsistency(dossierId, 'data_conflict', 'warning', 'Le format de l\'email semble incorrect');
    }
    if (phone && !validateField('phone', phone, 'phone')) {
      addInconsistency(dossierId, 'data_conflict', 'warning', 'Le format du téléphone semble incorrect');
    }
  } else {
    const siret = clientData.find(d => d.fieldName === 'siret')?.fieldValue;
    const siren = clientData.find(d => d.fieldName === 'siren')?.fieldValue;

    // Simple SIRET/SIREN validation (must be digits)
    if (siret && !/^\d{14}$/.test(siret.replace(/\s/g, ''))) {
      addInconsistency(dossierId, 'data_conflict', 'warning', 'Le SIRET doit contenir 14 chiffres');
    }
    if (siren && !/^\d{9}$/.test(siren.replace(/\s/g, ''))) {
      addInconsistency(dossierId, 'data_conflict', 'warning', 'Le SIREN doit contenir 9 chiffres');
    }
  }
}

function getFieldDisplayName(fieldName: string) {
  return FIELD_DISPLAY_NAMES[fieldName] || `le champ ${fieldName}`;
}

export function getDossierSummary(dossierId: string) {
  const dossier = getDossier(dossierId);
  if (!dossier) return null;

  const clientData = getClientData(dossierId);
  const documents = getDocuments(dossierId);
  const inconsistencies = getInconsistencies(dossierId);

  const totalFields = clientData.length;
  const completedFields = clientData.filter(d => d.fieldValue).length;
  const requiredFields = clientData.filter(d => d.isRequired).length;
  const completedRequired = clientData.filter(d => d.isRequired && d.fieldValue).length;

  return {
    dossier,
    clientData,
    documents,
    inconsistencies,
    stats: {
      totalFields,
      completedFields,
      requiredFields,
      completedRequired,
      documentCount: documents.length,
      issueCount: inconsistencies.length,
      errorCount: inconsistencies.filter(i => i.severity === 'error').length,
      warningCount: inconsistencies.filter(i => i.severity === 'warning').length,
    }
  };
}

function buildDashboardDisplayName(dossier: Dossier, clientData: ClientData[]) {
  const byField = new Map(clientData.map(entry => [entry.fieldName, entry.fieldValue || '']));

  const rawBaseName = dossier.clientType === 'company'
    ? (byField.get('companyName') || dossier.name)
    : `${byField.get('firstName') || ''} ${byField.get('lastName') || ''}`.trim() || dossier.name;

  const normalizedBaseName = rawBaseName
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleUpperCase('fr-FR');

  const suffix = dossier.clientType === 'company' ? 'PM' : 'PP';

  return `${normalizedBaseName} - ${suffix}`;
}

function buildDashboardSearchIndex(dossier: Dossier, clientData: ClientData[], displayName: string) {
  const byField = new Map(clientData.map(entry => [entry.fieldName, entry.fieldValue || '']));
  const chunks = [
    displayName,
    dossier.name,
    byField.get('firstName') || '',
    byField.get('lastName') || '',
    byField.get('companyName') || '',
    byField.get('phone') || '',
    byField.get('address') || '',
    byField.get('postalCode') || '',
    byField.get('city') || '',
  ];

  return normalizeSearchText(chunks.join(' '));
}

function normalizeSearchText(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
