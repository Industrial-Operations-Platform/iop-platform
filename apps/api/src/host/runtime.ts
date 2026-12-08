import { sitEquipmentType } from './adapters/sit-equipment-types';
import { siteMaterialAudit } from "../modules/audit/adapters/postgres/site-material";
import { remoteOrigin, railwayDatabaseHost } from "./remote-transport";
import {composeAssetDomain} from "./asset-domain-composition";
import {composePlatformOverview} from "./overview-composition";
import {resolve} from "node:path";
import {composeFormalHandover} from "./formal-handover-composition";
import type {FormalHandover} from "../modules/shift-handover/application/formal-records";
import {composeImprovements} from "./improvement-composition";
import type {Improvements} from "../modules/improvement-tracking/application/improvement";
import {composePlatformLocator} from "./locator-composition";
import type {Locator} from "../modules/asset-locator/application/locator";
import {composeConnections} from "./connections-composition";
import type {Connections} from "../modules/integrations/application/connections";
import { workforceAssignedTarget } from "../modules/workforce/adapters/postgres/assignment-default";
import { assetEquipmentCatalog } from "./adapters/asset-equipment-catalog";
import { Workforce } from "../modules/workforce/application/workforce";
import { workforceTeams } from "../modules/workforce/adapters/postgres/teams";
import { Maintenance } from "../modules/maintenance/application/maintenance";
import { PgMaintenance } from "../modules/maintenance/adapters/postgres/store";
import { maintenanceTimeline } from "../modules/maintenance/adapters/postgres/asset-history";
import {
  handoverMaintenanceIssues,
  pendingHandoverMaintenanceIssues,
  resolveHandoverMaintenanceIssues,
} from "../modules/shift-handover/adapters/postgres/maintenance-issues";
import { maintenanceDefaults } from "./adapters/maintenance-defaults";
import { Assets } from "../modules/assets/application/assets";
import {
  PgAssets,
  assetReference,
  assetReferences,
} from "../modules/assets/adapters/postgres/store";
import { handoverAssetTimeline } from "../modules/shift-handover/adapters/postgres/asset-history";
import { analyticAssetTimeline } from "../modules/oip/adapters/postgres/asset-history";
import { PgWorkforce } from "../modules/workforce/adapters/postgres/store";
import { IntlSiteClock } from "../modules/workforce/adapters/time/site-clock";
import { ManualScheduleDecoder } from "../modules/integrations/adapters/schedule/decoder";
import {
  workforcePeople,
  sitePersonProfile,
  sitePersonNames,
} from "../modules/users-rbac/adapters/postgres/site-people";
import { workforceDefaults } from "./adapters/workforce-defaults";
import { importedEquipmentCodes } from "../modules/oip/adapters/postgres/equipment-codes";
import { Handover } from "../modules/shift-handover/application/handover";
import { PgHandover } from "../modules/shift-handover/adapters/postgres/store";
import { sitePeople } from "../modules/users-rbac/adapters/postgres/site-people";
import { handoverCatalog } from "./adapters/handover-catalog";
import { randomUUID } from "node:crypto";
import { startupAdministrator } from "../modules/users-rbac/adapters/postgres/administration";
import { accessTransaction } from "../persistence/access-transaction";
import { composeAccess } from "./access-composition";
import { AuthenticationError } from "../modules/authentication/domain/identity";
import { DataExplorer } from "../modules/oip/application/data-explorer";
import { SavedEquipmentSearches } from "../modules/oip/application/saved-equipment-searches";
import { PgSavedEquipmentSearches } from "../modules/oip/adapters/postgres/saved-equipment-searches";
import { PgDataExplorer } from "../modules/oip/adapters/postgres/data-explorer";
import { hitlisteAnalysisCalendar } from "./adapters/hitliste-analysis-calendar";
import { hitlisteReportingProfile } from "./adapters/hitliste-reporting-profile";
import { createImportWorkflow } from "./adapters/import-gateway";
import { evaluateSiteAccess } from "../modules/users-rbac";
import { profiles, type Profile } from "../modules/users-rbac/domain/profiles";
import {
  ReportingProfiles,
  OipReports,
} from "../modules/oip/application/reporting";
import { PgReportingProfiles } from "../modules/oip/adapters/postgres/reporting-profiles";
import { PgReportRepository } from "../modules/oip/adapters/postgres/reports";
import { randomBytes } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import type { IncomingMessage } from "node:http";
import { Pool, type PoolClient } from "pg";
import {
  ForbiddenException,
  UnauthorizedException,
  ServiceUnavailableException,
} from "@nestjs/common";
import {
  ConfigurationError,
  loadConfiguration,
  type LocalConfiguration,
} from "./configuration";
import {
  runSiteOperation,
  SiteAccessDeniedError,
} from "../persistence/site-operation";
import {
  ImportBatches,
  SourceMappings,
  CSV_ADAPTER_REVISION,
  type BatchStatus,
  type ImportSource,
} from "../modules/integrations";
import { OipReceiver } from "../modules/oip/adapters/postgres/receiver";
import { OipQueries } from "../modules/oip/adapters/postgres/queries";

