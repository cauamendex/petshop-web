import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bell, Users, Building, Send, Clock, Eye, User } from 'lucide-react';
import { showSuccessToast } from '@/utils/toast';

const mockNotifications = [
  {
    id: '1',
    title: 'Bem-vindo à Plataforma',
    body: 'Estamos felizes em tê-lo conosco! Explore os recursos disponíveis.',
    audience: 'Todos os Usuários',
    type: 'users',
    createdAt: '2025-07-01',
    sentAt: '2025-07-01',
    status: 'Enviada',
  },
  {
    id: '2',
    title: 'Manutenção de Sistema',
    body: 'Informamos que haverá uma manutenção no dia 05/07 das 00h às 04h.',
    audience: 'Todos os Usuários',
    type: 'users',
    createdAt: '2025-07-02',
    sentAt: null,
    status: 'Rascunho',
  },
  {
    id: '3',
    title: 'Novos Recursos para Empresas',
    body: 'Conheça os novos recursos voltados para gestão empresarial.',
    audience: 'Empresas',
    type: 'business',
    createdAt: '2025-07-03',
    sentAt: '2025-07-03',
    status: 'Enviada',
  },
  {
    id: '4',
    title: 'Atualização de Segurança',
    body: 'Implementamos melhorias de segurança em toda a plataforma.',
    audience: 'Todos os Usuários',
    type: 'users',
    createdAt: '2025-07-04',
    sentAt: null,
    status: 'Rascunho',
  },
  {
    id: '5',
    title: 'Nova Integração com Pagamentos',
    body: 'Agora é possível integrar sua conta com novos métodos de pagamento.',
    audience: 'Empresas',
    type: 'business',
    createdAt: '2025-07-05',
    sentAt: '2025-07-05',
    status: 'Enviada',
  },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [notificationToSend, setNotificationToSend] = useState<typeof mockNotifications[0] | null>(null);
  const [notificationToDelete, setNotificationToDelete] = useState<typeof mockNotifications[0] | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newType, setNewType] = useState<'users' | 'business' | 'clients'>('users');
  const [viewNotification, setViewNotification] = useState<typeof mockNotifications[0] | null>(null);

  const total = notifications.length;
  const sent = notifications.filter(n => n.status === 'Enviada').length;
  const drafts = notifications.filter(n => n.status === 'Rascunho').length;
  const [notificationToEdit, setNotificationToEdit] = useState<typeof mockNotifications[0] | null>(null);

  const handleCreate = () => {
  if (!newTitle.trim() || !newBody.trim()) return;

  if (notificationToEdit) {
  setNotifications((prev) =>
    prev.map((n) =>
      n.id === notificationToEdit.id
        ? { 
            ...n,
            title: newTitle,
            body: newBody,
            type: newType,
            audience:
              newType === 'users'
              ? 'Todos os Usuários'
              : newType === 'business'
              ? 'Empresas'
              : 'Clientes',
          }
        : n
    )
  );
  showSuccessToast('Notificação editada com sucesso!');
  setNotificationToEdit(null);
}
 else {
    // Criando nova notificação
    const newNotification = {
      id: String(Date.now()),
      title: newTitle,
      body: newBody,
      audience:
       newType === 'users'
    ? 'Todos os Usuários'
    : newType === 'business'
      ? 'Empresas'
      : 'Clientes',

      type: newType,
      createdAt: new Date().toISOString().split('T')[0],
      sentAt: null,
      status: 'Rascunho',
    };
    setNotifications((prev) => [newNotification, ...prev]);
    showSuccessToast('Notificação criada com sucesso!');
  }

  setNewTitle('');
  setNewBody('');
  setNewType('users');
  setShowCreateModal(false);
};




    const handleSendNotification = (id: string) => {
  setNotifications((prev) =>
    prev.map((n) =>
      n.id === id
        ? { ...n, status: 'Enviada', sentAt: new Date().toISOString().split('T')[0] }
        : n
    )
  );
  showSuccessToast('Notificação enviada com sucesso!');
};


  return (
    <div className="bg-background p-6 rounded-xl border border-border shadow p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notificações</h1>
          <p className="text-muted-foreground">Envie notificações para usuários e empresas</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setShowCreateModal(true)}>+ Criar Notificação</Button>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-muted/40 rounded-lg flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-xl font-bold">{total}</p>
          </div>
          <Bell className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="p-4 bg-muted/40 rounded-lg flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Enviadas</p>
            <p className="text-xl font-bold">{sent}</p>
          </div>
          <Send className="w-6 h-6 text-green-600 dark:text-green-400" />
        </div>
        <div className="p-4 bg-muted/40 rounded-lg flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Rascunhos</p>
            <p className="text-xl font-bold">{drafts}</p>
          </div>
          <Clock className="w-6 h-6 text-yellow-500 dark:text-yellow-400" />
        </div>
      </div>

      {/* Tabela */}
      <div className="border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Título</th>
              <th className="px-4 py-3 text-left">Conteúdo</th>
              <th className="px-4 py-3 text-left">Público</th>
              <th className="px-4 py-3 text-left">Criado em</th>
              <th className="px-4 py-3 text-left">Enviado em</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Ações</th>
            </tr>
          </thead>
          <tbody>
            {notifications.map((n) => (
              <tr key={n.id} className="border-t border-border">
                <td className="px-4 py-4 font-medium text-foreground">{n.title}</td>
                <td className="px-4 py-4 text-foreground max-w-xs truncate" title={n.body}>{n.body}</td>
                <td className="px-4 py-4">
                 {n.type === 'users' ? (
                    <span className="inline-flex items-center gap-1 text-sm text-foreground">
                      <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      Todos os Usuários
                    </span>
                  ) : n.type === 'business' ? (
                    <span className="inline-flex items-center gap-1 text-sm text-foreground">
                      <Building className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      Empresas
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-sm text-foreground">
                      <User className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                      Clientes
                    </span>
                  )}

                </td>
                <td className="px-4 py-4">{n.createdAt}</td>
                <td className="px-4 py-4">{n.sentAt || '-'}</td>
                <td className="px-4 py-4">
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded ${
                      n.status === 'Enviada'
                        ? 'bg-green-300 text-green-800'
                        : 'bg-yellow-300 text-yellow-800'
                    }`}
                  >
                    {n.status}
                  </span>
                </td>
               <td className="px-4 py-4">
                  <div className="flex gap-2 flex-wrap">
                   <Button
                      className="bg-green-600 hover:bg-green-700 text-white"
                      onClick={() => setNotificationToSend(n)}
                    >
                      Enviar
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setViewNotification(n)}
                    >
                      <Eye className="w-4 h-4 mr-1" /> Ver
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setNotificationToEdit(n);
                        setNewTitle(n.title);
                        setNewBody(n.body);
                        if (n.type === 'users' || n.type === 'business') {
                            setNewType(n.type);
                        }

                        setShowCreateModal(true);
                      }}
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      className="bg-red-600 hover:bg-red-700 text-white"
                      onClick={() => setNotificationToDelete(n)}
                    >
                      Excluir
                    </Button>
                  </div>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal: Visualizar Notificação */}
      {viewNotification && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
            <div className="bg-white dark:bg-background rounded-xl shadow-2xl w-full max-w-xl p-8 space-y-6">
              <h2 className="text-xl font-bold text-foreground">
                Detalhes da Notificação
              </h2>

              {/* Título */}
              <div className="border border-border rounded-lg bg-muted/40 p-4">
                <p className="text-sm text-muted-foreground mb-1">Título</p>
                <p className="text-base text-foreground whitespace-pre-line">{viewNotification.title}</p>
              </div>

              {/* Conteúdo */}
              <div className="border border-border rounded-lg bg-muted/40 p-4">
                <p className="text-sm text-muted-foreground mb-1">Conteúdo</p>
                <p className="text-lg font-semibold text-foreground">{viewNotification.body}</p>
              </div>

              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setViewNotification(null)}>
                  Fechar
                </Button>
              </div>
            </div>
          </div>
        )}


      {/* Modal: Criar Notificação */}
    {showCreateModal && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
    <div className="bg-white dark:bg-background rounded-xl shadow-2xl w-full max-w-xl p-8 space-y-4">
      <h2 className="text-lg font-semibold text-foreground">Criar Notificação</h2>

      {/* Título */}
      <div className="border border-border rounded-lg bg-muted/40 p-4">
        <p className="text-[13px] text-muted-foreground mb-1 font-medium">Título</p>
        <input
          className="bg-transparent w-full text-base text-foreground outline-none placeholder:text-muted-foreground"
          placeholder="Digite o título da notificação"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
      </div>

      {/* Conteúdo */}
      <div className="border border-border rounded-lg bg-muted/40 p-4">
        <p className="text-[13px] text-muted-foreground mb-1 font-medium">Conteúdo</p>
        <textarea
          className="bg-transparent w-full text-base text-foreground outline-none resize-y min-h-[80px] max-h-[200px] placeholder:text-muted-foreground"
          placeholder="Digite o conteúdo da notificação"
          value={newBody}
          onChange={(e) => setNewBody(e.target.value)}
        />
      </div>

      {/* Público */}
     <div className="border border-border rounded-lg bg-muted/40 p-4 space-y-2">
  <p className="text-[13px] text-muted-foreground font-medium">Público</p>
  <div className="flex gap-2 flex-wrap">
  <Button
    type="button"
    className={`flex-1 ${
      newType === 'users'
        ? 'bg-blue-600 hover:bg-blue-700 text-white'
        : 'bg-muted hover:bg-muted/70 text-foreground'
    }`}
    onClick={() => setNewType('users')}
  >
    Todos os Usuários
  </Button>
  <Button
    type="button"
    className={`flex-1 ${
      newType === 'business'
        ? 'bg-purple-600 hover:bg-purple-700 text-white'
        : 'bg-muted hover:bg-muted/70 text-foreground'
    }`}
    onClick={() => setNewType('business')}
  >
    Empresas
  </Button>
  <Button
    type="button"
    className={`flex-1 ${
      newType === 'clients'
        ? 'bg-orange-600 hover:bg-orange-700 text-white'
        : 'bg-muted hover:bg-muted/70 text-foreground'
    }`}
    onClick={() => setNewType('clients')}
  >
    Clientes
  </Button>
</div>

</div>

      {/* Botões */}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={() => setShowCreateModal(false)}>
          Cancelar
        </Button>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleCreate}>
          Pronto
        </Button>
      </div>
    </div>
  </div>
)}

      {/* Modal: Confirmar Envio */}
      {notificationToSend && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Confirmar Envio
            </h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
              Deseja realmente enviar a notificação <strong>{notificationToSend.title}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setNotificationToSend(null)}>
                Cancelar
              </Button>
              <Button
                className="bg-green-600 hover:bg-blue-700 text-white"
                onClick={() => {
                  showSuccessToast('Notificação enviada com sucesso!');
                  setNotificationToSend(null);
                }}
              >
                Enviar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirmar Exclusão */}
      {notificationToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Confirmar Exclusão
            </h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
              Tem certeza que deseja excluir a notificação <strong>{notificationToDelete.title}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setNotificationToDelete(null)}>
                Cancelar
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={() => {
                  showSuccessToast('Notificação excluída com sucesso!');
                  setNotificationToDelete(null);
                }}
              >
                Excluir
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
