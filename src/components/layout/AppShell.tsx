import type { ReactNode } from 'react';
import { useFleetTheme } from '../../lib/ui';

export interface AppShellProps {
  sidebar?: ReactNode;
  header?: ReactNode;
  children: ReactNode;
  toolbar?: ReactNode;
}

export const AppShell = ({
  sidebar,
  header,
  toolbar,
  children,
}: AppShellProps) => {
  const theme = useFleetTheme();
  const hasSidebar = Boolean(sidebar);

  const headerNode = header ? (
    <header
      style={{
        height: theme.tokens.layout.headerHeight,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: `0 ${theme.spacePx(4)}`,
        borderBottom: `1px solid ${theme.tokens.color.border.subtle}`,
        backgroundColor: theme.tokens.color.surface.base,
      }}
    >
      {header}
    </header>
  ) : null;

  const toolbarNode = toolbar ? (
    <div
      style={{
        borderBottom: `1px solid ${theme.tokens.color.border.subtle}`,
        backgroundColor: theme.tokens.color.surface.subdued,
        padding: `${theme.spacePx(2)} ${theme.spacePx(4)}`,
      }}
    >
      {toolbar}
    </div>
  ) : null;

  const mainNode = (
    <main
      style={{
        padding: `${theme.spacePx(4)} ${theme.spacePx(4)} ${theme.spacePx(6)}`,
        backgroundColor: theme.tokens.color.background.base,
        overflowY: 'auto',
        minHeight: 0,
      }}
    >
      {children}
    </main>
  );

  if (hasSidebar) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: theme.tokens.color.background.base,
          color: theme.tokens.color.text.primary,
          display: 'grid',
          gridTemplateColumns: `${theme.tokens.layout.navWidth}px 1fr`,
        }}
      >
        {sidebar}
        <div
          style={{
            display: 'grid',
            gridTemplateRows: 'auto auto 1fr',
            minHeight: '100vh',
          }}
        >
          {headerNode}
          {toolbarNode}
          {mainNode}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: theme.tokens.color.background.base,
        color: theme.tokens.color.text.primary,
        display: 'grid',
        gridTemplateRows: 'auto auto 1fr',
      }}
    >
      {headerNode}
      {toolbarNode}
      {mainNode}
    </div>
  );
};

