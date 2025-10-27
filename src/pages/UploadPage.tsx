import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { apiService } from '../services/api';
import type { UploadedFile, DocumentTypeHint } from '../types';

export function UploadPage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [caseId, setCaseId] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: UploadedFile[] = acceptedFiles.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      status: 'pending' as const,
      progress: 0,
      typeHint: inferDocumentType(file.name),
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    maxFiles: 10,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const inferDocumentType = (filename: string): DocumentTypeHint => {
    const lower = filename.toLowerCase();
    if (lower.includes('paie') || lower.includes('salaire') || lower.includes('bulletin')) {
      return 'PAYSLIP';
    }
    if (lower.includes('impot') || lower.includes('fiscal') || lower.includes('tax')) {
      return 'TAX_NOTICE';
    }
    if (lower.includes('loyer') || lower.includes('charge') || lower.includes('facture')) {
      return 'EXPENSE';
    }
    return 'UNKNOWN';
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const updateFileTypeHint = (id: string, typeHint: DocumentTypeHint) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, typeHint } : f))
    );
  };

  const handleSubmit = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);

    try {
      // 1. Create case
      const caseResponse = await apiService.createCase({
        customer_ref: 'web-user-' + Date.now(),
        sla_mode: 'AUTO',
      });
      setCaseId(caseResponse.case_id);

      // 2. Upload each file
      for (const fileItem of files) {
        try {
          // Update status
          setFiles((prev) =>
            prev.map((f) => (f.id === fileItem.id ? { ...f, status: 'uploading' } : f))
          );

          // Get presigned URL
          const presignResponse = await apiService.getPresignedUrl(caseResponse.case_id, {
            filename: fileItem.file.name,
            content_type: fileItem.file.type || 'application/pdf',
            type_hint: fileItem.typeHint,
          });

          // Upload to S3
          await apiService.uploadToS3(
            presignResponse.url,
            fileItem.file,
            fileItem.file.type || 'application/pdf',
            (progress) => {
              setFiles((prev) =>
                prev.map((f) => (f.id === fileItem.id ? { ...f, progress } : f))
              );
            }
          );

          // Notify backend
          await apiService.notifyUpload(caseResponse.case_id, {
            storage_key: presignResponse.storage_key,
          });

          // Mark as success
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileItem.id ? { ...f, status: 'success', progress: 100 } : f
            )
          );
        } catch (error) {
          console.error('Upload error:', error);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileItem.id
                ? { ...f, status: 'error', error: 'Échec du téléversement' }
                : f
            )
          );
        }
      }

      // 3. Navigate to progress page
      navigate(`/progress/${caseResponse.case_id}`);
    } catch (error) {
      console.error('Case creation error:', error);
      alert('Erreur lors de la création du dossier');
    } finally {
      setIsProcessing(false);
    }
  };

  const allFilesUploaded = files.length > 0 && files.every((f) => f.status === 'success');
  const hasErrors = files.some((f) => f.status === 'error');

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Téléverser vos documents</h1>
          <p className="text-gray-600">
            Ajoutez vos bulletins de paie, avis d'imposition et justificatifs de charges
          </p>
        </div>

        {/* Dropzone */}
        <Card className="mb-6">
          <CardContent>
            <div
              {...getRootProps()}
              className={`
                border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors
                ${isDragActive ? 'border-primary bg-primary-50' : 'border-gray-300 hover:border-primary'}
              `}
            >
              <input {...getInputProps()} />
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              {isDragActive ? (
                <p className="text-lg text-primary font-medium">Déposez vos fichiers ici...</p>
              ) : (
                <>
                  <p className="text-lg text-gray-700 font-medium mb-2">
                    Glissez-déposez vos fichiers ici
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    ou cliquez pour parcourir vos fichiers
                  </p>
                  <p className="text-xs text-gray-400">
                    PDF ou images • Max 10MB par fichier • Max 10 fichiers
                  </p>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Files List */}
        {files.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Fichiers sélectionnés ({files.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {files.map((fileItem) => (
                  <div
                    key={fileItem.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    {fileItem.preview ? (
                      <img
                        src={fileItem.preview}
                        alt={fileItem.file.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                        <FileText className="w-6 h-6 text-gray-500" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {fileItem.file.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {(fileItem.file.size / 1024).toFixed(1)} KB
                      </div>

                      {/* Type selector */}
                      <select
                        value={fileItem.typeHint}
                        onChange={(e) =>
                          updateFileTypeHint(fileItem.id, e.target.value as DocumentTypeHint)
                        }
                        className="mt-1 text-xs border border-gray-300 rounded px-2 py-1"
                        disabled={fileItem.status !== 'pending'}
                      >
                        <option value="PAYSLIP">Bulletin de paie</option>
                        <option value="TAX_NOTICE">Avis d'imposition</option>
                        <option value="EXPENSE">Justificatif de charges</option>
                        <option value="UNKNOWN">Autre</option>
                      </select>

                      {/* Progress bar */}
                      {fileItem.status === 'uploading' && (
                        <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-primary h-1.5 rounded-full transition-all"
                            style={{ width: `${fileItem.progress}%` }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Status icon */}
                    {fileItem.status === 'success' && (
                      <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                    )}
                    {fileItem.status === 'error' && (
                      <AlertCircle className="w-5 h-5 text-error flex-shrink-0" />
                    )}
                    {fileItem.status === 'pending' && (
                      <button
                        onClick={() => removeFile(fileItem.id)}
                        className="p-1 hover:bg-gray-200 rounded transition-colors flex-shrink-0"
                      >
                        <X className="w-5 h-5 text-gray-500" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex justify-between items-center">
          <Button variant="secondary" onClick={() => navigate('/')}>
            Retour
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={files.length === 0 || isProcessing || allFilesUploaded}
            isLoading={isProcessing}
          >
            {allFilesUploaded ? 'Documents téléversés' : 'Analyser mes documents'}
          </Button>
        </div>

        {hasErrors && (
          <div className="mt-4 p-4 bg-error-50 border border-error-200 rounded-lg">
            <p className="text-error-600 text-sm">
              Certains fichiers n'ont pas pu être téléversés. Veuillez réessayer.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
