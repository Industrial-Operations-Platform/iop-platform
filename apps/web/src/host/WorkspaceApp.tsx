import { hitlisteEquipmentInterpreter } from "../features/analysis/adapters/hitliste/sit-designation";
import type {AssetDomainApplication} from "../features/assets-domain/application/domain";
import {AssetDomainWorkspace} from "../features/assets-domain/adapters/react/AssetDomainWorkspace";
import type {OperationalOverviewApplication} from "../features/operational-overview/application/overview";
import type {Target as OverviewTarget} from "../features/operational-overview/domain/models";
import {GlobalSearch} from "../features/operational-overview/adapters/react/GlobalSearch";
import {AreaOverview} from "../features/operational-overview/adapters/react/AreaOverview";
import type {FormalHandoverApplication} from "../features/shift-handover/application/formal-records";
import {FormalHandoverWorkspace} from "../features/shift-handover/adapters/react/FormalHandoverWorkspace";
import type {ImprovementApplication} from "../features/improvement-tracking/application/improvement";
import {ImprovementWorkspace} from "../features/improvement-tracking/adapters/react/ImprovementWorkspace";
import type {LocatorApplication} from "../features/asset-locator/application/locator";
import {LocatorWorkspace} from "../features/asset-locator/adapters/react/LocatorWorkspace";
import type {ConnectionsApplication} from "../features/integrations/application/connections";
import {ConnectionsWorkspace} from "../features/integrations/adapters/react/ConnectionsWorkspace";
import { HandoverPeople } from "./HandoverPeople";
import { LandingPage } from "./LandingPage";
import { InformationNotices } from "../features/shift-handover/adapters/react/InformationNotices";
import { StartPersonalProfile } from "./StartPersonalProfile";
import { EntryNotifications } from "../features/shift-handover/application/notifications";
import { MaintenanceWorkspace } from "../features/maintenance/adapters/react/MaintenanceWorkspace";
import { AssetsWorkspace } from "../features/assets/adapters/react/AssetsWorkspace";
import type { MaintenanceApplication } from "../features/maintenance/application/maintenance";
import { maintenanceDraftFromReport } from "../features/maintenance/application/maintenance";
import type { AssetsApplication } from "../features/assets/application/assets";
import { AnalyticalEvidence } from "../features/analysis/adapters/react/AnalyticalEvidence";
import { BrowserNotificationCheckpoint } from "../features/shift-handover/adapters/browser/notification-checkpoint";
import { ActivityNotifications } from "./ActivityNotifications";
import { MaintenanceNotifications } from "../features/maintenance/application/notifications";
import { BrowserAssignmentCheckpoint } from "../features/maintenance/adapters/browser/assignment-checkpoint";
import { MaintenanceAssignments } from "../features/maintenance/adapters/react/MaintenanceAssignments";
import { MaintenanceEntryDetail } from "./MaintenanceEntryDetail";
import { EntrySummaryCards } from "../features/shift-handover/adapters/react/EntrySummaryCards";
import type { RecordData } from "../features/maintenance/domain/models";
import { WorkforceToday } from "../features/workforce/adapters/react/WorkforceToday";
import { WorkforceWorkspace } from "../features/workforce/adapters/react/WorkforceWorkspace";
import type { WorkforceApplication } from "../features/workforce/application/workforce";
import { EditNameDialog } from "../features/access/adapters/react/EditNameDialog";
import { LanguageControl } from "../localization/LanguageControl";
import { language, subscribeLanguage, t } from "../localization/i18n";
import { PlatformMark } from "../design/components/PlatformMark";
import type { HandoverApplication } from "../features/shift-handover/application/handover";
import { HandoverWorkspace } from "../features/shift-handover/adapters/react/HandoverWorkspace";
import type { JournalView } from "../features/shift-handover/adapters/react/HandoverViewNavigation";
import { HandoverHighlights } from "../features/shift-handover/adapters/react/HandoverHighlights";
import { lazy, Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Alert,
  AppShell,
  SideNavigation,
  Button,
  Field,
  IdentityRoot,
  Panel,
  Select,
} from "../design/components";
import { AnalysisWorkspace } from "../features/analysis/application/workspace";
import { StartOverview } from "../features/analysis/adapters/react/StartOverview";
import type { SessionContext } from "../features/access/domain/access";
import { profileLabels, type Profile } from "../features/access/domain/access";
import type { AccessApplication } from "../features/access/application/access";
import { LoginPanel } from "../features/access/adapters/react/LoginPanel";
import { UserAdministration } from "../features/access/adapters/react/UserAdministration";
import "../features/access/adapters/react/access.css";
import {
  AdministrationOverview,
  type AdministrationTool,
} from "./AdministrationOverview";
import { ProfileViewControl } from "./ProfileViewControl";
import { AccountControl } from "./AccountControl";
import { AnalysisLoadBoundary } from "./AnalysisLoadBoundary";
import { analysisLocationRenderer } from './AnalysisLocationPanel';
import { locatorSourceEquipment } from './locator-source-equipment';

