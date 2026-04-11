import { ImportScreen } from '@/screens/ImportScreen';
import { DatenerfassungScreen } from '@/screens/DatenerfassungScreen';
import { UebersichtScreen } from '@/screens/UebersichtScreen';
import { AnimatedScreen } from '../layout/AnimatedScreen';
import { useNav } from '../providers/NavigationProvider';

export function AppRouter() {
  const { state } = useNav();

  let content: React.ReactNode;

  switch (state.screen) {
    case 'datenerfassung':
      content = <DatenerfassungScreen />;
      break;
    case 'uebersicht':
      content = <UebersichtScreen />;
      break;
    default:
      content = <ImportScreen />;
      break;
  }

  return <AnimatedScreen screenKey={state.screen}>{content}</AnimatedScreen>;
}
