/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  PortId,
  UserRole,
  ThemeMode,
  Scale,
  CargoItem,
  Container,
  Manifest,
  DamRecord,
  PortService,
  Invoice,
  AlertNotification,
  MasterBLDetailed
} from './types/maritime';
import {
  INITIAL_SCALES,
  INITIAL_VESSELS,
  INITIAL_CARGO,
  INITIAL_CONTAINERS,
  INITIAL_MANIFESTS,
  INITIAL_DAMS,
  INITIAL_PORT_SERVICES,
  INITIAL_INVOICES,
  INITIAL_ALERTS,
  INITIAL_MASTER_BLS
} from './data/mockData';
import { ActiveTab, MENU_MODULES_V2 } from './data/menuStructure';

import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { MaritimeOperationsView } from './components/MaritimeOperationsView';
import { CargoManagementView } from './components/CargoManagementView';
import { DocumentationView } from './components/DocumentationView';
import { PortOperationsView } from './components/PortOperationsView';
import { CustomsView } from './components/CustomsView';
import { FinanceView } from './components/FinanceView';
import { ClientsView } from './components/ClientsView';
import { LogisticsView } from './components/LogisticsView';
import { ReportsView } from './components/ReportsView';
import { AlertsView } from './components/AlertsView';
import { HumanResourcesView } from './components/HumanResourcesView';
import { AdministrationView } from './components/AdministrationView';
import { ClientPortalView } from './components/ClientPortalView';
import { UserStoriesModal } from './components/UserStoriesModal';
import { NewScaleModal } from './components/NewScaleModal';
import { DisbursementModal } from './components/DisbursementModal';
import { ScaleDetailModal } from './components/ScaleDetailModal';
import { CommandPalette } from './components/CommandPalette';

const THEME_STORAGE_KEY = 'marisys_theme';

const getInitialTheme = (): ThemeMode => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'semi-light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
};

