import { ScanLine } from 'lucide-react';
import { routes } from '../routes/route-config';

interface DesktopSidebarProps {
  active: string;
  onNavigate: (id: string) => void;
}

export function DesktopSidebar({ active, onNavigate }: DesktopSidebarProps) {
  return (
    <aside style={{
      width: '240px', flexShrink: 0,
      display: 'flex', flexDirection: 'column',
      background: 'var(--surface)',
      borderRight: '1px solid var(--border-subtle)',
    }}>
      {/* Brand */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 'var(--sp-sm)',
        padding: 'var(--sp-lg) var(--sp-xl)',
        borderBottom: '1px solid var(--border-subtle)',
      }}>
        <ScanLine size={20} color="var(--accent)" />
        <span style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-1)' }}>ScanHub</span>
      </div>

      {/* Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', padding: 'var(--sp-md)', gap: 'var(--sp-xs)', flex: 1 }}>
        {routes.map(r => {
          const Icon = r.icon;
          const isActive = r.id === active;
          return (
            <button
              key={r.id}
              onClick={() => onNavigate(r.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 'var(--sp-md)',
                padding: '10px 14px', borderRadius: 'var(--radius-md)',
                border: 'none', cursor: 'pointer',
                background: isActive ? 'var(--accent-muted)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-2)',
                fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: isActive ? 600 : 400,
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={18} />
              {r.label}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: 'var(--sp-lg)', textAlign: 'center' }}>
        <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>ScanHub v0.1</span>
      </div>
    </aside>
  );
}
