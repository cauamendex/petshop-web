import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Inbox, MessageSquare, AlertCircle, Lightbulb, CircleCheck } from 'lucide-react';
import { showSuccessToast } from '@/utils/toast';

interface Feedback {
  id: string;
  user: string;
  content: string;
  type: 'Requisição' | 'Reclamação' | 'Sugestão' | 'Avaliação';
  answered: boolean;
  response?: string;
}

const mockFeedbacks: Feedback[] = [
  { id: '1', user: 'Fernanda', content: 'O app está travando muito.', type: 'Reclamação', answered: false, response: undefined },
  { id: '2', user: 'Pedro', content: 'Poderia ter mais opções de pagamento.', type: 'Sugestão', answered: false, response: undefined },
  { id: '3', user: 'Joana', content: 'Seria ótimo ter uma aba de favoritos.', type: 'Sugestão', answered: false, response: undefined },
  { id: '4', user: 'Lucas', content: 'O suporte me atendeu muito bem.', type: 'Avaliação', answered: false, response: undefined },
  { id: '5', user: 'Carlos', content: 'O botão de salvar não funciona.', type: 'Reclamação', answered: false, response: undefined },
  { id: '6', user: 'Aline', content: 'Gostaria de solicitar integração com outro sistema.', type: 'Requisição', answered: false, response: undefined },
  { id: '7', user: 'Renata', content: 'Adorei a nova interface!', type: 'Avaliação', answered: false, response: undefined },
  { id: '8', user: 'Renata', content: 'Adorei a nova interface!', type: 'Avaliação', answered: false, response: undefined },
];

const iconMap: Record<Feedback['type'], JSX.Element> = {
  Requisição: <MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
  Reclamação: <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />,
  Sugestão: <Lightbulb className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />,
  Avaliação: <CircleCheck className="w-5 h-5 text-green-600 dark:text-green-400" />,
};

export default function AnswerFeedbacksPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(mockFeedbacks);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [feedbackToAnswer, setFeedbackToAnswer] = useState<Feedback | null>(null);

  const handleConfirmAnswer = () => {
    if (!feedbackToAnswer) return;

    const updated = feedbacks.map((fb) =>
      fb.id === feedbackToAnswer.id
        ? { ...fb, answered: true, response: responses[fb.id] }
        : fb
    );

    setFeedbacks(updated);
    showSuccessToast('Resposta enviada com sucesso!');
    setFeedbackToAnswer(null);
  };

  const renderFeedbackSection = (title: string, type: Feedback['type']) => {
    const filtered = feedbacks.filter((fb) => fb.type === type && !fb.answered);
    if (filtered.length === 0) return null;

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          {iconMap[type]} {title}
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((fb) => (
            <div
              key={fb.id}
              className="p-4 border border-border rounded-xl bg-muted/30 dark:bg-muted/20 space-y-2 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-foreground">{fb.user}</p>
                  <p className="text-sm text-muted-foreground">{fb.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">Tipo: <span className="font-medium">{fb.type}</span></p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-yellow-100 text-yellow-800 dark:bg-yellow-300 dark:text-yellow-900">
                  Pendente
                </span>
              </div>

              <Textarea
                className="bg-background mt-2 rounded-md text-sm"
                rows={4}
                placeholder="Escreva uma resposta..."
                value={responses[fb.id] || ''}
                onChange={(e) => setResponses({ ...responses, [fb.id]: e.target.value })}
              />

              <Button
                onClick={() => setFeedbackToAnswer(fb)}
                disabled={!responses[fb.id]}
                className="mt-3 bg-blue-600 hover:bg-blue-700 text-white flex justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" /> Enviar Resposta
              </Button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-background p-6 rounded-xl border border-border shadow">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Responder Feedbacks</h1>
        <p className="text-muted-foreground">Gerencie e responda aos feedbacks recebidos</p>
      </div>

      {feedbackToAnswer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Confirmar Resposta
            </h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
              Tem certeza que deseja responder o feedback de <strong>{feedbackToAnswer.user}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setFeedbackToAnswer(null)}>
                Cancelar
              </Button>
              <Button
                className="bg-blue-600 text-white hover:bg-blue-700"
                onClick={handleConfirmAnswer}
              >
                Enviar Resposta
              </Button>
            </div>
          </div>
        </div>
      )}

      {feedbacks.filter((fb) => !fb.answered).length > 0 ? (
        <div className="bg-background py-6 rounded-xl shadow space-y-8">
          {renderFeedbackSection('Requisições', 'Requisição')}
          {renderFeedbackSection('Reclamações', 'Reclamação')}
          {renderFeedbackSection('Sugestões', 'Sugestão')}
          {renderFeedbackSection('Avaliações', 'Avaliação')}
        </div>
      ) : (
        <div className="bg-background p-20 rounded-xl border border-dashed border-border text-center">
          <Inbox className="mx-auto mb-4 h-8 w-8 text-muted-foreground" />
          <p className="text-muted-foreground">Nenhum feedback pendente.</p>
        </div>
      )}
    </div>
  );
}
