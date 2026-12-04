import {AssetDomainController} from "./asset-domain-controller";
import {OverviewController} from "./overview-controller";
import {FormalHandoverController} from "./formal-handover-controller";
import {ImprovementController} from "./improvement-controller";
import {LocatorController} from "./locator-controller";
import {ConnectionsController} from "./connections-controller";
import { WorkforceController } from "./workforce-controller";
import { MaintenanceController } from "./maintenance-controller";
import { AssetsController } from "./assets-controller";
import { HandoverController } from "./handover-controller";
import { AccessController } from "./access-controller";
import { AuthenticationError } from "../modules/authentication/domain/identity";
import { ImportBusyError } from "../modules/integrations/domain/imports";
import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Req,
  Res,
  Inject,
  Module,
  type DynamicModule,
  BadRequestException,
  ServiceUnavailableException,
  HttpException,
} from "@nestjs/common";
import {
  ApiBody,
  ApiConsumes,
  ApiExtraModels,
  ApiHeader,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from "@nestjs/swagger";
import type { IncomingMessage, ServerResponse } from "node:http";
import { PlatformRuntime, PLATFORM_RUNTIME } from "./runtime";
import {
  SiteAccessDeniedError,
  AuthorizationUnavailableError,
} from "../persistence/site-operation";
import {
  ImportBatchError,
  ImportOutcomeUnknownError,
  CsvAdapterError,
  SourceMappingError,
} from "../modules/integrations";
import { AnalyticsError } from "../modules/oip/domain/analytics";
import { SavedEquipmentSearchError } from "../modules/oip/domain/saved-equipment-search";
import { ProblemDetails, BusinessException } from "./problem-details";
import * as C from "./contracts";
async function operation<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (e) {
    if (e instanceof HttpException) throw e;
    if (e instanceof ImportBusyError) throw new ServiceUnavailableException();
    if (e instanceof SiteAccessDeniedError)
      throw new BusinessException(403, "access_denied");
    if (e instanceof AuthorizationUnavailableError)
      throw new BusinessException(503, "persistence_unavailable");
    if (e instanceof ImportOutcomeUnknownError)
      throw new BusinessException(503, "import_outcome_unknown", e.importId);
    if (e instanceof AnalyticsError)
      throw new BusinessException(
        e.code === "analytics_projection_unavailable"
          ? 503
          : e.code === "analytics_revision_changed"
            ? 409
            : e.code === "analytics_total_out_of_range"
              ? 422
              : 400,
        e.code,
      );
    if (e instanceof SavedEquipmentSearchError)
      throw new BusinessException(409, e.code);
    if (e instanceof ImportBatchError)
      throw new BusinessException(
        e.code === "capacity"
          ? 409
          : e.code === "not-found"
            ? 404
            : e.code === "incomplete"
              ? 409
              : 400,
        "import_" + e.code.replaceAll("-", "_"),
      );
    if (e instanceof CsvAdapterError)
      throw new BusinessException(400, e.code.replaceAll("-", "_"));
    if (e instanceof SourceMappingError)
      throw new BusinessException(503, "mapping_unavailable");
    throw e;
  }
}
@ApiTags("Local analytical POC")
@ApiExtraModels(ProblemDetails)
@ApiHeader({
  name: "X-IOP-Demo",
  required: false,
  description:
    "Value 1 required on POST, together with an allowed Origin and local session cookie.",
})
@ApiResponse({
  status: 400,
  description: "Invalid bounded input or unavailable reference.",
  content: {
    "application/problem+json": {
      schema: { $ref: getSchemaPath(ProblemDetails) },
    },
  },
})
@ApiResponse({
  status: 401,
  description: "Select a configured local demo user.",
})
@ApiResponse({
  status: 403,
  description: "Scope, current grants, host or browser origin denied.",
})
@ApiResponse({
  status: 409,
  description: "Revision changed or import capacity/recovery conflict.",
})
@ApiResponse({
  status: 422,
  description: "Exact analytical total exceeds the supported integer range.",
})
@ApiResponse({
  status: 503,
  description:
    "Local mode inactive, maintenance, busy upload or persistence unavailable.",
})
@Controller("api/v1")
export class PlatformController {
  constructor(
    @Inject(PLATFORM_RUNTIME) private readonly runtime: PlatformRuntime | null,
  ) {}
  private active(req: IncomingMessage): PlatformRuntime {
    if (
      req.url?.includes("?") ||
      (req.method === "GET" &&
        (Number(req.headers["content-length"] ?? 0) !== 0 ||
          req.headers["transfer-encoding"] !== undefined))
    )
      throw new BadRequestException();
    if (!this.runtime) throw new ServiceUnavailableException();
    return this.runtime;
  }
  @Get(["session/context", "demo/context"])
  @ApiOkResponse({ type: C.DemoContextDto })
  async context(@Req() req: IncomingMessage): Promise<C.DemoContextDto> {
    if (
      req.url?.includes("?") ||
      (req.method === "GET" &&
        (Number(req.headers["content-length"] ?? 0) !== 0 ||
          req.headers["transfer-encoding"] !== undefined))
    )
      throw new BadRequestException();
    if (!this.runtime)
      return {
        enabled: false,
        users: [],
        user: null,
        scope: null,
        canReadAnalytics: false,
        canImport: false,
      };
    const r = this.runtime;
    if (r.access) {
      try {
        const principal = await r.access.authentication.principal(
          r.sessionToken(req),
          true,
        );
        const profile = await r.access.users.self(principal.userId);
        const canUse = !principal.mustChangePassword;
        return {
          enabled: true,
          authentication: "password",
          mustChangePassword: principal.mustChangePassword,
          canReadAnalytics:
            canUse &&
            (await operation(async () => r.canReadAnalytics(principal.userId))),
          canAdminister:
            canUse && (await r.access.users.canAdminister(principal.userId)),
          canImport:
            canUse &&
            (await operation(async () => r.canImport(principal.userId))),
          users: [],
          user: {
            id: profile.id,
            name: profile.name,
            profile: profile.profile,
          },
          scope: {
            organizationId: r.source.organizationId,
            siteId: r.source.siteId,
            sourceId: r.source.sourceId,
            siteTimeZone: r.source.siteTimeZone,
          },
        };
      } catch (error) {
        if (!(error instanceof AuthenticationError)) throw error;
        return {
          enabled: true,
          authentication: "password",
          canReadAnalytics: false,
          canImport: false,
          canAdminister: false,
          mustChangePassword: false,
          users: [],
          user: null,
          scope: null,
        };
      }
    }
    let actor: string | undefined;
    let profile: C.LocalUserDto["profile"];
    try {
      actor = await r.actor(req);
    } catch (e) {
      if (!(e instanceof HttpException) || e.getStatus() !== 401) throw e;
    }
    if (actor) {
      try {
        profile = await r.checkUser(actor);
      } catch (e) {
        if (e instanceof SiteAccessDeniedError) actor = undefined;
        else await operation(async () => Promise.reject(e));
      }
    }
    return {
      enabled: true,
      canReadAnalytics: !!actor,
      canImport: actor
        ? await operation(async () => r.canImport(actor!))
        : false,
      users: r.config.users,
      user: actor ? { ...r.config.users.find((u) => u.id === actor)!, ...(profile ? { profile } : {}) } : null,
      scope: {
        organizationId: r.source.organizationId,
        siteId: r.source.siteId,
        sourceId: r.source.sourceId,
        siteTimeZone: r.source.siteTimeZone,
      },
    };
  }
  @Post("demo/user")
  @ApiBody({ type: C.SwitchUserDto })
  @ApiCreatedResponse({ type: C.DemoContextDto })
  async switchUser(
    @Req() req: IncomingMessage,
    @Body() body: C.SwitchUserDto,
    @Res({ passthrough: true }) res: ServerResponse,
  ): Promise<C.DemoContextDto> {
    const r = this.active(req);
    if (r.access) throw new BusinessException(403, "selector_disabled");
    if (
      !body ||
      Array.isArray(body) ||
      Object.keys(body).join(",") !== "userId" ||
      typeof body.userId !== "string"
    )
      throw new BadRequestException();
    const profile = await operation(async () => r.checkUser(body.userId));
    const token = r.principals.switch(req, body.userId);
    res.setHeader(
      "Set-Cookie",
      `iop_demo=${token}; HttpOnly; SameSite=Strict; Path=/api/v1; Max-Age=28800`,
    );
    return {
      enabled: true,
      canReadAnalytics: true,
      canImport: await operation(async () => r.canImport(body.userId)),
      users: r.config.users,
      user: { ...r.config.users.find((u) => u.id === body.userId)!, ...(profile ? { profile } : {}) },
      scope: {
        organizationId: r.source.organizationId,
        siteId: r.source.siteId,
        sourceId: r.source.sourceId,
        siteTimeZone: r.source.siteTimeZone,
      },
    };
  }
  @Get("imports")
  @ApiOkResponse({ type: [C.ImportSummaryDto] })
  async history(@Req() req: IncomingMessage): Promise<C.ImportSummaryDto[]> {
    const r = this.active(req);
    return operation(async () => r.batches.history(await r.actor(req)));
  }
  @Post("imports")
  @ApiConsumes("application/octet-stream")
  @ApiHeader({
    name: "X-CSV-Filename",
    required: true,
    description: "Supported Hitliste-YYYYMMDD.csv reporting label.",
  })
  @ApiBody({ schema: { type: "string", format: "binary" } })
  @ApiHeader({
    name: "X-CSV-Replaces-Import-Id", required: false,
    description: "Exact existing import confirmed for atomic same-date replacement. A stale identity is rejected.",
  })
  @ApiCreatedResponse({ type: C.ImportReviewDto })
  async submit(
    @Req() req: IncomingMessage,
    @Body() bytes: Buffer,
  ): Promise<C.ImportReviewDto> {
    const r = this.active(req),
      filename = req.headers["x-csv-filename"],
      replacesImportId = req.headers["x-csv-replaces-import-id"];
    if (typeof filename !== "string" || !Buffer.isBuffer(bytes) ||
      (replacesImportId !== undefined && (typeof replacesImportId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(replacesImportId))))
      throw new BadRequestException();
    const result = await operation(async () =>
      r.submit(await r.actor(req), filename, bytes, replacesImportId),
    );
    console.info(
      JSON.stringify({
        event: "import.completed",
        importId: result.importId,
        outcome: result.outcome,
      }),
    );
    return { ...result, diagnostics: [...result.diagnostics] };
  }
  @Get("imports/:id")
  @ApiOkResponse({ type: C.ImportReviewDto })
  async review(
    @Req() req: IncomingMessage,
    @Param("id") id: string,
  ): Promise<C.ImportReviewDto> {
    const r = this.active(req);
    const result = await operation(async () =>
      r.batches.review(await r.actor(req), id),
    );
    return { ...result, diagnostics: [...result.diagnostics] };
  }
  @Post("imports/:id/recover")
  @ApiCreatedResponse({ type: C.ImportReviewDto })
  async recover(
    @Req() req: IncomingMessage,
    @Param("id") id: string,
    @Body() body: unknown,
  ): Promise<C.ImportReviewDto> {
    if (
      body !== undefined &&
      body !== null &&
      !(typeof body === "object" && Object.keys(body).length === 0)
    )
      throw new BadRequestException();
    const r = this.active(req);
    const result = await operation(async () =>
      r.recover(await r.actor(req), id),
    );
    return { ...result, diagnostics: [...result.diagnostics] };
  }
  @Get("imports/:id/original")
  @ApiOkResponse({
    description: "Original CSV bytes; requires imports.review.",
    schema: { type: "string", format: "binary" },
  })
  async original(
    @Req() req: IncomingMessage,
    @Param("id") id: string,
    @Res() res: ServerResponse,
  ): Promise<void> {
    const r = this.active(req),
      actor = await r.actor(req);
    const batch = await operation(async () => r.batches.review(actor, id));
    const bytes = await operation(async () => r.batches.original(actor, id));
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${batch.originalFilename}"`,
    );
    res.end(bytes);
  }
  @Get("analytics/availability")
  @ApiOkResponse({ type: C.AvailabilityDto })
  async availability(@Req() req: IncomingMessage): Promise<C.AvailabilityDto> {
    const r = this.active(req);
    return operation(async () => r.queries.availability(await r.actor(req)));
  }
  @Post("analytics/options")
  @ApiBody({ type: C.OptionRequestDto })
  @ApiCreatedResponse({ type: C.OptionsDto })
  async options(
    @Req() req: IncomingMessage,
    @Body() body: C.OptionRequestDto,
  ): Promise<C.OptionsDto> {
    const r = this.active(req);
    return operation(async () => r.queries.options(await r.actor(req), body));
  }
  @Get("analytics/profile")
  @ApiOkResponse({ type: C.ProfileResultDto })
  async profile(@Req() req: IncomingMessage) {
    const r = this.active(req);
    return operation(async () => r.profiles.get(await r.actor(req)));
  }
  @Post("analytics/profile")
  @ApiBody({ type: C.ProfileResultDto })
  @ApiCreatedResponse({ type: C.ProfileResultDto })
  async saveProfile(
    @Req() req: IncomingMessage,
    @Body() body: C.ProfileResultDto,
  ) {
    const r = this.active(req);
    return operation(async () => r.profiles.save(await r.actor(req), body));
  }
  @Post("analytics/messages")
  @ApiBody({ type: C.MessageCatalogRequestDto })
  @ApiCreatedResponse({ type: C.MessageCatalogDto })
  async messages(
    @Req() req: IncomingMessage,
    @Body() body: C.MessageCatalogRequestDto,
  ) {
    const r = this.active(req);
    return operation(async () => r.explorer.messages(await r.actor(req), body));
  }
  @Post("analytics/equipment-search")
  @ApiBody({ type: C.EquipmentSearchRequestDto })
  @ApiCreatedResponse({ type: C.EquipmentSearchDto })
  async equipmentSearch(
    @Req() req: IncomingMessage,
    @Body() body: C.EquipmentSearchRequestDto,
  ): Promise<C.EquipmentSearchDto> {
    const r = this.active(req);
    return operation(async () => r.explorer.equipment(await r.actor(req), body));
  }
  @Post("analytics/source-rows")
  @ApiBody({ type: C.SourceRowsRequestDto })
  @ApiCreatedResponse({ type: C.SourceRowsDto })
  async sourceRows(
    @Req() req: IncomingMessage,
    @Body() body: C.SourceRowsRequestDto,
  ) {
    const r = this.active(req);
    return operation(async () =>
      r.explorer.sourceRows(await r.actor(req), body),
    );
  }
  @Post("analytics/report")
  @ApiBody({ type: C.ReportRequestDto })
  @ApiCreatedResponse({ type: C.ReportDto })
  async report(@Req() req: IncomingMessage, @Body() body: C.ReportRequestDto) {
    const r = this.active(req);
    return operation(async () => r.reports.query(await r.actor(req), body));
  }
  @Get("analytics/equipment-searches")
  @ApiOkResponse({ type: [C.SavedEquipmentSearchDto] })
  async savedEquipmentSearches(@Req() req: IncomingMessage) {
    const r = this.active(req);
    return operation(async () => r.savedEquipmentSearches.list(await r.actor(req)));
  }
  @Post("analytics/equipment-searches")
  @ApiBody({ type: C.EquipmentSearchSetDto })
  @ApiCreatedResponse({ type: C.SavedEquipmentSearchDto })
  async saveEquipmentSearch(@Req() req: IncomingMessage, @Body() body: C.EquipmentSearchSetDto) {
    const r = this.active(req);
    return operation(async () => r.savedEquipmentSearches.create(await r.actor(req), body));
  }
  @Post("analytics/equipment-searches/:id/remove")
  @ApiCreatedResponse({ type: C.RemovedEquipmentSearchDto })
  async removeEquipmentSearch(@Req() req: IncomingMessage, @Param("id") id: string) {
    const r = this.active(req);
    return operation(async () => {
      await r.savedEquipmentSearches.remove(await r.actor(req), id);
      return { removed: true };
    });
  }
  @Post("analytics/query")
  @ApiBody({ type: C.AnalyticalRequestDto })
  @ApiCreatedResponse({ type: C.AnalysisDto })
  async query(
    @Req() req: IncomingMessage,
    @Body() body: C.AnalyticalRequestDto,
  ): Promise<C.AnalysisDto> {
    const r = this.active(req);
    return operation(async () => r.queries.query(await r.actor(req), body));
  }
}
@Module({})
export class PlatformModule {
  static register(runtime: PlatformRuntime | null): DynamicModule {
    return {
      module: PlatformModule,
      controllers: [
        ConnectionsController,
        FormalHandoverController,
        ImprovementController,
        LocatorController,
        OverviewController,
        MaintenanceController,
        AssetsController,
        AssetDomainController,
        WorkforceController,
        PlatformController,
        AccessController,
        HandoverController,
      ],
      providers: [{ provide: PLATFORM_RUNTIME, useValue: runtime }],
    };
  }
}
