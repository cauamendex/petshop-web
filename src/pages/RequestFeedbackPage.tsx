import { useState, useEffect } from 'react';
import { showSuccessToast, showErrorToast } from '@/utils/toast';
import type { LucideIcon } from 'lucide-react';
import {
  Send,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Lightbulb,
  Inbox,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

type Feedback = {
  id: string;
  type: string;
  title: string;
  description: string;
  status: 'Pendente' | 'Em progresso' | 'Resolvido' | 'Negado';
  date: string;
};

type Service = {
  id: string;
  name: string;
};

const typeOptions = [
  { label: 'Requisição', icon: MessageSquare, color: 'bg-purple-100 text-purple-700 dark:bg-purple-300 dark:text-purple-900 hover:bg-purple-200 dark:hover:bg-purple-400' },
  { label: 'Reclamação', icon: AlertCircle, color: 'bg-red-100 text-red-700 dark:bg-red-300 dark:text-red-900 hover:bg-red-200 dark:hover:bg-red-400' },
  { label: 'Avaliação', icon: CheckCircle, color: 'bg-green-100 text-green-700 dark:bg-green-300 dark:text-green-900 hover:bg-green-200 dark:hover:bg-green-400' },
  { label: 'Sugestão', icon: Lightbulb, color: 'bg-yellow-400 text-yellow-800 dark:bg-yellow-300 dark:text-yellow-900 hover:bg-tellow-200 dark:hover:bg-yellow-400' },
];

const getIconForType = (type: string): LucideIcon | undefined => {
  return typeOptions.find((opt) => opt.label === type)?.icon;
};

const getColorClassForType = (type: string): string => {
  return typeOptions.find((opt) => opt.label === type)?.color || '';
};

export default function RequestFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [type, setType] = useState<string>('Requisição');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);
  const [feedbackToDelete, setFeedbackToDelete] = useState<Feedback | null>(null);

  const handleDeleteService = () => {
    if (!serviceToDelete) return;
    setFeedbacks((prev) => prev.filter((s) => s.id !== serviceToDelete.id));
    toast.success('Serviço excluído com sucesso!');
    setServiceToDelete(null);
  };

  const handleDeleteFeedback = () => {
    if (!feedbackToDelete) return;

    try {
      setFeedbacks((prev) => prev.filter((fb) => fb.id !== feedbackToDelete.id));
      showSuccessToast('Feedback excluído com sucesso!');
      setFeedbackToDelete(null);
    } catch {
      showErrorToast('Erro ao excluir feedback');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      toast.error('Preencha todos os campos');
      return;
    }
    const statuses: Feedback['status'][] = ['Pendente', 'Em progresso', 'Resolvido', 'Negado'];
    const newFeedback: Feedback = {
      id: crypto.randomUUID(),
      type,
      title,
      description,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      date: new Date().toLocaleDateString('pt-BR'),
    };
    setFeedbacks([newFeedback, ...feedbacks]);
    setTitle('');
    setDescription('');
    toast.success('Feedback enviado com sucesso!');
  };
  
  useEffect(() => {
    const mock: Feedback = {
      id: crypto.randomUUID(),
      type: 'Avaliação',
      title: 'Sistema excelente!',
      description: 'Tudo funcionando direitinho.',
      status: 'Resolvido',
      date: new Date().toLocaleDateString('pt-BR'),
    };
    setFeedbacks([mock]);
  }, []);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">Solicitações & Feedback</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Envie requisições, reclamações, avaliações ou sugestões para nos ajudar a melhorar sua experiência.
        </p>
      </div>

     <div className="bg-background p-6 rounded-xl border border-border shadow">
  <h2 className="text-lg font-semibold text-foreground mb-4">Enviar novo feedback</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {typeOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = type === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setType(opt.label)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md border transition w-full justify-center text-sm
                      ${isSelected
                        ? `${opt.color}`
                        : 'bg-muted/30 dark:bg-muted/20 border-border text-gray-700 dark:text-gray-300'}
                    `}
                  >
                    <Icon size={16} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            className="bg-muted/30 dark:bg-muted/20 rounded-xl p-6 border border-border shadow"
            placeholder="Título da sua solicitação..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            className="bg-muted/30 dark:bg-muted/20 rounded-xl p-6 border border-border shadow"
            placeholder="Descreva em detalhes sua solicitação..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
          />
          <Button
            type="submit"
            className="btn-mobile bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2 w-full sm:w-auto"
          >
            <Send size={16} className="mr-2" /> Enviar Feedback
          </Button>
        </form>
      </div>

      {serviceToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Confirmar Exclusão
            </h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
              Tem certeza que deseja excluir o serviço <strong>{serviceToDelete.name}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setServiceToDelete(null)}
                className="px-4 py-2 rounded-md border text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteService}
                className="px-4 py-2 bg-red-500 text-white rounded-md text-sm hover:bg-red-700"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {feedbackToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Confirmar Exclusão
            </h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
              Tem certeza que deseja excluir o feedback <strong>{feedbackToDelete.title}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setFeedbackToDelete(null)}
                className="px-4 py-2 rounded-md border text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteFeedback}
                className="px-4 py-2 bg-red-500 text-white rounded-md text-sm hover:bg-red-700"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {feedbacks.length > 0 ? (
  <div className="bg-background p-6 rounded-xl border border-border shadow space-y-4">
  <h2 className="text-lg font-semibold text-foreground">Histórico de Feedbacks</h2>
    {feedbacks.map((fb) => {
      const Icon = getIconForType(fb.type);
      const typeColor = getColorClassForType(fb.type);
      return (
        <div
          key={fb.id}
          className="p-4 border border-border rounded-xl bg-muted/30 dark:bg-muted/20 space-y-2"
        >
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <Badge className={typeColor}>{fb.type}</Badge>
              <Badge
                className={`text-xs ${
                  fb.status === 'Pendente'
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-300 dark:text-yellow-900'
                    : fb.status === 'Em progresso'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-300 dark:text-blue-900'
                    : fb.status === 'Resolvido'
                    ? 'bg-green-100 text-green-800 dark:bg-green-300 dark:text-green-900'
                    : fb.status === 'Negado'
                    ? 'bg-red-100 text-red-800 dark:bg-red-300 dark:text-red-900'
                    : ''
                }`}
              >
                {fb.status}
              </Badge>
            </div>
            <button
              onClick={() => setFeedbackToDelete(fb)}
              className="text-sm text-red-500 hover:text-red-700 dark:hover:text-red-400 transition font-medium"
            >
              Excluir
            </button>
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{fb.title}</p>
            <p className="text-sm text-gray-700 dark:text-gray-300">{fb.description}</p>
            <p className="text-xs text-muted-foreground mt-1">Enviado em {fb.date}</p>
          </div>
        </div>
      );
    })}
  </div>
) : (
  <div className="bg-background p-20 rounded-xl border border-dashed border-border text-center">
    <Inbox className="mx-auto mb-4 h-8 w-8 text-muted-foreground" />
    <p className="text-muted-foreground">Nenhum feedback enviado.</p>
  </div>
)}

    </div>
  );
}