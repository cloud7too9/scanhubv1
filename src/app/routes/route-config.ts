import type { LucideIcon } from 'lucide-react';
import { Download, ScanLine, List } from 'lucide-react';

export interface RouteItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const routes: RouteItem[] = [
  { id: 'import', label: 'Import', icon: Download },
  { id: 'datenerfassung', label: 'Erfassung', icon: ScanLine },
  { id: 'uebersicht', label: 'Übersicht', icon: List },
];