const ReportWorkspace = lazy(() =>
  import("../features/analysis/adapters/react/Workspace").then((module) => ({
    default: module.ReportWorkspace,
  })),
);
export function WorkspaceApp({
  application,
  access,
  handover,
  workforce,
  maintenance,
  assets,
  connections,
  formalHandover,
  improvements,
  locator,
  overview,
  assetDomain,
}: {
  application: AnalysisWorkspace;
  access?: AccessApplication;
  handover?: HandoverApplication;
  workforce?: WorkforceApplication;
  maintenance?: MaintenanceApplication;
  assets?: AssetsApplication;
  connections?: ConnectionsApplication;
  formalHandover?: FormalHandoverApplication;
  improvements?: ImprovementApplication;
  locator?: LocatorApplication;
  overview?: OperationalOverviewApplication;
  assetDomain?: AssetDomainApplication;
}) {
  const currentLanguage = useSyncExternalStore(subscribeLanguage, language);
  const [navigationCollapsed, setNavigationCollapsed] = useState(false);
  useEffect(() => {
    document.documentElement.lang = currentLanguage;
  }, [currentLanguage]);
  const [page, setPage] = useState<
    | "start"
    | "analysis"
    | "administration"
    | "users"
    | "handover"
    | "workforce"
    | "maintenance"
    | "assets"
    | "integrations"
    | "formal-handover"
    | "improvements"
    | "locator"
    | "area-overview"
    | "asset-domain"
  >("start");
  const [domainAsset,setDomainAsset] = useState("");
  const [domainVisit,setDomainVisit] = useState(0);
  const [overviewLocation,setOverviewLocation] = useState("");
  const [overviewVisit,setOverviewVisit] = useState(0);
  const [formalRecord,setFormalRecord] = useState("");
  const [formalVisit,setFormalVisit] = useState(0);
  const [locatorAsset, setLocatorAsset] = useState("");
  const [locatorVisit, setLocatorVisit] = useState(0);
  const [retainedLocatorSession, setRetainedLocatorSession] = useState('');
  const [handoverInitialView, setHandoverInitialView] = useState<JournalView>("meeting");
  const [maintenanceVisit, setMaintenanceVisit] = useState(0);
  const [assetVisit, setAssetVisit] = useState(0);
  const [maintenanceRecord, setMaintenanceRecord] = useState("");
  const [maintenanceMine, setMaintenanceMine] = useState(false);
  const [maintenanceDraft, setMaintenanceDraft] =
    useState<Partial<RecordData>>();
  const [assetRecord, setAssetRecord] = useState("");
  const [analyticalSource, setAnalyticalSource] = useState("");
  const [workforceVisit, setWorkforceVisit] = useState(0);
  const [editingName, setEditingName] = useState(false);
  const [accessPending, setAccessPending] = useState(false);
  const [handoverVisit, setHandoverVisit] = useState(0);
  const [handoverEntry, setHandoverEntry] = useState("");
  const [handoverHighlights, setHandoverHighlights] = useState(false);
  const [departmentId, setDepartmentId] = useState("");
  const [assignedDepartmentId, setAssignedDepartmentId] = useState<string>();

  const [handoverAttention, setHandoverAttention] = useState(false);
  const [handoverPending, setHandoverPending] = useState(false);
  const [preview, setPreview] = useState<{
    userId: string;
    profile: Profile;
  } | null>(null);
  const [administrationTool, setAdministrationTool] =
    useState<AdministrationTool>("imports");
  const [context, setContext] = useState<SessionContext | null>(null),
    [error, setError] = useState<unknown>(),
    [pending, setPending] = useState(false),
    [connectionAttempt, setConnectionAttempt] = useState(0);
  const analysis = useMemo(
    () => new AnalysisWorkspace(application.gateway, undefined, hitlisteEquipmentInterpreter(context?.scope), application.savedSearches),
    [application, context, preview?.profile],
  );
  // Each new authenticated session starts with its destinations visible.
  useEffect(() => { setNavigationCollapsed(false); }, [context?.user?.id, context?.mustChangePassword]);
  useEffect(() => { setAssignedDepartmentId(undefined); setDepartmentId(""); }, [context?.user?.id]);
  useEffect(() => {
    let active = true;
    setPending(true);
    setError(undefined);
    void (access ? access.context() : application.open())
      .then((c) => {
        if (active) setContext(c);
      })
      .catch((e) => {
        if (active) setError(e);
      })
      .finally(() => {
        if (active) setPending(false);
      });
    return () => {
      active = false;
    };
  }, [application, access, connectionAttempt]);
  const choose = async (id: string) => {
    setPage("start");
    setPreview(null);
    setPending(true);
    setError(undefined);
    setContext((c) => (c ? { ...c, user: null } : c));
    try {
      setContext(await application.gateway.chooseUser(id));
    } catch (e) {
      setError(e);
    } finally {
      setPending(false);
    }
  };
  const updateSession = (next: SessionContext) => {
    setContext(next);
    setError(undefined);
    if (!next.user || next.mustChangePassword) {
      setPage("start");
      setPreview(null);
    }
  };
  const refreshSession = async () => {
    if (access) updateSession(await access.context());
  };
  const signedIn = context?.user && !context.mustChangePassword;
  const equipmentLookup = useMemo(
    () =>
      handover
        ? (selection: Parameters<HandoverApplication["equipment"]>[0]) =>
            handover.equipment(selection)
        : undefined,
    [handover],
  );
  const maintenanceNotifications = useMemo(() => {
    if (
      !maintenance ||
      !context?.user ||
      !context.scope ||
      context.mustChangePassword
    )
      return null;
    return new MaintenanceNotifications(
      maintenance,
      new BrowserAssignmentCheckpoint(
        context.scope.organizationId,
        context.scope.siteId,
        context.user.id,
      ),
    );
  }, [
    maintenance,
    context?.user?.id,
    context?.scope?.organizationId,
    context?.scope?.siteId,
    context?.mustChangePassword,
  ]);
  const notifications = useMemo(() => {
    if (
      !handover ||
      !context?.user ||
      !context.scope ||
      context.mustChangePassword
    )
      return null;
    return new EntryNotifications(
      handover,
      new BrowserNotificationCheckpoint(
        context.scope.organizationId,
        context.scope.siteId,
        context.user.id,
      ),
    );
  }, [
    handover,
    context?.user?.id,
    context?.scope?.organizationId,
    context?.scope?.siteId,
    context?.mustChangePassword,
  ]);

  useEffect(() => handover?.subscribeViewed?.((entry) => {
    notifications?.markRead(entry.id, entry.updatedAt);
  }), [handover, notifications]);
  useEffect(() => maintenance?.subscribeViewed?.((record) => {
    maintenanceNotifications?.markRead(record.id, record.revision);
  }), [maintenance, maintenanceNotifications]);

  const canViewProfiles =
    !!signedIn && context.user?.profile === "administrator" &&
    !!(context.canImport || context.canAdminister);
  const previewProfile =
    canViewProfiles && preview?.userId === context?.user?.id
      ? preview?.profile
      : undefined;
  const administration = canViewProfiles && !previewProfile;
  const effectiveProfile = previewProfile ?? context?.user?.profile;
  const canConfigure = !!signedIn && context?.user?.profile === "administrator" && effectiveProfile === "administrator";
  const canUseOperations =
    !!signedIn &&
    ["administrator", "team-leader", "task-force"].includes(context?.user?.profile ?? "") &&
    ["administrator", "team-leader", "task-force"].includes(
      effectiveProfile ?? "",
    );
  const locatorSession = JSON.stringify([context?.user?.id, context?.scope, effectiveProfile]);
  useEffect(() => {
    if (page === 'locator' && canUseOperations) setRetainedLocatorSession(locatorSession);
    else if (!canUseOperations || retainedLocatorSession !== locatorSession) setRetainedLocatorSession('');
  }, [page, canUseOperations, locatorSession, retainedLocatorSession]);
  const canManageAssets = !!signedIn && context?.user?.profile === "administrator" && effectiveProfile === "administrator";
  const canOpenAsset = canManageAssets ? !!assets : canUseOperations && !!locator;
  const renderAnalysisLocation = useMemo(() => locator && canUseOperations ? analysisLocationRenderer(locator) : undefined, [locator, canUseOperations]);
  const reportedEquipment = useMemo(() => assets && locator && canManageAssets
    ? (search: string) => locatorSourceEquipment(assets, locator, search) : undefined, [assets, locator, canManageAssets]);
  const openAsset = (id: string) => {
    window.scrollTo(0, 0);
    if (canManageAssets && assets) {
      setAssetRecord(id);
      setAssetVisit(v => v + 1);
      setPage("assets");
    } else if (canUseOperations && locator) {
      setLocatorAsset(id);
      setLocatorVisit(v => v + 1);
      setPage("locator");
    }
  };
  const openMaintenance = (id: string) => {
    setMaintenanceDraft(undefined);
    setMaintenanceRecord(id);
    setMaintenanceMine(!id);
    setMaintenanceVisit((value) => value + 1);
    setPage("maintenance");
  };
  const canReadAnalytics =
    context?.canReadAnalytics !== false && effectiveProfile !== "technician";
  const showUserAdministration =
    administration && context?.canAdminister && !!access;
  const selectProfile = (profile: Profile) => {
    setPreview(
      profile === "administrator" || !context?.user
        ? null
        : { userId: context.user.id, profile },
    );
    setHandoverEntry("");
    setHandoverHighlights(false);
    setHandoverPending(false);
    setHandoverAttention(false);
    setPage("start");
  };
  const openTool = (tool: AdministrationTool) => {
    setAdministrationTool(tool);
    setPage("administration");
  };
  const openInformation = (id: string) => {
    setHandoverInitialView("meeting");
    setHandoverEntry(id); setHandoverVisit((visit) => visit + 1);
    setHandoverHighlights(false); setHandoverPending(false); setHandoverAttention(false);
    setPage("handover");
  };
  const openHandoverView = (view: JournalView) => {
    setHandoverInitialView(view);
    setHandoverEntry("");
    setHandoverHighlights(false);
    setHandoverPending(false);
    setHandoverAttention(false);
    setHandoverVisit((visit) => visit + 1);
    setPage("handover");
  };
  const openHandoverHome = () => openHandoverView("meeting");
  const openShiftRecords = () => {
    if (!canUseOperations || !formalHandover) return;
    setFormalRecord("");
    setFormalVisit(v => v + 1);
    setPage("formal-handover");
  };
  const signOut = () => {
    if (!access) return;
    setPending(true);
    void access
      .logout()
      .then(updateSession)
      .catch(setError)
      .finally(() => setPending(false));
  };
  const navigateOverview = (target:OverviewTarget) => {
    window.scrollTo(0,0);
    if(target.source === 'assets')openAsset(target.id);
    else if(target.source === 'handover')openInformation(target.id);
    else if(target.source === 'maintenance')openMaintenance(target.id);
    else if(target.source === 'shift'){setFormalRecord(target.id);setFormalVisit(v=>v+1);setPage('formal-handover');}
    else if(target.source === 'analytics'){setAnalyticalSource('');setPage('analysis');}
    else {setOverviewLocation(target.locationId||target.id);setOverviewVisit(v=>v+1);setPage('area-overview');}
  };
  if (access && !signedIn) {
    const accessError = !!error && (
      <Alert>
        {error instanceof Error ? error.message : t("The operation failed.")}
      </Alert>
    );
    if (context?.mustChangePassword) {
      return (
        <IdentityRoot>
          <main className="access-entry">
            <div className="access-language">
              <LanguageControl />
            </div>
            {accessError}
            <LoginPanel
              application={access}
              changeRequired
              onSession={updateSession}
            />
            {context.user && (
              <Button
                variant="secondary"
                className="iop-sign-out"
                aria-label={t("Sign out")}
                title={t("Sign out")}
                onClick={signOut}
                disabled={pending}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h12" />
                </svg>
                <span>{t("Sign out")}</span>
              </Button>
            )}
          </main>
        </IdentityRoot>
      );
    }
    return (
      <LandingPage busy={accessPending}>
        {context && accessError}
        {context?.authentication === "password" ? (
          <LoginPanel
            application={access}
            changeRequired={false}
            headingLevel="h2"
            onSession={updateSession}
            onPendingChange={setAccessPending}
          />
        ) : context?.enabled ? (
          <Panel className="access-login">
            <h2>{t("Open the demo workspace")}</h2>
            <p>{t("Use the configured demo user selector.")}</p>
            <Field>
              {t("User")}
              <Select
                aria-label={t("Demo user")}
                value=""
                disabled={pending}
                onChange={(event) => void choose(event.target.value)}
              >
                <option value="" disabled>{t("Select a user ")}</option>
                {context.users.map((user) => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </Select>
            </Field>
          </Panel>
        ) : (
          <Panel className="access-login" aria-busy={pending}>
            <h2>{t("Sign in to IOP")}</h2>
            <p role="status">{t("Connection unavailable. Reconnect to the local API and try again.")}</p>
            <Button
              disabled={pending}
              onClick={() => setConnectionAttempt((n) => n + 1)}
            >
              {pending ? t("Connecting…") : t("Retry connection")}
            </Button>
          </Panel>
        )}
      </LandingPage>
    );
  }
  return (
    <AppShell
      className="analysis-app"
      navigationCollapsed={navigationCollapsed}
      onToggleNavigation={() => setNavigationCollapsed(collapsed => !collapsed)}
      mainId="analysis-main"
      skipLabel={t("Skip to workspace")}
      header={
        <>
          {overview && signedIn && <GlobalSearch application={overview} onNavigate={navigateOverview} sessionKey={`${context.user?.id}:${effectiveProfile}`}/>}
          {(notifications || maintenanceNotifications) && (
            <ActivityNotifications
              key={`${context?.scope?.organizationId}:${context?.scope?.siteId}:${context?.user?.id}`}
              handover={notifications}
              maintenance={maintenanceNotifications}
              openMaintenance={openMaintenance}
              timeZone={context?.scope?.siteTimeZone ?? "UTC"}
              openEntry={(id) => {
                setHandoverEntry(id);
                setHandoverVisit((visit) => visit + 1);
                setHandoverHighlights(false);
                setHandoverPending(false);
                setHandoverAttention(false);
                setPage("handover");
              }}
            />
          )}
          {context?.authentication === "password" && context.user ? (
            <AccountControl
              key={context.user.id}
              name={context.user.name}
              profile={context.user.profile ?? "technician"}
              pending={pending}
              edit={access ? () => setEditingName(true) : undefined}
              signOut={access ? signOut : undefined}
              preview={
                canViewProfiles
                  ? {
                      profile: previewProfile ?? "administrator",
                      onChange: selectProfile,
                    }
                  : undefined
              }
            />
          ) : (
            <Field layout="inline">
              {t("User")}{" "}
              <Select
                aria-label={t("Demo user")}
                value={context?.user?.id ?? ""}
                disabled={pending}
                onChange={(e) => void choose(e.target.value)}
              >
                <option value="" disabled>
                  {t("Select a user ")}
                </option>
                {context?.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          {context?.authentication !== "password" && (
            <>
              {canViewProfiles && (
                <ProfileViewControl
                  profile={previewProfile ?? "administrator"}
                  onChange={selectProfile}
                />
              )}
              <LanguageControl />
            </>
          )}
        </>
      }
      brandAction={{
        label: t("IOP · Go to Start"),
        onClick: () => setPage("start"),
      }}
      brand={
        <>
          <PlatformMark />
          <span className="iop-brand-copy">
            <span>{t("Industrial Operations Platform")}</span>
          </span>
        </>
      }
      navigation={
        <SideNavigation
          selected={page === "formal-handover" ? "handover" : page}
          onSelect={(next) => {
            if (next === "handover") openHandoverHome();
            else {
              if (next === "workforce") setWorkforceVisit((v) => v + 1);
              if (next === "maintenance") {
                setMaintenanceDraft(undefined);
                setMaintenanceMine(false);
                setMaintenanceRecord("");
                setMaintenanceVisit((v) => v + 1);
              }
              if (next === "area-overview") {setOverviewLocation("");setOverviewVisit(v=>v+1);}
              if (next === "asset-domain") {setDomainAsset("");setDomainVisit(v=>v+1);}
              if (next === "assets") {
                setAssetRecord("");
                setAssetVisit((v) => v + 1);
              }
              if (next === "analysis") setAnalyticalSource("");
              setPage(next);
            }
          }}
          items={[
            {
              id: "start",
              label: administration ? t("Administration") : t("Start"),
            },
            ...(administration && context?.canImport
              ? [
                  {
                    id: "administration" as const,
                    label: t("Data administration"),
                  },
                ]
              : []),
            ...(canReadAnalytics
              ? [{ id: "analysis" as const, label: t("Data analysis") }]
              : []),
            ...(workforce && signedIn
              ? [{ id: "workforce" as const, label: t("Workforce & shifts") }]
              : []),
            ...(handover && signedIn
              ? [{ id: "handover" as const, label: t("Shift Handover") }]
              : []),
            ...(maintenance && signedIn && effectiveProfile !== "technician"
              ? [{ id: "maintenance" as const, label: t("Maintenance") }]
              : []),
            ...(overview && signedIn
              ? [{id: "area-overview" as const,label:t("Area overview")}]
              : []),
            ...(assets && canManageAssets
              ? [{ id: "assets" as const, label: t("Assets") }]
              : []),
            ...(assetDomain && canConfigure
              ? [{id:"asset-domain" as const,label:t("Asset management")}]
              : []),
            ...(improvements && canUseOperations
              ? [{id: "improvements" as const, label: t("Improvements")}]
              : []),
            ...(locator && canUseOperations
              ? [{id: "locator" as const, label: t("Asset Locator")}]
              : []),
            ...(connections && canConfigure
              ? [{id: "integrations" as const, label: t("Integrations")}]
              : []),
            ...(showUserAdministration
              ? [{ id: "users" as const, label: t("Users & profiles") }]
              : []),
          ]}
        />
      }
    >
      {editingName && context?.user && access && (
        <EditNameDialog
          name={context.user.name}
          save={async (name) => {
            await access.rename(context.user!.id, name);
            await refreshSession();
          }}
          close={() => setEditingName(false)}
        />
      )}
      {error ? (
        <Alert>
          {error instanceof Error ? error.message : t("The operation failed.")}
        </Alert>
      ) : null}
      {previewProfile && (
        <Panel aria-label={t("Profile preview")}>
          <p>
            {t("Viewing as ")}
            {t(profileLabels[previewProfile])}
            {t(
              " · Layout preview. Your account, data access and permissions remain unchanged. ",
            )}
          </p>
          <Button
            variant="secondary"
            onClick={() => selectProfile("administrator")}
          >
            {t("Return to administration ")}
          </Button>
        </Panel>
      )}
      {locator && canUseOperations && (page === "locator" || retainedLocatorSession === locatorSession) && (
        <div hidden={page !== "locator"}>
          <LocatorWorkspace key={locatorSession} application={locator} active={page === "locator"} profile={effectiveProfile}
            initialAssetId={locatorAsset} homeVisit={locatorVisit} readOnly={!canManageAssets}
            reportedEquipment={reportedEquipment}
            onAsset={canManageAssets ? openAsset : undefined} onCreateAsset={canManageAssets && assets ? () => openAsset("") : undefined}
            registerAsset={canManageAssets && assets ? async input => {
              const prepared = await assets.prepareRegistration(input);
              return { asset: { id: prepared.asset.id, ...prepared.asset.content }, request: prepared.request };
            } : undefined}
            onProblem={(kind,id) => kind === "maintenance" ? openMaintenance(id) : openInformation(id)}/>
        </div>
      )}
      {page === "asset-domain" && assetDomain && canConfigure ? (
        <AssetDomainWorkspace application={assetDomain} timeZone={context.scope?.siteTimeZone??"UTC"} initialAssetId={domainAsset} homeVisit={domainVisit}
          onOpenAsset={openAsset}/>
      ) : page === "area-overview" && overview && signedIn ? (
        <AreaOverview application={overview} onNavigate={navigateOverview} initialLocationId={overviewLocation} homeVisit={overviewVisit}/>
      ) : page === "formal-handover" && formalHandover && canUseOperations ? (
        <FormalHandoverWorkspace application={formalHandover} departmentId={departmentId} initialRecordId={formalRecord} homeVisit={formalVisit} onEntry={openInformation}
          onHome={openHandoverHome} onJournalView={handover ? openHandoverView : undefined} dailyOverview={effectiveProfile === "team-leader"}/>
      ) : page === "improvements" && improvements && canUseOperations ? (
        <ImprovementWorkspace application={improvements} timeZone={context.scope?.siteTimeZone ?? "UTC"}
          onOpenAsset={canOpenAsset ? openAsset : undefined} onOpenIssue={openInformation}/>
      ) : page === "locator" ? null : page === "integrations" && connections && canConfigure ? (
        <ConnectionsWorkspace application={connections} canManage={canConfigure} timeZone={context.scope?.siteTimeZone ?? "UTC"}/>
      ) : page === "maintenance" && maintenance && signedIn ? (
        <MaintenanceWorkspace
          key={`${context.user?.id}:${effectiveProfile}`}
          application={maintenance}
          profile={effectiveProfile}
          timeZone={context.scope?.siteTimeZone ?? "UTC"}
          homeVisit={maintenanceVisit}
          initialRecordId={maintenanceRecord}
          initialMyWork={maintenanceMine}
          initialDraft={maintenanceDraft}
          onDraftConsumed={() => setMaintenanceDraft(undefined)}
          lookupEquipment={equipmentLookup}
          renderReportCards={(entries, open) => (
            <EntrySummaryCards
              entries={entries}
              preview="original"
              expanded
              personal
              open={open}
            />
          )}
          renderReport={
            handover
              ? (id, back) => (
                  <MaintenanceEntryDetail
                    application={handover}
                    id={id}
                    back={back}
                  />
                )
              : undefined
          }
          onOpenAsset={
            canOpenAsset ? openAsset : undefined
          }
          assetActionLabel={canManageAssets ? "Open asset record" : "Locate asset"}
        />
      ) : page === "assets" && assets && canManageAssets ? (
        <AssetsWorkspace
          key={`${context.user?.id}:${effectiveProfile}`}
          application={assets}
          profile={effectiveProfile}
          timeZone={context.scope?.siteTimeZone ?? "UTC"}
          homeVisit={assetVisit}
          initialAssetId={assetRecord}
          onManageModel={assetDomain && canConfigure ? id=>{setDomainAsset(id);setDomainVisit(v=>v+1);setPage("asset-domain");}:undefined}
          onOpenSource={(kind, id) => {
            window.scrollTo(0, 0);
            if (kind === "maintenance") {
              openMaintenance(id);
            } else if (kind === "handover") {
              setHandoverEntry(id);
              setHandoverVisit((v) => v + 1);
              setHandoverHighlights(false);
              setHandoverPending(false);
              setHandoverAttention(false);
              setPage("handover");
            } else if (canReadAnalytics) {
              setAnalyticalSource(id);
              setPage("analysis");
            }
          }}
        />
      ) : page === "analysis" && analyticalSource && canReadAnalytics ? (
        <AnalyticalEvidence
          key={`${context?.user?.id}:${analyticalSource}`}
          application={analysis}
          sourceId={analyticalSource}
          onHome={() => setAnalyticalSource("")}
          onBack={() => {
            window.scrollTo(0, 0);
            setPage("assets");
          }}
        />
      ) : page === "workforce" && workforce && signedIn ? (
        <WorkforceWorkspace
          key={`${context.user?.id}:${effectiveProfile}`}
          application={workforce}
          homeVisit={workforceVisit}
          profile={effectiveProfile}
          timeZone={context.scope?.siteTimeZone ?? "Europe/Zurich"}
        />
      ) : page === "start" && administration ? (
        <AdministrationOverview
          personal={signedIn && (workforce || handover) ? (
            <>
            {workforce && (
            <div className="analysis-start-personal">
              <StartPersonalProfile
                name={context.user!.name}
                profileLabel={profileLabels.administrator}
                workforce={workforce}
                handover={handover}
                onDepartment={setAssignedDepartmentId}
              />
              {handover && <InformationNotices application={handover} open={openInformation} />}
              <WorkforceToday
                application={workforce}
                timeZone={context.scope?.siteTimeZone ?? "UTC"}
                open={() => setPage("workforce")}
                relatedWork={maintenance ? (period) => (
                  <MaintenanceAssignments
                    application={maintenance}
                    open={openMaintenance}
                    period={period}
                    embedded
                  />
                ) : undefined}
              />
            </div>
            )}
            {!workforce && handover && <InformationNotices application={handover} open={openInformation} />}
            </>
          ) : undefined}
          canImport={!!context?.canImport}
          canAdminister={!!showUserAdministration}
          access={access}
          analysis={analysis}
          timeZone={context.scope?.siteTimeZone ?? "UTC"}
        />
      ) : page === "users" && showUserAdministration && access ? (
        <UserAdministration
          key={context.user?.id}
          application={access}
          onChanged={refreshSession}
        />
      ) : page === "handover" && handover && signedIn ? (
        <HandoverWorkspace
          key={`${context.user?.id}:${handoverVisit}`}
          onHome={openHandoverHome}
          onPeople={() => setPage("workforce")}
          renderPeople={workforce ? (date) => <HandoverPeople application={workforce} date={date} open={() => setPage("workforce")} /> : undefined}
          onOpenMaintenance={openMaintenance}
          application={handover}
          dailyOverview={effectiveProfile === "team-leader"}
          initialEntry={handoverEntry}
          initialView={handoverInitialView}
          onShiftRecords={formalHandover && canUseOperations ? openShiftRecords : undefined}
          initialHighlights={handoverHighlights}
          initialPending={handoverPending}
          initialAttention={handoverAttention}
          departmentId={departmentId}
          onDepartmentChange={setDepartmentId}
          onEntryOpened={() => {
            setHandoverEntry("");
            setHandoverHighlights(false);
            setHandoverPending(false);
            setHandoverAttention(false);
          }}
          onMaintenance={
            maintenance
              ? (entry) => {
                  setMaintenanceDraft(maintenanceDraftFromReport(entry));
                  setMaintenanceMine(false);
                  setMaintenanceRecord("");
                  setMaintenanceVisit((value) => value + 1);
                  setPage("maintenance");
                }
              : undefined
          }
        />
      ) : (page === "start" || (page === "analysis" && !canReadAnalytics)) &&
        context?.enabled &&
        !error ? (
        <StartOverview
          key={`${context.user?.id ?? "no-user"}:${JSON.stringify(context.scope)}`}
          application={analysis}
          context={context}
          profileLabel={
            previewProfile
              ? profileLabels[previewProfile]
              : context.user?.profile
                ? profileLabels[context.user.profile as Profile]
                : undefined
          }
          canReadAnalytics={canReadAnalytics}
          authenticated={context.authentication === "password"}
          information={signedIn && handover ? <InformationNotices application={handover} open={openInformation} /> : undefined}
          personalProfile={signedIn && workforce ? (
            <StartPersonalProfile name={context.user!.name}
              profileLabel={profileLabels[effectiveProfile as Profile] ?? "Profile"}
              workforce={workforce} handover={handover} onDepartment={setAssignedDepartmentId} />
          ) : undefined}
          workforce={
            workforce && signedIn ? (
              <WorkforceToday
                application={workforce}
                timeZone={context.scope?.siteTimeZone ?? "Europe/Zurich"}
                open={() => setPage("workforce")}
                relatedWork={maintenance ? (period) => (
                  <MaintenanceAssignments
                    application={maintenance}
                    open={openMaintenance}
                    period={period}
                    embedded
                  />
                ) : undefined}
              />
            ) : undefined
          }
          maintenance={
            maintenance && signedIn && !workforce ? (
              <MaintenanceAssignments
                application={maintenance}
                open={openMaintenance}
              />
            ) : undefined
          }
          operational={
            handover && signedIn ? (
              <HandoverHighlights
                key={context.user?.id}
                application={handover}
                assignedDepartmentId={assignedDepartmentId}
                departmentReady={!workforce || assignedDepartmentId !== undefined}
                departmentId={departmentId}
                onDepartmentChange={setDepartmentId}
                open={(id, collection, selectedDepartment) => {
                  if (selectedDepartment !== undefined) setDepartmentId(selectedDepartment);
                  setHandoverAttention(collection === "attention");
                  setHandoverPending(collection === "pending");
                  setHandoverEntry(id ?? "");
                  setHandoverHighlights(collection === "highlights");
                  setPage("handover");
                }}
              />
            ) : undefined
          }
          openAnalysis={() => setPage("analysis")}
        />
      ) : context?.user && canReadAnalytics ? (
        <AnalysisLoadBoundary>
          <Suspense fallback={<Panel><p role="status">{t("Loading analysis workspace…")}</p></Panel>}>
            <ReportWorkspace
              key={`${context.user.id}:${JSON.stringify(context.scope)}:${effectiveProfile}:${page}:${administrationTool}`}
              application={analysis}
              context={context}
              renderLocation={renderAnalysisLocation}
              administration={
                page === "administration" && administration && context.canImport
              }
              initialAdministrationTool={administrationTool}
            />
          </Suspense>
        </AnalysisLoadBoundary>
      ) : (
        <Panel variant="empty">
          <h1>{t("Data analysis")}</h1>
          <p>
            {context?.enabled
              ? t("Select a user in the header to open the workspace.")
              : t("Connect the local API to open the analytical workspace.")}
          </p>
          {(!context?.enabled || !!error) && (
            <Button
              disabled={pending}
              onClick={() => setConnectionAttempt((n) => n + 1)}
            >
              {pending ? t("Connecting…") : t("Retry connection")}
            </Button>
          )}
        </Panel>
      )}
    </AppShell>
  );
}
