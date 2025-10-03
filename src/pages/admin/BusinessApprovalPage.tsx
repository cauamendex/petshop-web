import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Eye, Check, X } from 'lucide-react';
import { showSuccessToast, showErrorToast } from '@/utils/toast';


const mockBusinesses = [
  {
    id: '1',
    name: 'Clínica Animal Vida',
    owner: 'Dra. Juliana Alves',
    contact: 'juliana@animalvida.com.br',
    phone: '+55 (11) 91234-5678',
    submitted: '2025-07-01',
    documents: 5,
  },
  {
    id: '2',
    name: 'Pet Bem Cuidado',
    owner: 'Ricardo Ferreira',
    contact: 'ricardo@petbemcuidado.com',
    phone: '+55 (21) 99876-5432',
    submitted: '2025-06-28',
    documents: 4,
  },
];
type Business = {
  id: string;
  name: string;
};

export default function BusinessApprovalPage() {
  const [businesses, setBusinesses] = useState(mockBusinesses);
  const [statusMap, setStatusMap] = useState<Record<string, 'Aprovado' | 'Rejeitado' | null>>({});
 

 const handleApprove = (id: string) => {
  setStatusMap((prev) => ({ ...prev, [id]: 'Aprovado' }));
  showSuccessToast('Empresa aprovada com sucesso!');
  setBusinessToApprove(null);
};

 const handleReject = (id: string) => {
  setStatusMap((prev) => ({ ...prev, [id]: 'Rejeitado' }));
  showErrorToast('Empresa rejeitada.');
  setBusinessToReject(null);
};

const [businessToApprove, setBusinessToApprove] = useState<Business | null>(null);
const [businessToReject, setBusinessToReject] = useState<Business | null>(null);
 const [businessToDelete, setBusinessToDelete] = useState<Business | null>(null);
 const handleDelete = (id: string) => {
  setBusinesses((prev) => prev.filter((b) => b.id !== id));
  showSuccessToast('Empresa excluída com sucesso!');
  setBusinessToDelete(null);
};


  return (
    <div className="bg-background p-6 rounded-xl border border-border shadow">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Aprovação de Empresas</h1>
        <p className="text-muted-foreground">Revise e aprove novas solicitações de empresas</p>
      </div>

      <div className="border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Empresa</th>
              <th className="px-4 py-3 text-left">Responsável</th>
              <th className="px-4 py-3 text-left">Contato</th>
              <th className="px-4 py-3 text-left">Enviado em</th>
              <th className="px-4 py-3 text-left">Documentos</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Ações</th>
            </tr>
          </thead>
          <tbody>
            {businessToApprove && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Confirmar Aprovação
      </h2>
      <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
        Tem certeza que deseja aprovar a empresa <strong>{businessToApprove.name}</strong>?
      </p>
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setBusinessToApprove(null)}
          className="px-4 py-2 rounded-md border text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          Cancelar
        </button>
        <button
          onClick={() => handleApprove(businessToApprove.id)}
          className="px-4 py-2 bg-green-500 text-white rounded-md text-sm hover:bg-green-700"
        >
          Aprovar
        </button>
      </div>
    </div>
  </div>
)}

{businessToReject && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Confirmar Rejeição
      </h2>
      <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
        Tem certeza que deseja rejeitar a empresa <strong>{businessToReject.name}</strong>?
      </p>
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setBusinessToReject(null)}
          className="px-4 py-2 rounded-md border text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          Cancelar
        </button>
        <button
          onClick={() => handleReject(businessToReject.id)}
          className="px-4 py-2 bg-red-500 text-white rounded-md text-sm hover:bg-red-700"
        >
          Rejeitar
        </button>
      </div>
    </div>
  </div>
)}

            {businesses.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-muted-foreground">
                  Nenhuma empresa pendente no momento.
                </td>
              </tr>
            ) : (
              businesses.map((b) => (
                <tr key={b.id} className="border-t border-border">
                  <td className="px-4 py-4 font-medium text-foreground">{b.name}</td>
                  <td className="px-4 py-4">{b.owner}</td>
                  <td className="px-4 py-4">{b.contact}<br />{b.phone}</td>
                  <td className="px-4 py-4">{b.submitted}</td>
                  <td className="px-4 py-4">📄 {b.documents} arquivos</td>
                  <td className="px-4 py-4">
                   <span
                        className={
                          (statusMap[b.id] === 'Aprovado'
                            ? 'bg-green-400 text-green-800'
                            : statusMap[b.id] === 'Rejeitado'
                            ? 'bg-red-400 text-red-800'
                            : 'bg-yellow-300 text-yellow-800') +
                          ' text-xs font-semibold px-2.5 py-0.5 rounded'
                        }
                      >
                        {statusMap[b.id] || 'Pendente'}
                      </span>

                  </td>
                  <td className="px-4 py-4 flex items-center gap-2">
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                            onClick={() => setBusinessToApprove(b)}
                            className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-md"
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                    <Button
                        onClick={() => setBusinessToReject(b)}
                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-md"
                      >
                        <X className="w-4 h-4" />
                      </Button>

                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
       {businessToDelete && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Confirmar Exclusão
      </h2>
      <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
        Tem certeza que deseja rejeitar a empresa <strong>{businessToDelete?.name}</strong>?
      </p>
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => setBusinessToDelete(null)}
        >
          Cancelar
        </Button>
        <Button
          className="bg-red-600 text-white hover:bg-red-700"
          onClick={() => {
            setBusinesses((prev) => prev.filter((b) => b.id !== businessToDelete.id));
            showSuccessToast('Empresa excluída com sucesso!');
            setBusinessToDelete(null);
          }}
        >
          Rejeitar
        </Button>
      </div>
    </div>
  </div>
)}


      </div>
    </div>
  );
}
