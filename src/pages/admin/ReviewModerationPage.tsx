import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Check, X, Star } from 'lucide-react';
import { showErrorToast, showSuccessToast } from '@/utils/toast';

const mockAvaliacoes = [
  {
    id: '1',
    empresa: 'Clínica Patinhas Felizes',
    avaliador: 'Usuário Anônimo',
    nota: 1,
    comentario: 'Serviço péssimo. Machucaram meu pet!',
    motivo: 'Conteúdo ofensivo ou difamatório',
    dataEnvio: '2025-07-01',
  },
  {
    id: '2',
    empresa: 'Pet Love Store',
    avaliador: 'João Silva',
    nota: 2,
    comentario: 'Atendimento ruim, não recomendo.',
    motivo: 'Spam ou concorrência desleal',
    dataEnvio: '2025-06-29',
  },
];

export default function ModeracaoAvaliacoesPage() {
  const [avaliacoes, setAvaliacoes] = useState(mockAvaliacoes);
  const [statusMap, setStatusMap] = useState<Record<string, 'removida' | 'mantida' | null>>({});
  const [avaliacaoSelecionada, setAvaliacaoSelecionada] = useState<string | null>(null);
  const [acao, setAcao] = useState<'remover' | 'manter' | null>(null);

  const handleConfirmarAcao = () => {
    if (!avaliacaoSelecionada || !acao) return;

    setStatusMap((prev) => ({
      ...prev,
      [avaliacaoSelecionada]: acao === 'remover' ? 'removida' : 'mantida',
    }));

    if (acao === 'remover') {
      showErrorToast('Avaliação removida com sucesso.');
    } else {
      showSuccessToast('Avaliação mantida com sucesso.');
    }

    setAvaliacaoSelecionada(null);
    setAcao(null);
  };

  const formatarStatus = (status: 'removida' | 'mantida' | null) => {
    if (status === 'removida') return 'Removida';
    if (status === 'mantida') return 'Mantida';
    return 'Pendente';
  };

  return (
    <div className="bg-background p-6 rounded-xl border border-border shadow">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Moderação de Avaliações</h1>
        <p className="text-muted-foreground">Revise avaliações denunciadas e tome uma ação apropriada</p>
      </div>

      <div className="border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Empresa</th>
              <th className="px-4 py-3 text-left">Avaliação</th>
              <th className="px-4 py-3 text-left">Motivo da Denúncia</th>
              <th className="px-4 py-3 text-left">Enviada em</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Ações</th>
            </tr>
          </thead>
          <tbody>
            {avaliacoes.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-muted-foreground">
                  Nenhuma avaliação pendente no momento.
                </td>
              </tr>
            ) : (
              avaliacoes.map((a) => (
                <tr key={a.id} className="border-t border-border">
                  <td className="px-4 py-4 font-medium text-foreground">{a.empresa}</td>
                  <td className="px-4 py-4">
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className="w-5 h-"
                          fill={i < a.nota ? '#FACC15' : 'none'}
                          stroke="#FACC15"
                        />
                      ))}
                    </div>
                    por {a.avaliador}
                    <br />
                    <span className="text-muted-foreground">{a.comentario}</span>
                  </td>
                  <td className="px-4 py-4">{a.motivo}</td>
                  <td className="px-4 py-4">{a.dataEnvio}</td>
                  <td className="px-4 py-4">
                    <span
                      className={
                        (statusMap[a.id] === 'removida'
                          ? 'bg-red-400 text-red-800'
                          : statusMap[a.id] === 'mantida'
                          ? 'bg-green-400 text-green-800'
                          : 'bg-yellow-300 text-yellow-800') +
                        ' text-xs font-semibold px-2.5 py-0.5 rounded'
                      }
                    >
                      {formatarStatus(statusMap[a.id])}
                    </span>
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <div className="flex items-center gap-2">
                  <Button className="w-10 h-10 p-0 rounded-md bg-green-500 hover:bg-green-600 text-white"
                      onClick={() => {
                        setAvaliacaoSelecionada(a.id);
                        setAcao('manter');
                      }}
                    >
                      <Check className="w-5 h-5" />
                    </Button>
                      <Button className="w-10 h-10 p-0 rounded-md bg-red-500 hover:bg-red-600 text-white"
                      onClick={() => {
                        setAvaliacaoSelecionada(a.id);
                        setAcao('remover');
                      }}
                    >
                      <X className="w-5 h-5" />
                    </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {avaliacaoSelecionada && acao && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Confirmar {acao === 'remover' ? 'Remoção' : 'Manutenção'}
            </h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
              Tem certeza que deseja {acao === 'remover' ? 'remover' : 'manter'} esta avaliação?
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setAvaliacaoSelecionada(null);
                  setAcao(null);
                }}
              >
                Cancelar
              </Button>
              <Button
                className={acao === 'remover' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-green-600 text-white hover:bg-green-700'}
                onClick={handleConfirmarAcao}
              >
                {acao === 'remover' ? 'Remover' : 'Manter'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
