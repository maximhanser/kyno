import { addDocument, getDocuments, deleteDocument } from '@/lib/dossier-service';
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: dossierId } = await params;
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', dossierId);
    const fileName = `${uuidv4()}_${file.name}`;
    const filePath = path.join(uploadDir, fileName);

    // Create upload directory if it doesn't exist
    await mkdir(uploadDir, { recursive: true });
    await writeFile(filePath, buffer);

    const doc = addDocument(
      dossierId,
      file.name,
      `/uploads/${dossierId}/${fileName}`,
      buffer.length,
      file.type
    );

    return NextResponse.json(doc, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to upload document' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: dossierId } = await params;
    const documents = getDocuments(dossierId);
    return NextResponse.json(documents);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 });
  }
}
