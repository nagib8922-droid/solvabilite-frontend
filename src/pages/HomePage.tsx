import { useNavigate } from 'react-router-dom';
import { Upload, FileText, CheckCircle, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';

export function HomePage() {
  const navigate = useNavigate();

  const steps = [
    {
      icon: Upload,
      title: 'Téléversez vos documents',
      description: 'Bulletin de paie, avis d\'imposition, justificatifs de charges',
    },
    {
      icon: FileText,
      title: 'Analyse automatique',
      description: 'Notre système analyse vos documents en quelques secondes',
    },
    {
      icon: CheckCircle,
      title: 'Recevez votre résultat',
      description: 'Score de solvabilité et recommandations personnalisées',
    },
  ];

  const requiredDocs = [
    { name: 'Bulletin de paie', description: 'Dernier bulletin de salaire (moins de 3 mois)', required: true },
    { name: 'Avis d\'imposition', description: 'Dernier avis d\'imposition sur le revenu', required: true },
    { name: 'Justificatifs de charges', description: 'Quittances de loyer, crédits en cours', required: false },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Évaluez votre solvabilité en{' '}
            <span className="text-primary">quelques minutes</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Analyse rapide, sécurisée et confidentielle de vos documents financiers.
            Obtenez votre score de solvabilité instantanément.
          </p>

          <div className="flex items-center justify-center gap-4 mb-12">
            <div className="flex items-center gap-2 text-gray-700">
              <Clock className="w-5 h-5 text-primary" />
              <span className="font-medium">Temps estimé : 5-10 minutes</span>
            </div>
          </div>

          <Button size="lg" onClick={() => navigate('/upload')} className="px-8">
            Commencer l'analyse
          </Button>
        </div>

        {/* Process Steps */}
        <div className="mt-20 grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <Card key={index} className="text-center">
              <CardContent>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 text-primary mb-4">
                  <step.icon className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {index + 1}. {step.title}
                </h3>
                <p className="text-gray-600">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Required Documents */}
        <div className="mt-16 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Documents nécessaires
          </h2>
          <Card>
            <CardContent>
              <div className="space-y-4">
                {requiredDocs.map((doc, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className={`mt-1 ${doc.required ? 'text-primary' : 'text-gray-400'}`}>
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{doc.name}</span>
                        {doc.required && (
                          <span className="text-xs bg-primary-100 text-primary px-2 py-0.5 rounded">
                            Requis
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{doc.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Trust Indicators */}
        <div className="mt-16 grid md:grid-cols-3 gap-6 text-center">
          <div>
            <div className="text-3xl font-bold text-primary mb-2">100%</div>
            <div className="text-gray-600">Sécurisé et confidentiel</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary mb-2">2-5 min</div>
            <div className="text-gray-600">Temps de traitement</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary mb-2">24/7</div>
            <div className="text-gray-600">Service disponible</div>
          </div>
        </div>
      </div>
    </div>
  );
}