export const PLATFORM_RUNTIME = "IOP_PLATFORM_RUNTIME";
export const MAINTENANCE_LOCK = 190147;
export interface LocalUser {
  id: string;
  name: string;
}
export interface LocalIdentityConfiguration {
  passwordAuthentication?: boolean;
  remote?: boolean;
  locatorReferenceRoot?: string;
  handover?: unknown;
  users: LocalUser[];
  origins: string[];
  local: LocalConfiguration;
  mappings: SourceMappings;
}
export interface PrincipalResolver {
  resolve(request: IncomingMessage): string;
}
const jsonFile = (file: string | undefined, max: number): unknown => {
  if (!file || !statSync(file).isFile() || statSync(file).size > max)
    throw new ConfigurationError("local identity file");
  return JSON.parse(readFileSync(file, "utf8"));
};
export function readLocalIdentityConfiguration(
  env: NodeJS.ProcessEnv,
): LocalIdentityConfiguration | null {
  if (env.IOP_EXECUTION_MODE === undefined) return null;
  const native =
    env.IOP_EXECUTION_MODE === "local-demo" &&
    env.NODE_ENV !== "production" &&
    (env.IOP_TRANSPORT ?? "native") === "native" &&
    (env.HOST ?? "127.0.0.1") === "127.0.0.1" &&
    ["127.0.0.1", "localhost", "::1"].includes(env.IOP_DATABASE_HOST ?? "");
  const container =
    env.IOP_EXECUTION_MODE === "local-container" &&
    env.IOP_TRANSPORT === "container" &&
    env.HOST === "0.0.0.0" &&
    env.IOP_DATABASE_HOST === "database";
  const remote = env.IOP_EXECUTION_MODE === "railway" &&
    env.IOP_TRANSPORT === "container" && env.HOST === "0.0.0.0" &&
    env.NODE_ENV === "production" && env.IOP_AUTHENTICATION === "password" &&
    railwayDatabaseHost(env.IOP_DATABASE_HOST);
  if (
    (!native && !container && !remote) ||
    env.IOP_DATABASE_MODE !== (remote ? "railway" : "local") ||
    env.IOP_DATABASE_NAME !== "iop_local"
  )
    throw new ConfigurationError("local application mode");
  try {
    const value = jsonFile(
      env.IOP_LOCAL_IDENTITY_FILE ?? env.IOP_DEMO_CONFIG_FILE,
      16384,
    ) as Record<string, unknown>;
    if (
      !value ||
      Object.keys(value).sort().join(",") !== "origins,users" ||
      !Array.isArray(value.users) ||
      value.users.length < 1 ||
      value.users.length > 20 ||
      !Array.isArray(value.origins) ||
      value.origins.length < 1 ||
      value.origins.length > 4
    )
      throw new Error();
    const users = value.users.map((u: unknown) => {
      const user = u as LocalUser;
      if (
        !user ||
        Object.keys(user).sort().join(",") !== "id,name" ||
        typeof user.id !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(user.id) ||
        typeof user.name !== "string" ||
        !user.name.trim() ||
        user.name.length > 100 ||
        /[\x00-\x1f]/.test(user.name)
      )
        throw new Error();
      return Object.freeze({ ...user });
    });
    if (new Set(users.map((u) => u.id)).size !== users.length)
      throw new Error();
    const origins = value.origins.map((o: unknown) => {
      if (typeof o !== "string") throw new Error();
      if (remote) return remoteOrigin(o);
      const url = new URL(o);
      if (
        url.origin !== o ||
        url.protocol !== "http:" ||
        url.hostname !== "127.0.0.1" ||
        !url.port
      )
        throw new Error();
      return o;
    });
    const local = loadConfiguration(env.IOP_CONFIG_FILE);
    const mappings = new SourceMappings(
      jsonFile(env.IOP_MAPPING_CONFIG_FILE, 4 * 1024 * 1024),
    );
    if (
      mappings.configuration.organizationId !== local.organization.id ||
      mappings.configuration.siteId !== local.site.id ||
      mappings.configuration.sourceId !== local.source.id
    )
      throw new Error();
    if (
      env.IOP_AUTHENTICATION !== undefined &&
      env.IOP_AUTHENTICATION !== "password"
    )
      throw new Error();
    return {
      users,
      ...(remote ? { remote: true } : {}),
      ...(env.IOP_LOCATOR_REFERENCE_ROOT ? {locatorReferenceRoot: env.IOP_LOCATOR_REFERENCE_ROOT} : {}),
      ...(env.IOP_HANDOVER_CONFIG_FILE
        ? { handover: jsonFile(env.IOP_HANDOVER_CONFIG_FILE, 262144) }
        : {}),
      origins,
      local,
      mappings,
      ...(env.IOP_AUTHENTICATION === "password"
        ? { passwordAuthentication: true }
        : {}),
    };
  } catch {
    throw new ConfigurationError("local users, origins or source mappings");
  }
}
/** Local demonstration adapter. A future authenticated provider implements PrincipalResolver. */
export class LocalPrincipals implements PrincipalResolver {
  private sessions = new Map<string, { actor: string; expires: number }>();
  constructor(private readonly users: readonly LocalUser[]) {}
  token(request: IncomingMessage): string | undefined {
    const entries = (request.headers.cookie ?? "")
      .split(";")
      .map((x) => x.trim())
      .filter((x) => x.startsWith("iop_demo="));
    return entries.length === 1 ? entries[0].slice(9) : undefined;
  }
  resolve(request: IncomingMessage): string {
    const token = this.token(request),
      session = token ? this.sessions.get(token) : undefined;
    if (!session || session.expires <= Date.now()) {
      if (token) this.sessions.delete(token);
      throw new UnauthorizedException();
    }
    return session.actor;
  }
  switch(request: IncomingMessage, actor: string): string {
    if (!this.users.some((u) => u.id === actor)) throw new ForbiddenException();
    const previous = this.token(request);
    if (previous) this.sessions.delete(previous);
    for (const [key, value] of this.sessions)
      if (value.expires <= Date.now()) this.sessions.delete(key);
    if (this.sessions.size >= 32)
      this.sessions.delete(this.sessions.keys().next().value!);
    const token = randomBytes(32).toString("base64url");
    this.sessions.set(token, { actor, expires: Date.now() + 8 * 3600000 });
    return token;
  }
}
export class PlatformRuntime {
  readonly assetDomain: ReturnType<typeof composeAssetDomain>["domain"];
  readonly overview: ReturnType<typeof composePlatformOverview>;
  readonly formalHandover: FormalHandover;
  readonly improvements: Improvements;
  readonly locator: Locator;
  readonly connections: Connections;
  readonly maintenance: Maintenance;
  readonly assets: Assets;
  readonly workforce: Workforce;
  readonly handover: Handover;
  readonly access: ReturnType<typeof composeAccess> | null;
  readonly source: ImportSource;
  readonly batches: ImportBatches;
  readonly receiver: OipReceiver;
  private readonly profileRepository: PgReportingProfiles;
  readonly queries: OipQueries;
  readonly profiles: ReportingProfiles;
  readonly reports: OipReports;
  readonly explorer: DataExplorer;
  readonly savedEquipmentSearches: SavedEquipmentSearches;
  readonly principals: LocalPrincipals;
  readonly imports: ReturnType<typeof createImportWorkflow>;
  startupActor: string;
  private receiving = false;
  private lease: PoolClient | undefined;
  constructor(
    readonly pool: Pool,
    readonly config: LocalIdentityConfiguration,
  ) {
    this.startupActor = config.users[0].id;
    const { local, mappings } = config;
    this.source = Object.freeze({
      organizationId: local.organization.id,
      siteId: local.site.id,
      sourceId: local.source.id,
      siteTimeZone: local.site.timeZone,
      adapterRevision: CSV_ADAPTER_REVISION,
      profileRevision: "aggregate-poc-v1",
      mappingRevision: mappings.configuration.mappingRevision,
    });
    this.connections = composeConnections(pool, this.source);
    const catalog = handoverCatalog(
      config.handover,
      this.source,
      this.source.siteTimeZone,
    );
    this.formalHandover = composeFormalHandover(pool, this.source, catalog.locations, this.source.siteTimeZone);
    this.locator = composePlatformLocator(pool, this.source, catalog.locations, config.locatorReferenceRoot ?? resolve(__dirname, "../../../../.local-platform/locator"), { source: this.source, locations: catalog.locations });
    const operationalDirectory = {
      audit: siteMaterialAudit,
      allowed: async (
        tx: import("../persistence/site-operation").SiteTransaction,
        actor: string,
        permission: string,
      ) =>
        (
          await evaluateSiteAccess(tx, {
            ...this.source,
            userId: actor,
            permissions: [permission],
          })
        ).allowed,
      names: (
        tx: import("../persistence/site-operation").SiteTransaction,
        ids: string[],
      ) =>
        sitePersonNames(
          tx,
          this.source.organizationId,
          this.source.siteId,
          ids,
        ),
    };
    this.assets = new Assets(
      new PgAssets(pool, this.source, {
        ...operationalDirectory,
        equipment: (tx, selection) =>
          assetEquipmentCatalog(tx, this.source, catalog.locations, selection),
        sources: [
          {
            kind: "maintenance",
            permission: "maintenance.read",
            read: (tx, asset, query) =>
              maintenanceTimeline(
                tx,
                this.source,
                asset.id,
                query,
                asset.aliases,
              ),
          },
          {
            kind: "handover",
            permission: "handover.read",
            read: (tx, asset, query) =>
              handoverAssetTimeline(tx, this.source, asset, query),
          },
          {
            kind: "analytics",
            permission: "analytics.read",
            read: (tx, asset, query) =>
              analyticAssetTimeline(
                tx,
                this.source,
                asset,
                query,
                this.profileRepository.initialVersion,
              ),
          },
        ],
      }),
      catalog.locations,
      this.source.siteTimeZone,
      randomUUID,
      () => new Date().toISOString(),
      sitEquipmentType(this.source),
    );
    const maintenanceStore = new PgMaintenance(pool, this.source, {
        ...operationalDirectory,
        people: (tx) =>
          sitePeople(tx, this.source.organizationId, this.source.siteId),
        teams: (tx) =>
          workforceTeams(tx, this.source, workforceDefaults(catalog.locations)),
        assets: (tx) => assetReferences(tx, this.source),
        asset: (tx, id) => assetReference(tx, this.source, id),
        related: (tx, scope, selection) =>
          handoverMaintenanceIssues(tx, this.source, { scope, ...selection }),
        pending: (tx, scope) =>
          pendingHandoverMaintenanceIssues(tx, this.source, scope),
        resolve: (tx, resolutions, evidence) =>
          resolveHandoverMaintenanceIssues(
            tx,
            this.source,
            resolutions,
            evidence,
            siteMaterialAudit,
          ),
      });
    this.maintenance = new Maintenance(
      maintenanceStore,
      catalog.locations,
      maintenanceDefaults,
      () => new Date().toISOString(),
      this.source.siteTimeZone,
    );
    this.workforce = new Workforce(
      new PgWorkforce(pool, this.source, {
        audit: siteMaterialAudit,
        allowed: async (tx, actor, permission) =>
          (
            await evaluateSiteAccess(tx, {
              ...this.source,
              userId: actor,
              permissions: [permission],
            })
          ).allowed,
        people: (tx) =>
          workforcePeople(tx, this.source.organizationId, this.source.siteId),
        names: (tx, ids) =>
          sitePersonNames(
            tx,
            this.source.organizationId,
            this.source.siteId,
            ids,
          ),
      }),
      new ManualScheduleDecoder(),
      new IntlSiteClock(),
      workforceDefaults(catalog.locations),
      this.source.siteTimeZone,
      () => new Date().toISOString(),
    );
    this.handover = new Handover(
      new PgHandover(pool, this.source, {
        audit: siteMaterialAudit,
        assetReference: async (tx, actor, id) => {
          if (!(await operationalDirectory.allowed(tx, actor, "assets.read"))) throw new SiteAccessDeniedError();
          return assetReference(tx, this.source, id);
        },
        assetReferences: async (tx, actor, search) => {
          if (!(await operationalDirectory.allowed(tx, actor, "assets.read"))) throw new SiteAccessDeniedError();
          return assetReferences(tx, this.source, search);
        },
        profile: (tx, actor) => sitePersonProfile(tx, this.source.organizationId, this.source.siteId, actor),
        broadcastCategoryIds: catalog.categories.filter((c) => c.workflow === "information").map((c) => c.id),
        technicalCategoryIds: catalog.categories.filter((c) => c.workflow?.startsWith("technical-")).map((c) => c.id),
        assignmentTarget: async (tx, actor, day) => (await operationalDirectory.allowed(tx, actor, "workforce.read"))
          ? workforceAssignedTarget(tx, actor, day) : "",
        maintenanceTargets: (tx, actor, search, cursor) => maintenanceStore.within(tx, actor, "maintenance.read", async (work) => {
          const page = await this.maintenance.completionTargetsWithin(work, actor, search, cursor);
          return { ...page, targets: page.targets.map((target) => ({ ...target, source: "maintenance" as const })) };
        }),
        completeMaintenance: (tx, actor, reference, outcome, successId) => maintenanceStore.within(tx, actor, "maintenance.contribute",
          async (work) => { const record = await this.maintenance.completeWithin(work, actor, reference, outcome, successId);
            return { title: record.data.title, location: record.locationLabel }; }),
        allowed: async (tx, actor, permission) =>
          (
            await evaluateSiteAccess(tx, {
              ...this.source,
              userId: actor,
              permissions: [permission],
            })
          ).allowed,
        equipment: async (
          tx,
          actor,
          departmentId,
          areaId,
          search,
          after,
          exact = false,
        ) => {
          const allowed = await evaluateSiteAccess(tx, {
            ...this.source,
            userId: actor,
            permissions: ["handover.read"],
          });
          if (!allowed.allowed) return { codes: [], nextCursor: "" };
          const department = catalog.locations.find(
            (l) => l.id === departmentId,
          );
          const area = catalog.locations.find((l) => l.id === areaId);
          if (!department?.sectorKey || !area)
            return { codes: [], nextCursor: "" };
          return importedEquipmentCodes(tx, this.source, {
            sector: department.sectorKey,
            area: area.label,
            search,
            after,
            exact,
          });
        },
        people: (tx) =>
          sitePeople(tx, this.source.organizationId, this.source.siteId),
        names: (tx, ids) =>
          sitePersonNames(
            tx,
            this.source.organizationId,
            this.source.siteId,
            ids,
          ),
      }),
      catalog,
      randomUUID,
      () => new Date().toISOString(),
    );
    this.access = config.passwordAuthentication
      ? composeAccess(pool, this.source)
      : null;
    this.batches = new ImportBatches(pool, this.source, siteMaterialAudit, !!config.passwordAuthentication);
    const profileRepository = new PgReportingProfiles(
      pool,
      this.source,
      hitlisteReportingProfile(mappings.configuration),
      siteMaterialAudit,
    );
    this.profileRepository = profileRepository;
    this.improvements = composeImprovements(pool, this.source, catalog.locations, profileRepository.initialVersion, hitlisteAnalysisCalendar);
    const assetDomainComposition = composeAssetDomain(pool,this.source,hitlisteAnalysisCalendar);
    this.assetDomain = assetDomainComposition.domain;
    this.receiver = new OipReceiver(this.source, async (tx,id) => {
      await profileRepository.project(tx,id);
      await assetDomainComposition.published(tx,id);
    }, siteMaterialAudit);
    this.imports = createImportWorkflow(
      this.batches,
      this.receiver,
      mappings,
      this.source,
    );
    this.queries = new OipQueries(pool, this.source, hitlisteAnalysisCalendar);
    this.principals = new LocalPrincipals(config.users);
    this.profiles = new ReportingProfiles(profileRepository);
    this.explorer = new DataExplorer(new PgDataExplorer(profileRepository));
    this.savedEquipmentSearches = new SavedEquipmentSearches(new PgSavedEquipmentSearches(profileRepository));
    this.reports = new OipReports(
      new PgReportRepository(profileRepository, hitlisteAnalysisCalendar),
    );
    this.overview = composePlatformOverview(pool,this.source,catalog.locations,{assets:this.assets,handover:this.handover,maintenance:this.maintenance,formalHandover:this.formalHandover,reports:this.reports});
  }
  async start(): Promise<void> {
    const client = await this.pool.connect();
    try {
      const single = await client.query(
        "SELECT pg_try_advisory_lock(190148) AS locked",
      );
      if (!single.rows[0].locked)
        throw new ConfigurationError("another application host is active");
      const r = await client.query(
        "SELECT pg_try_advisory_lock_shared($1) AS locked",
        [MAINTENANCE_LOCK],
      );
      if (!r.rows[0].locked)
        throw new ConfigurationError("local maintenance active");
      // A lost lease stops new requests; the single host must be restarted explicitly.
      client.on("error", () => {
        if (this.lease === client) {
          this.lease = undefined;
          client.release(true);
        }
      });
      this.lease = client;
      if (this.access) {
        const operator = await accessTransaction(this.pool, this.source, (tx) =>
          startupAdministrator(tx, this.source),
        );
        if (operator) this.startupActor = operator;
      }
      await this.checkUser(this.startupActor);
      if (await this.canImport(this.startupActor))
        await this.profileRepository.prepare(this.startupActor);
    } catch (e) {
      this.lease = undefined;
      client.release(true);
      throw e;
    }
  }
  async close(): Promise<void> {
    if (this.lease) {
      this.lease.release(true);
      this.lease = undefined;
    }
    await this.pool.end();
  }
  async checkUser(actor: string): Promise<Profile | undefined> {
    if (!this.access && !this.config.users.some((u) => u.id === actor))
      throw new ForbiddenException();
    return runSiteOperation(
      this.pool,
      {
        userId: actor,
        organizationId: this.source.organizationId,
        siteId: this.source.siteId,
        permissions: ["analytics.read"],
      },
      async (tx) => {
        const r = await tx.query(
          "SELECT time_zone FROM platform_core.sites WHERE organization_id=$1 AND site_id=$2",
          [this.source.organizationId, this.source.siteId],
        );
        if (r.rows[0]?.time_zone !== this.source.siteTimeZone)
          throw new ConfigurationError("seeded site zone");
        const profile = await sitePersonProfile(tx, this.source.organizationId, this.source.siteId, actor);
        return profiles.includes(profile as Profile) ? profile as Profile : undefined;
      },
    );
  }
  sessionToken(request: IncomingMessage): string | undefined {
    const cookies = (request.headers.cookie ?? "")
      .split(";")
      .map((value) => value.trim())
      .filter((value) => value.startsWith("iop_session="));
    return cookies.length === 1
      ? cookies[0].slice("iop_session=".length)
      : undefined;
  }
  async actor(request: IncomingMessage): Promise<string> {
    if (!this.access) return this.principals.resolve(request);
    try {
      return (
        await this.access.authentication.principal(this.sessionToken(request))
      ).userId;
    } catch (error) {
      if (error instanceof AuthenticationError) {
        if (error.code === "password_change_required")
          throw new ForbiddenException();
        throw new UnauthorizedException();
      }
      throw error;
    }
  }
  canImport(actor: string): Promise<boolean> {
    return this.canPerform(actor, ["imports.submit", "imports.review"]);
  }
  canReadAnalytics(actor: string): Promise<boolean> {
    return this.canPerform(actor, ["analytics.read"]);
  }
  private async canPerform(
    actor: string,
    permissions: string[],
  ): Promise<boolean> {
    try {
      return await runSiteOperation(
        this.pool,
        {
          userId: actor,
          organizationId: this.source.organizationId,
          siteId: this.source.siteId,
          permissions,
        },
        async (tx) => {
          if (!this.config.passwordAuthentication || !permissions.some(permission => permission.startsWith("imports."))) return true;
          await tx.query("SELECT pg_advisory_xact_lock_shared(hashtext('iop-access'),hashtext($1))", [this.source.organizationId]);
          return await sitePersonProfile(tx, this.source.organizationId, this.source.siteId, actor) === "administrator" &&
            (await evaluateSiteAccess(tx, { ...this.source, userId: actor, permissions })).allowed;
        },
      );
    } catch (error) {
      if (error instanceof SiteAccessDeniedError) return false;
      throw error;
    }
  }
  protect(request: IncomingMessage, apiPort: number): void {
    if (!this.lease) throw new ServiceUnavailableException();
    const hosts = new Set([
      ...(this.config.remote ? [] : [`127.0.0.1:${apiPort}`]),
      ...this.config.origins.map((o) => new URL(o).host),
    ]);
    if (
      (this.config.remote && request.headers["x-forwarded-proto"] !== "https") ||
      !hosts.has(request.headers.host ?? "") ||
      request.headers["sec-fetch-site"] === "cross-site" ||
      (request.headers.origin !== undefined &&
        !this.config.origins.includes(request.headers.origin))
    )
      throw new ForbiddenException();
    if (
      !["GET", "HEAD"].includes(request.method ?? "") &&
      (!request.headers.origin ||
        !this.config.origins.includes(request.headers.origin) ||
        request.headers["x-iop-demo"] !== "1")
    )
      throw new ForbiddenException();
  }
  reserveUpload(): () => void {
    if (this.receiving || this.imports.isBusy)
      throw new ServiceUnavailableException();
    this.receiving = true;
    return () => {
      this.receiving = false;
    };
  }
  submit(actor: string, filename: string, bytes: Buffer, replacesImportId?: string): Promise<BatchStatus> {
    return this.imports.submit(actor, filename, bytes, replacesImportId);
  }
  recover(actor: string, id: string): Promise<BatchStatus> {
    return this.imports.recover(actor, id);
  }
}
export async function startPlatformRuntime(
  env: NodeJS.ProcessEnv,
): Promise<PlatformRuntime | null> {
  const config = readLocalIdentityConfiguration(env);
  if (!config) return null;
  const password = env.IOP_RUNTIME_PASSWORD,
    port = env.IOP_DATABASE_PORT;
  if (
    !password ||
    Buffer.byteLength(password) < 16 ||
    Buffer.byteLength(password) > 256 ||
    password.includes("\0") ||
    !port ||
    !/^\d{1,5}$/.test(port) ||
    Number(port) < 1 ||
    Number(port) > 65535
  )
    throw new ConfigurationError("runtime database credentials");
  const runtime = new PlatformRuntime(
    new Pool({
      host: env.IOP_DATABASE_HOST,
      port: Number(port),
      database: "iop_local",
      user: "iop_runtime",
      password,
      max: 5,
      ssl: false,
      connectionTimeoutMillis: 5000,
      statement_timeout: 30000,
      application_name: "iop-local-platform",
      options: "-c search_path=pg_catalog -c lock_timeout=5000",
    }),
    config,
  );
  try {
    await runtime.start();
    return runtime;
  } catch (e) {
    await runtime.close();
    throw e;
  }
}