export default function App() {
  // Theme & Shell State
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [currentPort, setCurrentPort] = useState<PortId>('callao');
  const [currentRole, setCurrentRole] = useState<UserRole>('jefe_operaciones');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [activeSubSection, setActiveSubSection] = useState<string>('resumen');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Maritime Data State
  const [scales, setScales] = useState<Scale[]>(INITIAL_SCALES);
  const [vessels] = useState(INITIAL_VESSELS);
  const [cargoItems, setCargoItems] = useState<CargoItem[]>(INITIAL_CARGO);
  const [containers, setContainers] = useState<Container[]>(INITIAL_CONTAINERS);
  const [manifests, setManifests] = useState<Manifest[]>(INITIAL_MANIFESTS);
  const [damRecords, setDamRecords] = useState<DamRecord[]>(INITIAL_DAMS);
  const [portServices, setPortServices] = useState<PortService[]>(INITIAL_PORT_SERVICES);
  const [invoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [alerts, setAlerts] = useState<AlertNotification[]>(INITIAL_ALERTS);
  const [masterBLs, setMasterBLs] = useState<MasterBLDetailed[]>(INITIAL_MASTER_BLS);

  // Modals State
  const [isNewScaleModalOpen, setIsNewScaleModalOpen] = useState(false);
  const [isUserStoriesModalOpen, setIsUserStoriesModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [selectedScaleDetail, setSelectedScaleDetail] = useState<Scale | null>(null);
  const [selectedScaleDisbursement, setSelectedScaleDisbursement] = useState<Scale | null>(null);

  // Apply & persist active theme on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  // Global Cmd/Ctrl + K shortcut for Command Palette
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  // Unified Navigation Handler (14 Modules + Sub-sections)
  const handleNavigate = (tab: ActiveTab, subSection?: string) => {
    if (tab === 'historias_usuario') {
      setIsUserStoriesModalOpen(true);
      setIsMobileNavOpen(false);
      return;
    }

    setActiveTab(tab);
    if (subSection) {
      setActiveSubSection(subSection);
    } else {
      const mod = MENU_MODULES_V2.find((m) => m.id === tab);
      if (mod && mod.subOptions.length > 0) {
        setActiveSubSection(mod.subOptions[0].id);
      }
    }
    setIsMobileNavOpen(false);
  };

  // Data Handlers
  const handleAddScale = (newScale: Scale) => {
    setScales((prev) => [newScale, ...prev]);
  };

  const handleUpdateScale = (updated: Scale) => {
    setScales((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    if (selectedScaleDetail && selectedScaleDetail.id === updated.id) {
      setSelectedScaleDetail(updated);
    }
  };

  const handleUpdateCargoItem = (updated: CargoItem) => {
    setCargoItems((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleUpdateContainer = (updated: Container) => {
    setContainers((prev) => prev.map((c) => (c.number === updated.number ? updated : c)));
  };

  const handleUpdateManifest = (updated: Manifest) => {
    setManifests((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  const handleUpdateDamRecord = (updated: DamRecord) => {
    setDamRecords((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    if (updated.levante) {
      setCargoItems((prev) =>
        prev.map((c) => {
          if (c.damNumber === updated.damNumber) {
            return { ...c, damLevante: true, damLevanteDate: updated.levanteDate };
          }
          return c;
        })
      );
    }
  };

  const handleAddPortService = (newService: PortService) => {
    setPortServices((prev) => [newService, ...prev]);
  };

  const handleMarkAlertRead = (alertId: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, isRead: true } : a)));
  };

  const handleMarkAllAlertsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
  };

  const handleFinalizeDisbursement = (scaleId: string) => {
    setScales((prev) =>
      prev.map((s) => {
        if (s.id === scaleId) {
          return { ...s, disbursementStatus: 'cerrada' };
        }
        return s;
      })
    );
  };

  const handleUpdateMasterBL = (updated: MasterBLDetailed) => {
    setMasterBLs((prev) => prev.map((bl) => (bl.id === updated.id ? updated : bl)));
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    if (role === 'cliente_portal') {
      handleNavigate('portal_cliente', 'consultas');
    }
  };

  // Dynamic counts for sidebar badges
  const vesselsInPortCount = scales.filter(
    (s) => s.status === 'atracada' || s.status === 'en_operacion' || s.status === 'en_rada'
  ).length;
  const openScalesCount = scales.filter((s) => s.status !== 'zarpada' && s.status !== 'anulada').length;
  const pendingLevanteCount = damRecords.filter((d) => !d.levante).length;
  const unreadAlertsCount = alerts.filter((a) => !a.isRead).length;

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col font-sans transition-colors duration-200">
      {/* Top Header with 3-Theme Switcher */}
      <Header
        currentPort={currentPort}
        onPortChange={setCurrentPort}
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        theme={theme}
        onThemeChange={setTheme}
        alerts={alerts}
        onOpenNewScaleModal={() => setIsNewScaleModalOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenUserStoriesModal={() => setIsUserStoriesModalOpen(true)}
        onMarkAlertRead={handleMarkAlertRead}
        isMobileNavOpen={isMobileNavOpen}
        onToggleMobileNav={() => setIsMobileNavOpen((prev) => !prev)}
      />

      {/* Main Layout Area: Sidebar Navigation + Main Viewport */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation (14 Modules v2.0 + Mobile Drawer) */}
        <Navigation
          activeTab={activeTab}
          activeSubSection={activeSubSection}
          onNavigate={handleNavigate}
          vesselsInPortCount={vesselsInPortCount}
          openScalesCount={openScalesCount}
          pendingLevanteCount={pendingLevanteCount}
          unreadAlertsCount={unreadAlertsCount}
          isMobileOpen={isMobileNavOpen}
          onCloseMobile={() => setIsMobileNavOpen(false)}
        />

        {/* Central Viewport */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-[1520px] mx-auto w-full">
          {activeTab === 'dashboard' && (
            <DashboardView
              currentPort={currentPort}
              scales={scales}
              vessels={vessels}
              cargoItems={cargoItems}
              damRecords={damRecords}
              alerts={alerts}
              activeSubSection={activeSubSection}
              onSelectScale={(scale) => setSelectedScaleDetail(scale)}
              onNavigateToTab={handleNavigate}
              onOpenNewScaleModal={() => setIsNewScaleModalOpen(true)}
            />
          )}

          {activeTab === 'operaciones' && (
            <MaritimeOperationsView
              currentPort={currentPort}
              scales={scales}
              vessels={vessels}
              activeSubSection={activeSubSection}
              onSelectScale={(scale) => setSelectedScaleDetail(scale)}
              onOpenNewScaleModal={() => setIsNewScaleModalOpen(true)}
              onUpdateScale={handleUpdateScale}
            />
          )}

          {activeTab === 'carga' && (
            <CargoManagementView
              cargoItems={cargoItems}
              containers={containers}
              scales={scales}
              activeSubSection={activeSubSection}
              onUpdateCargoItem={handleUpdateCargoItem}
              onUpdateContainer={handleUpdateContainer}
            />
          )}

          {activeTab === 'documentacion' && (
            <DocumentationView
              manifests={manifests}
              cargoItems={cargoItems}
              scales={scales}
              masterBLs={masterBLs}
              containers={containers}
              activeSubSection={activeSubSection}
              onUpdateManifest={handleUpdateManifest}
              onUpdateMasterBL={handleUpdateMasterBL}
            />
          )}

          {activeTab === 'portuarias' && (
            <PortOperationsView
              currentPort={currentPort}
              scales={scales}
              portServices={portServices}
              activeSubSection={activeSubSection}
              onAddPortService={handleAddPortService}
            />
          )}

          {activeTab === 'clientes' && (
            <ClientsView activeSubSection={activeSubSection} />
          )}

          {activeTab === 'logistica' && (
            <LogisticsView activeSubSection={activeSubSection} />
          )}

          {activeTab === 'aduanas' && (
            <CustomsView
              damRecords={damRecords}
              activeSubSection={activeSubSection}
              onUpdateDamRecord={handleUpdateDamRecord}
            />
          )}

          {activeTab === 'finanzas' && (
            <FinanceView
              invoices={invoices}
              scales={scales}
              portServices={portServices}
              activeSubSection={activeSubSection}
              onOpenDisbursementModal={(scale) => setSelectedScaleDisbursement(scale)}
            />
          )}

          {activeTab === 'reportes' && (
            <ReportsView
              scales={scales}
              activeSubSection={activeSubSection}
            />
          )}

          {activeTab === 'alertas' && (
            <AlertsView
              alerts={alerts}
              activeSubSection={activeSubSection}
              onMarkAlertRead={handleMarkAlertRead}
              onMarkAllRead={handleMarkAllAlertsRead}
            />
          )}

          {activeTab === 'rrhh' && (
            <HumanResourcesView
              scales={scales}
              activeSubSection={activeSubSection}
            />
          )}

          {activeTab === 'administracion' && (
            <AdministrationView activeSubSection={activeSubSection} />
          )}

          {activeTab === 'portal_cliente' && (
            <ClientPortalView
              cargoItems={cargoItems}
              invoices={invoices}
              activeSubSection={activeSubSection}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      <NewScaleModal
        isOpen={isNewScaleModalOpen}
        onClose={() => setIsNewScaleModalOpen(false)}
        vessels={vessels}
        onAddScale={handleAddScale}
      />

      <UserStoriesModal
        isOpen={isUserStoriesModalOpen}
        onClose={() => setIsUserStoriesModalOpen(false)}
      />

      <DisbursementModal
        scale={selectedScaleDisbursement}
        portServices={portServices}
        onClose={() => setSelectedScaleDisbursement(null)}
        onFinalizeDisbursement={handleFinalizeDisbursement}
      />

      <ScaleDetailModal
        scale={selectedScaleDetail}
        cargoItems={cargoItems}
        portServices={portServices}
        onClose={() => setSelectedScaleDetail(null)}
        onOpenDisbursement={(scale) => setSelectedScaleDisbursement(scale)}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        scales={scales}
        cargoItems={cargoItems}
        containers={containers}
        damRecords={damRecords}
        onSelectScale={(scale) => setSelectedScaleDetail(scale)}
        onSelectUserStory={() => setIsUserStoriesModalOpen(true)}
        onNavigateToTab={handleNavigate}
      />
    </div>
  );
}
