import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppShell,
  AlertList,
  ActivityTable,
  FleetMap,
  VehicleListPanel,
  VehicleDetailPanel,
  SignInButton,
  TopNavTabs,
  CompanySettingsModal,
} from './components';
import { useFleetTheme } from './lib/ui';
import { useAuth } from './lib/auth/AuthProvider';
import {
  useDashboardData,
  useVehicleDetail,
  useVehicleTelemetry,
} from './lib/data/hooks';
import { useCompanyProfile } from './lib/data/useCompanyProfile';

type NavItem = {
  id: string;
  label: string;
};

export default function App() {
  const theme = useFleetTheme();
  const { status, user, signOut } = useAuth();

  // ALL HOOKS MUST BE AT THE TOP (before any early returns)
  const dashboard = useDashboardData();
  const telemetry = useVehicleTelemetry();
  const companyProfile = useCompanyProfile(user?.uid);
  const [highlightedVehicleId, setHighlightedVehicleId] = useState<string | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const detail = useVehicleDetail(selectedVehicleId);

  const displayName = user?.displayName ?? user?.email ?? 'Fleet user';
  const avatarUrl = user?.photoURL ?? '';
  const initials = useMemo(() => {
    if (user?.displayName) {
      const parts = user.displayName.trim().split(/\s+/);
      return parts
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'F';
  }, [user?.displayName, user?.email]);

  const [profileOpen, setProfileOpen] = useState(false);
  const avatarButtonRef = useRef<HTMLButtonElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!profileOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(target) &&
        avatarButtonRef.current &&
        !avatarButtonRef.current.contains(target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileOpen]);

  const navItems = useMemo<NavItem[]>(
    () => [
      { id: 'overview', label: 'Live Map' },
      { id: 'vehicles', label: 'Fleet Activity' },
      { id: 'alerts', label: 'Alerts' },
      { id: 'maintenance', label: 'Maintenance' },
      { id: 'fuel', label: 'Fuel & Costs' },
      { id: 'compliance', label: 'Compliance' },
      { id: 'reports', label: 'Reports' },
    ],
    []
  );
  const [activeTabId, setActiveTabId] = useState(navItems[0]?.id ?? 'overview');
  const topTabs = useMemo(
    () =>
      navItems.map((item) => ({
        ...item,
        active: item.id === activeTabId,
      })),
    [navItems, activeTabId]
  );

  // Early returns for loading/unauthenticated states
  if (status === 'loading') {
    return (
      <main
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: theme.tokens.color.background.base,
          color: theme.tokens.color.text.secondary,
          fontSize: theme.fontSizePx('lg'),
        }}
      >
        Checking credentials…
      </main>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <main
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: theme.tokens.color.background.base,
          color: theme.tokens.color.text.primary,
          padding: theme.spacePx(6),
        }}
      >
        <section
          style={{
            maxWidth: 440,
            textAlign: 'center',
            display: 'grid',
            gap: theme.spacePx(4),
            backgroundColor: theme.tokens.color.surface.base,
            borderRadius: theme.radius('lg'),
            padding: theme.spacePx(6),
            border: `1px solid ${theme.tokens.color.border.subtle}`,
          }}
        >
          <header>
            <h1
              style={{
                margin: 0,
                fontSize: theme.fontSizePx('xl'),
                fontWeight: theme.tokens.typography.weights.semibold,
              }}
            >
              Fleet Management Console
            </h1>
            <p
              style={{
                marginTop: theme.spacePx(2),
                color: theme.tokens.color.text.secondary,
              }}
            >
              Sign in with your organization&apos;s Google account to access live fleet insights.
            </p>
          </header>
          <SignInButton />
        </section>
      </main>
    );
  }

  const handleVehicleSelect = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    setHighlightedVehicleId(vehicleId);
  };

  const handleDetailClose = () => {
    setSelectedVehicleId(null);
    setHighlightedVehicleId(null);
  };

  const PlaceholderPanel = ({
    title,
    description,
  }: {
    title: string;
    description: string;
  }) => (
    <section
      style={{
        maxWidth: theme.tokens.layout.contentMaxWidth,
        margin: '0 auto',
        backgroundColor: theme.tokens.color.surface.base,
        borderRadius: theme.radius('lg'),
        padding: theme.spacePx(5),
        border: `1px solid ${theme.tokens.color.border.subtle}`,
        display: 'grid',
        gap: theme.spacePx(3),
      }}
    >
      <header>
        <h2
          style={{
            margin: 0,
            fontSize: theme.fontSizePx('xl'),
            fontWeight: theme.tokens.typography.weights.semibold,
            color: theme.tokens.color.text.primary,
          }}
        >
          {title}
        </h2>
        <p
          style={{
            margin: `${theme.spacePx(2)} 0 0`,
            fontSize: theme.fontSizePx('md'),
            color: theme.tokens.color.text.secondary,
          }}
        >
          {description}
        </p>
      </header>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: theme.spacePx(2),
          padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
          borderRadius: theme.radius('pill'),
          backgroundColor: theme.tokens.color.surface.subdued,
          color: theme.tokens.color.text.secondary,
          fontSize: theme.fontSizePx('sm'),
        }}
      >
        Coming soon · Stay tuned
      </div>
    </section>
  );

  const renderOverview = () => (
    <section
      style={{
        position: 'relative',
        width: '100%',
        height: 'calc(100vh - 180px)',
        margin: 0,
        overflow: 'hidden',
      }}
    >
      {/* Full-width Map */}
      <div style={{ width: '100%', height: '100%' }}>
        <FleetMap
          positions={telemetry.positions}
          routes={telemetry.routes}
          loading={telemetry.loading}
          highlightedId={highlightedVehicleId}
          selectedId={selectedVehicleId}
          onVehicleHover={setHighlightedVehicleId}
          onVehicleSelect={handleVehicleSelect}
        />
      </div>

      {/* Floating Vehicle Panel (List or Detail) */}
      {selectedVehicleId ? (
        <VehicleDetailPanel
          vehicle={detail.vehicle}
          route={detail.route}
          position={detail.position}
          maintenanceLogs={detail.maintenanceLogs}
          loading={detail.loading}
          error={detail.error}
          onClose={handleDetailClose}
        />
      ) : (
        <VehicleListPanel
          vehicles={dashboard.activities}
          selectedId={selectedVehicleId}
          highlightedId={highlightedVehicleId}
          onSelect={handleVehicleSelect}
          onHover={setHighlightedVehicleId}
          loading={dashboard.loading}
        />
      )}
    </section>
  );

  const renderVehicles = () => (
    <section
      style={{
        maxWidth: theme.tokens.layout.contentMaxWidth,
        margin: '0 auto',
        display: 'grid',
        gap: theme.spacePx(4),
      }}
    >
      <div
        style={{
          backgroundColor: theme.tokens.color.surface.base,
          borderRadius: theme.radius('lg'),
          padding: theme.spacePx(4),
          border: `1px solid ${theme.tokens.color.border.subtle}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: theme.spacePx(3),
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: theme.fontSizePx('lg'),
                fontWeight: theme.tokens.typography.weights.semibold,
              }}
            >
              Fleet activity
            </h2>
            <p
              style={{
                margin: `${theme.spacePx(1)} 0 0`,
                color: theme.tokens.color.text.secondary,
                fontSize: theme.fontSizePx('sm'),
              }}
            >
              Live assignments, drivers, and ETAs across Manaus routes.
            </p>
          </div>
          <button
            type="button"
            style={{
              padding: `${theme.spacePx(1.5)} ${theme.spacePx(3)}`,
              borderRadius: theme.radius('pill'),
              backgroundColor: theme.tokens.color.brand.primary,
              color: theme.tokens.color.text.inverse,
              border: 'none',
              fontSize: theme.fontSizePx('sm'),
              fontWeight: theme.tokens.typography.weights.medium,
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              boxShadow: '0 2px 8px rgba(76, 142, 255, 0.3)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(76, 142, 255, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(76, 142, 255, 0.3)';
            }}
          >
            + Add Vehicle
          </button>
        </div>
        <ActivityTable
          rows={dashboard.activities}
          highlightedId={highlightedVehicleId}
          selectedId={selectedVehicleId}
          onHover={setHighlightedVehicleId}
          onSelect={handleVehicleSelect}
          loading={dashboard.loading}
        />
      </div>
    </section>
  );

  const renderAlerts = () => (
    <section
      style={{
        maxWidth: theme.tokens.layout.contentMaxWidth,
        margin: '0 auto',
        display: 'grid',
        gap: theme.spacePx(4),
      }}
    >
      <div
        style={{
          backgroundColor: theme.tokens.color.surface.base,
          borderRadius: theme.radius('lg'),
          padding: theme.spacePx(4),
          border: `1px solid ${theme.tokens.color.border.subtle}`,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: theme.fontSizePx('lg'),
            fontWeight: theme.tokens.typography.weights.semibold,
          }}
        >
          Alerts & incidents
        </h2>
        <p
          style={{
            margin: `${theme.spacePx(1)} 0 ${theme.spacePx(3)}`,
            color: theme.tokens.color.text.secondary,
          }}
        >
          Prioritized issues that need dispatch attention right now.
        </p>
        <AlertList alerts={dashboard.alerts} loading={dashboard.loading} />
      </div>
    </section>
  );

  const renderTabContent = () => {
    switch (activeTabId) {
      case 'overview':
        return renderOverview();
      case 'vehicles':
        return renderVehicles();
      case 'alerts':
        return renderAlerts();
      case 'maintenance':
        return (
          <PlaceholderPanel
            title='Maintenance manager'
            description='Track work orders, inspections, and shop capacity from a centralized command center.'
          />
        );
      case 'fuel':
        return (
          <PlaceholderPanel
            title='Fuel & cost analytics'
            description='Slice fuel spend, efficiency KPIs, and anomaly detection to keep budgets under control.'
          />
        );
      case 'compliance':
        return (
          <PlaceholderPanel
            title='Compliance cockpit'
            description='Audits, DVIR checks, and regulation tracking will live here with proactive alerts.'
          />
        );
      case 'reports':
        return (
          <PlaceholderPanel
            title='Automated reporting'
            description='Export tailored reports, schedule digests, and share benchmarks with stakeholders.'
          />
        );
      default:
        return null;
    }
  };
  return (
    <AppShell
      header={
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: theme.spacePx(4),
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacePx(4),
            }}
          >
            {/* Company Logo */}
            {companyProfile.profile?.logoUrl ? (
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: theme.radius('lg'),
                  overflow: 'hidden',
                  border: `1px solid ${theme.tokens.color.border.subtle}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.tokens.color.surface.subdued,
                }}
              >
                <img
                  src={companyProfile.profile.logoUrl}
                  alt={companyProfile.profile.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                  }}
                />
              </div>
            ) : null}

            {/* Company Name */}
            <div>
              <span
                style={{
                  fontSize: theme.fontSizePx('sm'),
                  color: theme.tokens.color.text.secondary,
                }}
              >
                Fleet
              </span>
              <p
                style={{
                  margin: `${theme.spacePx(1)} 0 0`,
                  fontSize: theme.fontSizePx('lg'),
                  fontWeight: theme.tokens.typography.weights.semibold,
                  color: theme.tokens.color.text.primary,
                }}
              >
                {companyProfile.profile?.name ?? 'FleetName Inc.'}
              </p>
            </div>
          </div>
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <button
              ref={avatarButtonRef}
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              style={{
                all: 'unset',
                cursor: 'pointer',
                width: 42,
                height: 42,
                borderRadius: '50%',
                overflow: 'hidden',
                border: `1px solid ${theme.tokens.color.border.subtle}`,
                boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, rgba(76,142,255,0.2), rgba(76,142,255,0.05))',
                fontSize: theme.fontSizePx('sm'),
                fontWeight: theme.tokens.typography.weights.semibold,
                color: theme.tokens.color.brand.primary,
                transition: 'transform 0.15s ease',
              }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  referrerPolicy="no-referrer"
                />
              ) : (
                initials
              )}
            </button>
            {profileOpen ? (
              <div
                ref={profileMenuRef}
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 12px)',
                  right: 0,
                  width: 220,
                  borderRadius: theme.radius('xl'),
                  backgroundColor: 'rgba(11,11,12,0.96)',
                  border: `1px solid ${theme.tokens.color.border.subtle}`,
                  boxShadow: '0 16px 32px rgba(0,0,0,0.35)',
                  backdropFilter: 'blur(18px)',
                  padding: theme.spacePx(3),
                  display: 'grid',
                  gap: theme.spacePx(2),
                  zIndex: 1500,
                }}
              >
                <div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: theme.fontSizePx('sm'),
                      fontWeight: theme.tokens.typography.weights.semibold,
                      color: theme.tokens.color.text.primary,
                    }}
                  >
                    {displayName}
                  </p>
                  <p
                    style={{
                      margin: `${theme.spacePx(0.5)} 0 0`,
                      fontSize: theme.fontSizePx('xs'),
                      color: theme.tokens.color.text.secondary,
                    }}
                  >
                    {user?.email}
                  </p>
                </div>

                {/* Divider */}
                <div
                  style={{
                    height: 1,
                    backgroundColor: theme.tokens.color.border.subtle,
                    margin: `${theme.spacePx(1)} 0`,
                  }}
                />

                {/* Company Settings Button */}
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setSettingsOpen(true);
                  }}
                  style={{
                    all: 'unset',
                    cursor: 'pointer',
                    padding: `${theme.spacePx(1.5)} ${theme.spacePx(2)}`,
                    borderRadius: theme.radius('lg'),
                    color: theme.tokens.color.text.primary,
                    fontSize: theme.fontSizePx('sm'),
                    fontWeight: theme.tokens.typography.weights.medium,
                    textAlign: 'left',
                    transition: 'background 0.15s ease',
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = theme.tokens.color.surface.subdued;
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  ⚙️ Company Settings
                </button>

                {/* Sign Out Button */}
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    void signOut();
                  }}
                  style={{
                    all: 'unset',
                    cursor: 'pointer',
                    padding: `${theme.spacePx(1.5)} ${theme.spacePx(2)}`,
                    borderRadius: theme.radius('lg'),
                    border: `1px solid ${theme.tokens.color.border.subtle}`,
                    color: theme.tokens.color.text.primary,
                    fontSize: theme.fontSizePx('sm'),
                    fontWeight: theme.tokens.typography.weights.medium,
                    textAlign: 'center',
                    transition: 'background 0.15s ease, color 0.15s ease',
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = theme.tokens.color.surface.subdued;
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  Sign out
                </button>
              </div>
            ) : null}
          </div>
        </div>
      }
      toolbar={
        <TopNavTabs
          items={topTabs}
          onSelect={(id) => setActiveTabId(id)}
          ariaLabel="Fleet sections"
        />
      }
    >
      {renderTabContent()}

      {/* Company Settings Modal */}
      {settingsOpen ? (
        <CompanySettingsModal
          profile={companyProfile.profile}
          loading={companyProfile.loading}
          onSave={companyProfile.updateProfile}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </AppShell>
  );
}
