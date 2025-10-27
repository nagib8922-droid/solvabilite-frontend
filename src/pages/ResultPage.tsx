import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, AlertTriangle, Download, Share2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { apiService } from '../services/api';
import type { ResultResponse } from '../types';

export function ResultPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const [result, setResult] = useState<ResultResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!caseId) {
      navigate('/');
      return;
    }

    const fetchResult = async () => {
      try {
        const data = await apiService.getCaseResult(caseId);
        setResult(data);
      } catch (err: any) {
        console.error('Error fetching result:', err);
        if (err.response?.status === 409) {
          setError('Votre analyse n\'est pas encore prête. Veuillez patienter.');
          setTimeout(() => navigate(`/progress/${caseId}`), 2000);
        } else {
          setError('Impossible de récupérer les résultats de votre analyse.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [caseId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des résultats...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="text-center py-8">
            <AlertTriangle className="w-12 h-12 text-warning mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Erreur</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => navigate('/')}>Retour à l'accueil</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const debtRatioPercentage = Math.round(result.debtRatio * 100);
  const getResultColor = () => {
    if (result.solvable) return 'success';
    return 'error';
  };

  const getGaugeColor = () => {
    if (debtRatioPercentage <= 33) return 'bg-success';
    if (debtRatioPercentage <= 50) return 'bg-warning';
    return 'bg-error';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Main Result */}
        <Card className={`mb-6 border-2 ${result.solvable ? 'border-success' : 'border-error'}`}>
          <CardContent className="text-center py-12">
            {result.solvable ? (
              <CheckCircle className="w-20 h-20 text-success mx-auto mb-4" />
            ) : (
              <XCircle className="w-20 h-20 text-error mx-auto mb-4" />
            )}
            <h1 className={`text-4xl font-bold mb-2 text-${getResultColor()}`}>
              {result.solvable ? 'Dossier Approuvé' : 'Dossier Non Approuvé'}
            </h1>
            <p className="text-xl text-gray-600">
              {result.solvable
                ? 'Votre situation financière est favorable'
                : 'Votre taux d\'endettement est trop élevé'}
            </p>
          </CardContent>
        </Card>

        {/* Debt Ratio Gauge */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Taux d'endettement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-4">
              <div className="text-5xl font-bold text-gray-900 mb-2">
                {debtRatioPercentage}%
              </div>
              <p className="text-gray-600">Charges / Revenus</p>
            </div>

            {/* Visual Gauge */}
            <div className="relative h-8 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`absolute left-0 top-0 h-full ${getGaugeColor()} transition-all duration-1000`}
                style={{ width: `${Math.min(debtRatioPercentage, 100)}%` }}
              />
            </div>

            {/* Threshold indicators */}
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>0%</span>
              <span className="font-medium">33% (seuil recommandé)</span>
              <span>50%</span>
              <span>100%</span>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                {result.solvable
                  ? '✓ Votre taux d\'endettement est inférieur au seuil recommandé de 35%.'
                  : '⚠️ Votre taux d\'endettement dépasse le seuil recommandé de 35%.'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Financial Details */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenus mensuels</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success mb-2">
                {result.incomeMonthly.toLocaleString('fr-FR', {
                  style: 'currency',
                  currency: 'EUR',
                })}
              </div>
              <p className="text-sm text-gray-600">Net mensuel identifié</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Charges mensuelles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-error mb-2">
                {result.chargesMonthly.toLocaleString('fr-FR', {
                  style: 'currency',
                  currency: 'EUR',
                })}
              </div>
              <p className="text-sm text-gray-600">Charges identifiées</p>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        {!result.solvable && (
          <Card className="mb-6 border-warning">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                Recommandations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-warning mt-0.5">•</span>
                  <span>
                    Réduire vos charges mensuelles (loyer, crédits) pour passer sous le seuil de
                    35%
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-warning mt-0.5">•</span>
                  <span>Consolider vos crédits existants pour réduire les mensualités</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-warning mt-0.5">•</span>
                  <span>Augmenter vos revenus (primes, heures supplémentaires)</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-4">
          <Button onClick={() => navigate('/')} variant="secondary">
            Nouvelle analyse
          </Button>
          <Button variant="secondary" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Télécharger le rapport PDF
          </Button>
          <Button variant="secondary" className="flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            Partager
          </Button>
        </div>

        {/* Case ID */}
        <div className="mt-6 text-center text-xs text-gray-500">
          Référence du dossier : {caseId}
        </div>
      </div>
    </div>
  );
}
