import { Sheet } from '@/ui/feedback/Sheet';
import { routes } from '../routes/route-config';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  active: string;
  onNavigate: (id: string) => void;
}

export function Sidebar({ open, onClose, active, onNavigate }: SidebarProps) {
  const handleNav = (id: string) => {
    onNavigate(id);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="ScanHub" side="left">
      <nav style={{ display: 'flex', flexDirection: 'column', padding: 'var(--sp-md)', gap: 'var(--sp-xs)' }}>
        {routes.map(r => {
          const Icon = r.icon;
          const isActive = r.id === active;
          return (
            <button
              key={r.id}
              onClick={() => handleNav(r.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 'var(--sp-md)',
                padding: '12px 16px', borderRadius: 'var(--radius-md)',
                border: 'none', cursor: 'pointer',
                background: isActive ? 'var(--accent-muted)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-2)',
                fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: isActive ? 600 : 400,
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={18} />
              {r.label}
            </button>
          );
        })}
      </nav>
      <div style={{ marginTop: 'auto', padding: 'var(--sp-lg)', textAlign: 'center' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>ScanHub v0.1</span>
      </div>
    </Sheet>
  );
}
