import { Bell } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

// NotificationDropdown.tsx

type Notice = {
  title: string;
  message: string;
};

interface NotificationDropdownProps {
  notices: Notice[];
}

export function NotificationDropdown({ notices }: NotificationDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell size={16} />
          {notices.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {notices.length}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Notificações</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {notices.length === 0 ? (
          <DropdownMenuItem className="text-muted-foreground">Sem notificações</DropdownMenuItem>
        ) : (
          notices.map((notice, i) => (
            <DropdownMenuItem key={i} className="flex flex-col items-start gap-0.5">
              <span className="font-semibold text-foreground">{notice.title}</span>
              <span className="text-xs text-muted-foreground">{notice.message}</span>
            </DropdownMenuItem>
          ))
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-blue-600 hover:underline">Ver todas</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

