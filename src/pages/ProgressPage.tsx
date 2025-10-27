import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Stepper, type Step } from '../components/ui/Stepper';
import { Card, CardContent } from '../components/ui/Card';
import { apiService } from '../services/api';
import { CaseStatus } from '../types';

const steps: Step[] = [
  { id: 'upload', label: 'Upload', description: 'Documents téléversés' },
  { id: 'analysis', label: 'Analyse', description: 'Traitement en cours' },
  { id: 'result', label: 'Résultat', description: 'Prêt à consulter' },
];

export function ProgressPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<CaseStatus>(CaseStatus.PROCESSING);
  const [currentStep, setCurrentStep] = useState(2);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!caseId) {
      navigate('/');
      return;
    }

    const pollStatus = async () => {
      try {
        const response = await apiService.getCaseStatus(caseId);
        setStatus(response.status);

        // Update step based on status
        if (response.status === CaseStatus.DONE) {
          setCurrentStep(3);
          // Wait a bit before redirecting to show completion
          setTimeout(() => {
            navigate(`/result/${caseId}`);
          }, 2000);
        } else if (response.status === CaseStatus.FAILED) {
          setError('Une erreur est survenue lors de l\'analyse de vos documents.');
        } else if (response.status === CaseStatus.NEEDS_MORE_DOCS) {
          setError('Documents supplémentaires requis.');
        }
      } catch (err) {
        console.error('Error polling status:', err);
        setError('Impossible de récupérer le statut de votre dossier.');
      }
    };

    // Poll every 2 seconds
    const interval = setInterval(pollStatus, 2000);
    pollStatus(); // Initial call

    return () => clearInterval(interval);
  }, [caseId, navigate]);

  const getStatusMessage = () => {
    switch (status) {
      case CaseStatus.PROCESSING:
        return 'Analyse de vos documents en cours...';
      case CaseStatus.DONE:
        return 'Analyse terminée ! Redirection vers les résultats...';
      case CaseStatus.FAILED:
        return 'Échec de l\'analyse';
      case CaseStatus.NEEDS_MORE_DOCS:
        return 'Documents supplémentaires requis';
      default:
        return 'Traitement en cours...';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Stepper */}
        <Stepper steps={steps} currentStep={currentStep} />

        {/* Status Card */}
        <Card className="mt-8">
          <CardContent className="text-center py-12">
            {error ? (
              <div className="text-error-600">
                <div className="text-xl font-semibold mb-4">{error}</div>
                <button
                  onClick={() => navigate('/')}
                  className="text-primary hover:underline"
                >
                  Retour à l'accueil
                </button>
              </div>
            ) : (
              <>
                <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-6" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {getStatusMessage()}
                </h2>
                <p className="text-gray-600 mb-6">
                  Notre système analyse vos documents. Cela ne devrait prendre que quelques
                  instants.
                </p>

                {/* Info Cards */}
                <div className="grid md:grid-cols-3 gap-4 mt-8 text-left">
                  <div className="p-4 bg-primary-50 rounded-lg">
                    <div className="font-semibold text-primary mb-1">OCR</div>
                    <div className="text-sm text-gray-600">
                      Extraction du texte de vos documents
                    </div>
                  </div>
                  <div className="p-4 bg-primary-50 rounded-lg">
                    <div className="font-semibold text-primary mb-1">Validation</div>
                    <div className="text-sm text-gray-600">
                      Vérification des données extraites
                    </div>
                  </div>
                  <div className="p-4 bg-primary-50 rounded-lg">
                    <div className="font-semibold text-primary mb-1">Scoring</div>
                    <div className="text-sm text-gray-600">
                      Calcul de votre score de solvabilité
                    </div>
                  </div>
                </div>

                <div className="mt-8 text-xs text-gray-500">
                  ID du dossier : {caseId}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Tips */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            💡 <strong>Astuce :</strong> Vous pouvez fermer cette page. Nous vous enverrons une
            notification dès que votre analyse sera prête.
          </p>
        </div>
      </div>
    </div>
  );
}
