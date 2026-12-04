import React, { useEffect, useState } from 'react';
import { StageView } from './components/stage/StageView';
import { HostView } from './components/host/HostView';
import { PackEditorModal } from './components/editor/PackEditorModal';

type RouteMode = 'host' | 'stage' | 'editor';

const resolveRoute = (): RouteMode => {
  const hash = window.location.hash.replace('#', '');
  const path = window.location.pathname;
  const combined = `${path}${hash}`.toLowerCase();

  if (combined.includes('/stage')) return 'stage';
  if (combined.includes('/editor')) return 'editor';
  return 'host';
};

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteMode>(resolveRoute);

  useEffect(() => {
    const onRouteChange = () => setRoute(resolveRoute());
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, []);

  if (route === 'stage') {
    return <StageView />;
  }

  if (route === 'editor') {
    return (
      <div data-theme="host" className="theme-host min-h-screen bg-host-canvas text-white font-sans">
        <PackEditorModal onClose={() => (window.location.hash = '#/host')} />
      </div>
    );
  }

  return <HostView />;
};

export default App;
