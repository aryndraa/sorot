import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { triggerClientCacheInvalidation } from "@/lib/cache/client-revalidate";
import type { Database, Json } from "@/types/database.types";
import type {
  GovernmentAgencyProfile,
  GovernmentDemoStore,
  GovernmentFeedback,
  GovernmentProject,
  GovernmentProjectBudgetData,
  GovernmentProjectDocument,
  GovernmentProjectUpdate,
  GovernmentReport,
  GovernmentReportHistory,
} from "@/services/government/government-demo.types";
import {
  addGovernmentBudgetDocument as addLocalBudgetDocument,
  addGovernmentBudgetExpenditure as addLocalBudgetExpenditure,
  addGovernmentProjectDocument as addLocalProjectDocument,
  createGovernmentProject as createLocalProject,
  getGovernmentDemoStore,
  removeGovernmentBudgetDocument as removeLocalBudgetDocument,
  removeGovernmentBudgetExpenditure as removeLocalBudgetExpenditure,
  removeGovernmentProjectDocument as removeLocalProjectDocument,
  replyToGovernmentFeedback as replyLocalFeedback,
  updateGovernmentProject as updateLocalProject,
  updateGovernmentProjectBudget as updateLocalProjectBudget,
  updateGovernmentProjectProgress as updateLocalProjectProgress,
  updateGovernmentReportStatus as updateLocalReportStatus,
} from "@/services/government/government-demo.service";
import type {
  BudgetExpenditureValues,
  ProjectBudgetValues,
  ProjectFormValues,
  ProjectProgressValues,
} from "@/lib/validations/project.schema";
import type { ReportActionValues } from "@/lib/validations/report.schema";
import type {
  BudgetAllocationCategory,
  BudgetDocumentItem,
  BudgetExpenditureRecord,
  BudgetRevisionRecord,
  ProjectContractInfo,
  ProjectLocationDetail,
  ProjectStakeholder,
  ProjectStatus,
  TimelineDocument,
  TimelinePhoto,
} from "@/types/project.types";

type TypedSupabase = SupabaseClient<Database>;

const DEMO_GOVERNMENT_EMAIL = "instansi.demo@sorot.id";
const DEMO_GOVERNMENT_PASSWORD =
  process.env.NEXT_PUBLIC_DEMO_GOVERNMENT_PASSWORD ?? "DemoInstansi2026!";

export interface GovernmentSessionContext {
  supabase: TypedSupabase;
  userId: string;
  agencyId: string;
  officerName: string;
  email: string;
}

export interface GovernmentFetchResult {
  store: GovernmentDemoStore;
  isLiveSupabase: boolean;
  sessionEmail?: string;
  notice?: string;
}

export interface GovernmentMutationResult<T> {
  data: T | null;
  error?: string;
  isLiveSupabase: boolean;
}

export interface AgencyProfileUpdateValues {
  officerName: string;
  officerTitle: string;
  phone: string;
  address: string;
}

let browserClient: TypedSupabase | null = null;
let pendingSessionPromise: Promise<GovernmentSessionContext | null> | null = null;
let cachedRegionsMap: Map<string, string> = new Map();
let cachedCategoriesMap: Map<string, string> = new Map();

function getSupabasePublicEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  return { url, key };
}

function getGovernmentSupabaseClient(): TypedSupabase | null {
  if (typeof window === "undefined") {
    return null;
  }

  const env = getSupabasePublicEnv();
  if (!env) {
    return null;
  }

  if (!browserClient) {
    browserClient = createBrowserClient<Database>(env.url, env.key);
  }

  return browserClient;
}

function parseScopeLines(text?: string): string[] {
  if (!text) return [];
  return text
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

function safeArray<T>(value: Json | null | undefined): T[] {
  return Array.isArray(value) ? (value as unknown as T[]) : [];
}

function safeObject<T extends object>(value: Json | null | undefined, fallback: T): T {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return { ...fallback, ...(value as unknown as Partial<T>) };
  }
  return fallback;
}

function buildDefaultBudgetData(
  projectCode: string,
  projectName: string,
  contractor: string,
  budgetCeiling: number,
  realization: number,
  startDate: string,
  updatedAt: string
): GovernmentProjectBudgetData {
  const weights = [
    { id: "cat-main", name: "Pekerjaan Konstruksi & Material Utama", share: 0.48 },
    { id: "cat-labor", name: "Tenaga Kerja & Pelaksanaan Lapangan", share: 0.22 },
    { id: "cat-equip", name: "Peralatan & Operasional", share: 0.16 },
    { id: "cat-support", name: "Infrastruktur Pendukung & Utilitas", share: 0.09 },
    { id: "cat-admin", name: "Pengawasan Teknis & Administrasi", share: 0.05 },
  ];

  let allocatedAcc = 0;
  let realizedAcc = 0;

  const categories: BudgetAllocationCategory[] = weights.map((item, index) => {
    const isLast = index === weights.length - 1;
    const allocated = isLast
      ? budgetCeiling - allocatedAcc
      : Math.round(budgetCeiling * item.share);
    const realized = isLast
      ? realization - realizedAcc
      : Math.round(realization * item.share);

    allocatedAcc += allocated;
    realizedAcc += realized;

    return {
      id: item.id,
      name: item.name,
      allocated,
      realized,
    };
  });

  const slug = projectCode.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const expenditures: BudgetExpenditureRecord[] =
    realization > 0
      ? [
          {
            id: `${slug}-exp-1`,
            title: "Pencairan Uang Muka & Mobilisasi Pekerjaan",
            date: startDate,
            amount: Math.round(realization * 0.35),
            categoryId: "cat-main",
            categoryName: "Pekerjaan Konstruksi & Material Utama",
            description: `Pencairan uang muka kontrak dan pengadaan material awal untuk ${projectName}.`,
            vendor: contractor,
            documentTitle: "SP2D & Ringkasan Pencairan Tahap I",
            documentType: "Laporan Realisasi",
          },
          {
            id: `${slug}-exp-2`,
            title: "Pembayaran Termin Lapangan Terkini",
            date: updatedAt,
            amount: realization - Math.round(realization * 0.35),
            categoryId: "cat-labor",
            categoryName: "Tenaga Kerja & Pelaksanaan Lapangan",
            description:
              "Pembayaran termin pelaksanaan konstruksi sesuai Berita Acara Pemeriksaan Pekerjaan (BAPP).",
            vendor: contractor,
            documentTitle: "BAPP & Laporan Realisasi Termin",
            documentType: "BAPP",
          },
        ]
      : [];

  const documents: BudgetDocumentItem[] = [
    {
      id: `${slug}-bdoc-1`,
      title: `Dokumen Pelaksanaan Anggaran (DPA) ${projectName}`,
      docType: "DPA",
      format: "PDF",
      sizeLabel: "1,8 MB",
      publishedAt: startDate,
      summary: "Dokumen pengesahan pagu anggaran proyek berdasarkan DPA APBD Provinsi Bali.",
    },
    {
      id: `${slug}-bdoc-2`,
      title: "Laporan Realisasi Serapan Anggaran Triwulanan",
      docType: "Laporan Realisasi",
      format: "PDF",
      sizeLabel: "940 KB",
      publishedAt: updatedAt,
      summary: "Rekapitulasi realisasi termin dan perbandingan serapan terhadap pagu kontrak.",
    },
  ];

  return {
    categories,
    expenditures,
    documents,
    revisions: [],
  };
}

function parseBudgetData(
  raw: Json | null | undefined,
  code: string,
  name: string,
  contractor: string,
  budgetCeiling: number,
  realization: number,
  startDate: string,
  updatedAt: string
): GovernmentProjectBudgetData {
  const fallback = buildDefaultBudgetData(
    code,
    name,
    contractor,
    budgetCeiling,
    realization,
    startDate,
    updatedAt
  );

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return fallback;
  }

  const obj = raw as Record<string, Json | undefined>;
  const hasExplicitCategories = Array.isArray(obj.categories);
  const hasExplicitDocuments = Array.isArray(obj.documents);
  const categories = safeArray<BudgetAllocationCategory>(obj.categories);
  const expenditures = safeArray<BudgetExpenditureRecord>(obj.expenditures);
  const documents = safeArray<BudgetDocumentItem>(obj.documents);
  const revisions = safeArray<BudgetRevisionRecord>(obj.revisions);

  return {
    categories: hasExplicitCategories ? categories : fallback.categories,
    expenditures,
    documents: hasExplicitDocuments ? documents : fallback.documents,
    revisions,
  };
}

async function resolveSessionInternal(
  allowDemoAutoSignIn: boolean
): Promise<GovernmentSessionContext | null> {
  const supabase = getGovernmentSupabaseClient();
  if (!supabase) {
    return null;
  }

  const readGovProfile = async (userId: string, fallbackEmail: string) => {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, status, agency_id")
      .eq("id", userId)
      .maybeSingle();

    if (error || !profile) {
      return null;
    }

    if (
      profile.role === "government" &&
      profile.status === "active" &&
      profile.agency_id
    ) {
      return {
        supabase,
        userId: profile.id,
        agencyId: profile.agency_id,
        officerName: profile.full_name || "Petugas Instansi",
        email: profile.email || fallbackEmail,
      } satisfies GovernmentSessionContext;
    }

    return null;
  };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const existingGov = await readGovProfile(user.id, user.email ?? "");
    if (existingGov) {
      return existingGov;
    }
  }

  // Never auto-sign-in as demo government account when an unauthenticated visitor
  // or a non-government user (e.g. citizen/admin) hits a government service.
  void allowDemoAutoSignIn;
  return null;
}

export async function ensureGovernmentSession(
  allowDemoAutoSignIn = false
): Promise<GovernmentSessionContext | null> {
  if (!pendingSessionPromise) {
    pendingSessionPromise = resolveSessionInternal(allowDemoAutoSignIn).finally(
      () => {
        pendingSessionPromise = null;
      }
    );
  }
  return pendingSessionPromise;
}

export async function activateGovernmentDemoSession(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const supabase = getGovernmentSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error: "Konfigurasi Supabase belum tersedia di lingkungan aplikasi.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: DEMO_GOVERNMENT_EMAIL,
    password: DEMO_GOVERNMENT_PASSWORD,
  });

  if (error) {
    return {
      ok: false,
      error: `Gagal mengaktifkan sesi demo instansi: ${error.message}`,
    };
  }

  return { ok: true };
}

export async function signOutGovernmentSession(): Promise<void> {
  const supabase = getGovernmentSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

async function logGovernmentActivity(
  ctx: GovernmentSessionContext,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, Json | undefined>
): Promise<void> {
  try {
    await ctx.supabase.from("activity_logs").insert({
      actor_id: ctx.userId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata: metadata as Json,
    });
  } catch {
    // Non-blocking audit log
  }
}

async function ensureLookupMaps(ctx: GovernmentSessionContext): Promise<{
  regionsByName: Map<string, string>;
  regionsById: Map<string, string>;
  categoriesByName: Map<string, string>;
  categoriesById: Map<string, string>;
}> {
  const [regionsRes, categoriesRes] = await Promise.all([
    ctx.supabase
      .from("regions")
      .select("id, name, type")
      .in("type", ["regency", "city", "province"]),
    ctx.supabase.from("project_categories").select("id, name"),
  ]);

  const regionsByName = new Map<string, string>();
  const regionsById = new Map<string, string>();
  for (const row of regionsRes.data ?? []) {
    regionsByName.set(row.name.toLowerCase(), row.id);
    regionsById.set(row.id, row.name);
  }

  const categoriesByName = new Map<string, string>();
  const categoriesById = new Map<string, string>();
  for (const row of categoriesRes.data ?? []) {
    categoriesByName.set(row.name.toLowerCase(), row.id);
    categoriesById.set(row.id, row.name);
  }

  cachedRegionsMap = regionsByName;
  cachedCategoriesMap = categoriesByName;

  return { regionsByName, regionsById, categoriesByName, categoriesById };
}

export async function fetchGovernmentStoreData(): Promise<GovernmentFetchResult> {
  try {
    const ctx = await ensureGovernmentSession(true);
    if (!ctx) {
      return {
        store: getGovernmentDemoStore(),
        isLiveSupabase: false,
        notice:
          "Koneksi sesi instansi Supabase belum aktif. Menampilkan data demo lokal sebagai cadangan.",
      };
    }

    const [agencyRes, lookups, projectsRes] = await Promise.all([
      ctx.supabase
        .from("agencies")
        .select("*")
        .eq("id", ctx.agencyId)
        .single(),
      ensureLookupMaps(ctx),
      ctx.supabase
        .from("projects")
        .select("*")
        .eq("agency_id", ctx.agencyId)
        .order("updated_at", { ascending: false }),
    ]);

    if (agencyRes.error || !agencyRes.data) {
      throw new Error(agencyRes.error?.message || "Profil instansi tidak ditemukan.");
    }

    if (projectsRes.error) {
      throw new Error(projectsRes.error.message);
    }

    const agencyRow = agencyRes.data;
    const projectRows = projectsRes.data ?? [];
    const projectIds = projectRows.map((p) => p.id);

    let updateRows: Database["public"]["Tables"]["project_updates"]["Row"][] = [];
    let reportRows: Database["public"]["Tables"]["reports"]["Row"][] = [];
    let feedbackRows: Database["public"]["Tables"]["feedbacks"]["Row"][] = [];

    if (projectIds.length > 0) {
      const [updatesRes, reportsRes, feedbacksRes] = await Promise.all([
        ctx.supabase
          .from("project_updates")
          .select("*")
          .in("project_id", projectIds)
          .order("created_at", { ascending: false }),
        ctx.supabase
          .from("reports")
          .select("*")
          .in("project_id", projectIds)
          .neq("moderation_status", "hidden")
          .order("created_at", { ascending: false }),
        ctx.supabase
          .from("feedbacks")
          .select("*")
          .in("project_id", projectIds)
          .order("created_at", { ascending: false }),
      ]);

      updateRows = updatesRes.data ?? [];
      reportRows = reportsRes.data ?? [];
      feedbackRows = feedbacksRes.data ?? [];
    }

    const reportIds = reportRows.map((r) => r.id);
    let reportMediaRows: Database["public"]["Tables"]["report_media"]["Row"][] = [];
    let historyRows: Database["public"]["Tables"]["report_status_histories"]["Row"][] =
      [];

    if (reportIds.length > 0) {
      const [mediaRes, historiesRes] = await Promise.all([
        ctx.supabase
          .from("report_media")
          .select("*")
          .in("report_id", reportIds),
        ctx.supabase
          .from("report_status_histories")
          .select("*")
          .in("report_id", reportIds)
          .order("created_at", { ascending: true }),
      ]);

      reportMediaRows = mediaRes.data ?? [];
      historyRows = historiesRes.data ?? [];
    }

    const profileIds = new Set<string>();
    for (const u of updateRows) {
      if (u.updated_by) profileIds.add(u.updated_by);
    }
    for (const r of reportRows) {
      if (r.user_id) profileIds.add(r.user_id);
    }
    for (const h of historyRows) {
      if (h.updated_by) profileIds.add(h.updated_by);
    }
    for (const f of feedbackRows) {
      if (f.user_id) profileIds.add(f.user_id);
      if (f.responded_by) profileIds.add(f.responded_by);
    }

    const profileMap = new Map<string, { fullName: string; email: string }>();
    if (profileIds.size > 0) {
      const { data: profileRows } = await ctx.supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", Array.from(profileIds));

      for (const p of profileRows ?? []) {
        profileMap.set(p.id, {
          fullName: p.full_name || "Pengguna SOROT",
          email: p.email || "",
        });
      }
    }

    const agencyProfile: GovernmentAgencyProfile = {
      name: agencyRow.name,
      shortName: agencyRow.short_name || agencyRow.name,
      email: agencyRow.email,
      status: agencyRow.status,
      agencyLevel:
        agencyRow.agency_level === "kabupaten" || agencyRow.agency_level === "kota"
          ? agencyRow.agency_level
          : "provinsi",
      regionId: agencyRow.region_id ?? null,
      regionName: agencyRow.region_id
        ? (lookups.regionsById.get(agencyRow.region_id) ?? null)
        : null,
      officerName: agencyRow.officer_name || ctx.officerName,
      officerNip: agencyRow.officer_nip || "",
      officerTitle:
        agencyRow.officer_title || "Pejabat Pembuat Komitmen (PPK) Infrastruktur",
      address: agencyRow.address || "Provinsi Bali",
      phone: agencyRow.phone || "-",
      website: agencyRow.website || "",
      serviceHours: agencyRow.service_hours || "Senin – Jumat, 08.00 – 16.00 WITA",
      description: agencyRow.description || "",
      verificationDocument: agencyRow.verification_document ?? null,
      verifiedAt: (agencyRow.verified_at || agencyRow.created_at).slice(0, 10),
    };

    const updatesByProject = new Map<string, GovernmentProjectUpdate[]>();
    for (const u of updateRows) {
      const list = updatesByProject.get(u.project_id) ?? [];
      const stageLabel =
        u.stage_label === "Perencanaan" ||
        u.stage_label === "Pelaksanaan" ||
        u.stage_label === "Penyelesaian"
          ? u.stage_label
          : "Pelaksanaan";

      list.push({
        id: u.id,
        projectId: u.project_id,
        title: u.title || "Pembaruan Progres Lapangan",
        stageLabel,
        progress: Number(u.progress),
        notes: u.notes,
        evidenceCaption: u.evidence_caption || undefined,
        photos: safeArray<TimelinePhoto>(u.photos),
        documents: safeArray<TimelineDocument>(u.documents),
        updatedByName:
          (u.updated_by ? profileMap.get(u.updated_by)?.fullName : null) ||
          agencyProfile.officerName,
        createdAt: u.created_at,
      });
      updatesByProject.set(u.project_id, list);
    }

    const projectLookup = new Map<string, { code: string; name: string }>();
    const projects: GovernmentProject[] = projectRows.map((p) => {
      projectLookup.set(p.id, { code: p.code, name: p.name });

      const regionName = lookups.regionsById.get(p.region_id) ?? "Provinsi Bali";
      const categoryName =
        lookups.categoriesById.get(p.category_id) ?? "Infrastruktur";
      const updatedDate = p.updated_at.slice(0, 10);
      const budgetCeiling = Number(p.budget_ceiling);
      const realization = Number(p.realization);

      const defaultContract: ProjectContractInfo = {
        contractValue: budgetCeiling,
        startDate: p.start_date,
        endDate: p.end_date,
      };
      const defaultLocation: ProjectLocationDetail = {
        administrativeArea: regionName,
      };

      const contractorName = p.contractor ?? "Dalam Proses Tender";
      const stakeholders = safeArray<ProjectStakeholder>(p.stakeholders);
      const resolvedStakeholders: ProjectStakeholder[] =
        stakeholders.length > 0
          ? stakeholders
          : [
              { role: "Instansi Penanggung Jawab", name: agencyProfile.name },
              {
                role: "Pejabat Pembuat Komitmen (PPK)",
                name: agencyProfile.officerName,
              },
              { role: "Kontraktor Pelaksana", name: contractorName },
            ];

      return {
        id: p.id,
        code: p.code,
        name: p.name,
        category: categoryName,
        region: regionName,
        agency: agencyProfile.name,
        budgetCeiling,
        realization,
        progress: Number(p.progress),
        status: p.status as ProjectStatus,
        contractor: contractorName,
        startDate: p.start_date,
        endDate: p.end_date,
        latitude: Number(p.latitude),
        longitude: Number(p.longitude),
        fundingSource: p.funding_source ?? "APBD Provinsi Bali",
        description: p.description ?? "",
        imageUrl: p.image_url || "/assets/images/hero-bali-infra.jpg",
        isPlanned: p.is_planned,
        updatedAt: updatedDate,
        scopeOfWork: safeArray<string>(p.scope_of_work),
        stakeholders: resolvedStakeholders,
        contract: safeObject<ProjectContractInfo>(p.contract_info, defaultContract),
        locationDetail: safeObject<ProjectLocationDetail>(
          p.location_detail,
          defaultLocation
        ),
        supportingDocuments: safeArray<GovernmentProjectDocument>(
          p.supporting_documents
        ).map((doc) => {
          if (doc.fileUrl?.trim() || !doc.storagePath?.trim()) return doc;
          const { data: urlData } = ctx.supabase.storage
            .from("project-media")
            .getPublicUrl(doc.storagePath.trim().replace(/^project-media\//, ""));
          return {
            ...doc,
            fileUrl: urlData?.publicUrl || doc.fileUrl,
          };
        }),
        budgetData: parseBudgetData(
          p.budget_data,
          p.code,
          p.name,
          contractorName,
          budgetCeiling,
          realization,
          p.start_date,
          updatedDate
        ),
        updates: updatesByProject.get(p.id) ?? [],
      };
    });

    const mediaByReport = new Map<string, string>();
    const followUpPhotosByReport = new Map<
      string,
      Array<{ id: string; url: string; caption: string; uploadedAt: string }>
    >();

    for (const m of reportMediaRows) {
      const raw = m.file_path.trim();
      const resolvedUrl =
        raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")
          ? raw
          : ctx.supabase.storage
              .from("report-media")
              .getPublicUrl(raw.replace(/^report-media\//, "").replace(/^\/+/, "")).data
              .publicUrl;

      if (m.uploaded_by_role === "government") {
        const list = followUpPhotosByReport.get(m.report_id) ?? [];
        list.push({
          id: m.id,
          url: resolvedUrl,
          caption: m.caption || "Foto tindak lanjut instansi",
          uploadedAt: m.created_at,
        });
        followUpPhotosByReport.set(m.report_id, list);
      } else if (!mediaByReport.has(m.report_id)) {
        mediaByReport.set(m.report_id, resolvedUrl);
      }
    }

    const historiesByReport = new Map<string, GovernmentReportHistory[]>();
    for (const h of historyRows) {
      const list = historiesByReport.get(h.report_id) ?? [];
      list.push({
        id: h.id,
        reportId: h.report_id,
        previousStatus: h.previous_status,
        newStatus: h.new_status,
        notes: h.notes || "",
        updatedByName:
          (h.updated_by ? profileMap.get(h.updated_by)?.fullName : null) ||
          "Sistem SOROT",
        createdAt: h.created_at,
      });
      historiesByReport.set(h.report_id, list);
    }

    const reports: GovernmentReport[] = reportRows.map((r) => {
      const proj = projectLookup.get(r.project_id);
      const reporter = profileMap.get(r.user_id);

      return {
        id: r.id,
        projectId: r.project_id,
        projectCode: proj?.code ?? "-",
        projectName: proj?.name ?? "Proyek Instansi",
        reporterName: reporter?.fullName ?? "Warga Bali",
        reporterEmail: reporter?.email ?? "",
        title: r.title,
        description: r.description,
        location: r.location,
        category: r.category,
        priority: r.priority,
        status: r.status,
        moderationStatus: r.moderation_status,
        photoUrl:
          mediaByReport.get(r.id) ?? "/assets/images/project-drainage-bali.jpg",
        followUpPhotos: followUpPhotosByReport.get(r.id) ?? [],
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        histories: historiesByReport.get(r.id) ?? [],
      };
    });

    const feedbacks: GovernmentFeedback[] = feedbackRows.map((f) => {
      const proj = projectLookup.get(f.project_id);
      const citizen = profileMap.get(f.user_id);
      const responder = f.responded_by
        ? profileMap.get(f.responded_by)?.fullName
        : null;

      return {
        id: f.id,
        projectId: f.project_id,
        projectName: proj?.name ?? "Proyek Instansi",
        citizenName: citizen?.fullName ?? "Warga Bali",
        content: f.content,
        response: f.response,
        respondedByName: responder ?? (f.response ? agencyProfile.officerName : null),
        createdAt: f.created_at,
        updatedAt: f.updated_at,
      };
    });

    const availableRegions = Array.from(
      new Set(
        Array.from(lookups.regionsById.values()).filter(
          (name) => name.startsWith("Kabupaten ") || name.startsWith("Kota ")
        )
      )
    ).sort();
    const availableCategories = Array.from(
      new Set(Array.from(lookups.categoriesById.values()))
    ).sort();

    return {
      store: {
        agency: agencyProfile,
        projects,
        reports,
        feedbacks,
        availableRegions: availableRegions.length > 0 ? availableRegions : undefined,
        availableCategories: availableCategories.length > 0 ? availableCategories : undefined,
      },
      isLiveSupabase: true,
      sessionEmail: ctx.email,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memuat data Supabase.";
    return {
      store: getGovernmentDemoStore(),
      isLiveSupabase: false,
      notice: `Mode cadangan lokal aktif (${message}).`,
    };
  }
}

async function resolveRegionAndCategoryIds(
  ctx: GovernmentSessionContext,
  regionName: string,
  categoryName: string
): Promise<{ regionId: string; categoryId: string }> {
  if (cachedRegionsMap.size === 0 || cachedCategoriesMap.size === 0) {
    await ensureLookupMaps(ctx);
  }

  const regionId =
    cachedRegionsMap.get(regionName.toLowerCase()) ??
    Array.from(cachedRegionsMap.values())[0];

  const categoryId =
    cachedCategoriesMap.get(categoryName.toLowerCase()) ??
    Array.from(cachedCategoriesMap.values())[0];

  if (!regionId || !categoryId) {
    throw new Error("Master data wilayah atau kategori proyek belum tersedia.");
  }

  return { regionId, categoryId };
}

async function syncSupportingDocumentsMediaAndStorage(
  ctx: GovernmentSessionContext,
  projectId: string,
  nextDocs: GovernmentProjectDocument[],
  previousDocs: GovernmentProjectDocument[]
): Promise<{ error?: string }> {
  const nextPaths = new Set(
    nextDocs
      .map((doc) => (doc.storagePath || doc.fileUrl || "").trim())
      .filter(Boolean)
  );

  const { data: existingMediaRows, error: mediaFetchErr } = await ctx.supabase
    .from("project_media")
    .select("id, file_path, file_type")
    .eq("project_id", projectId)
    .eq("file_type", "application/pdf");

  if (mediaFetchErr) {
    return { error: `Gagal memeriksa referensi dokumen: ${mediaFetchErr.message}` };
  }

  const existingMedia = existingMediaRows ?? [];
  const existingMediaPaths = new Set(existingMedia.map((m) => m.file_path.trim()));

  const staleMediaIds = existingMedia
    .filter((m) => !nextPaths.has(m.file_path.trim()))
    .map((m) => m.id);

  if (staleMediaIds.length > 0) {
    const { error: deleteMediaErr } = await ctx.supabase
      .from("project_media")
      .delete()
      .in("id", staleMediaIds);
    if (deleteMediaErr) {
      return { error: `Gagal menghapus referensi dokumen lama: ${deleteMediaErr.message}` };
    }
  }

  const docsToInsert = nextDocs
    .map((doc) => ({
      doc,
      filePath: (doc.storagePath || doc.fileUrl || "").trim(),
    }))
    .filter((item) => item.filePath.length > 0 && !existingMediaPaths.has(item.filePath));

  if (docsToInsert.length > 0) {
    const { error: insertMediaErr } = await ctx.supabase.from("project_media").insert(
      docsToInsert.map(({ doc, filePath }) => ({
        project_id: projectId,
        file_path: filePath,
        file_type: "application/pdf",
        caption: doc.title,
      }))
    );
    if (insertMediaErr) {
      return { error: `Gagal menyimpan referensi dokumen baru: ${insertMediaErr.message}` };
    }
  }

  const removedStoragePaths = Array.from(
    new Set(
      previousDocs
        .map((doc) => doc.storagePath?.trim() || "")
        .filter(
          (path) =>
            path.length > 0 &&
            path.startsWith(`${ctx.agencyId}/`) &&
            !nextPaths.has(path)
        )
    )
  );

  if (removedStoragePaths.length > 0) {
    const safeToDelete: string[] = [];
    for (const path of removedStoragePaths) {
      const { data: otherRefs } = await ctx.supabase
        .from("project_media")
        .select("id")
        .neq("project_id", projectId)
        .eq("file_path", path)
        .limit(1);
      if (!otherRefs || otherRefs.length === 0) {
        safeToDelete.push(path);
      }
    }
    if (safeToDelete.length > 0) {
      await ctx.supabase.storage.from("project-media").remove(safeToDelete);
    }
  }

  return {};
}

export async function createGovernmentProjectAsync(
  values: ProjectFormValues,
  extras?: {
    imageUrl?: string;
    supportingDocuments?: GovernmentProjectDocument[];
  }
): Promise<GovernmentMutationResult<{ id: string }>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = createLocalProject(values, extras);
    return { data: { id: local.id }, isLiveSupabase: false };
  }

  try {
    const { regionId, categoryId } = await resolveRegionAndCategoryIds(
      ctx,
      values.region,
      values.category
    );

    const { data: agencyRow } = await ctx.supabase
      .from("agencies")
      .select("name, officer_name")
      .eq("id", ctx.agencyId)
      .single();

    const agencyName = agencyRow?.name ?? "Instansi Pemerintah";
    const officerName = agencyRow?.officer_name || ctx.officerName;

    const imageByCategory: Record<string, string> = {
      Drainase: "/assets/images/project-drainage-bali.jpg",
      "Air Bersih & Sanitasi": "/assets/images/project-drainage-bali.jpg",
      "Jalan & Jembatan": "/assets/images/project-road-bali.jpg",
      "Pendidikan & Kesehatan": "/assets/images/project-facility-bali.jpg",
    };

    const code = values.code.toUpperCase();
    const imageUrl =
      extras?.imageUrl ||
      imageByCategory[values.category] ||
      "/assets/images/hero-bali-infra.jpg";

    const stakeholders: ProjectStakeholder[] = [
      { role: "Instansi Penanggung Jawab", name: agencyName },
      { role: "Pejabat Pembuat Komitmen (PPK)", name: officerName },
      { role: "Kontraktor Pelaksana", name: values.contractor },
      ...(values.supervisorConsultant?.trim()
        ? [
            {
              role: "Konsultan Pengawas",
              name: values.supervisorConsultant.trim(),
            },
          ]
        : []),
    ];

    const contractInfo: ProjectContractInfo = {
      contractNumber: values.contractNumber?.trim() || undefined,
      procurementMethod: values.procurementMethod?.trim() || undefined,
      contractValue: values.budgetCeiling,
      startDate: values.startDate,
      endDate: values.endDate,
    };

    const locationDetail: ProjectLocationDetail = {
      addressOrArea: values.addressOrArea?.trim() || undefined,
      administrativeArea: values.region,
      corridorOrSegment: values.corridorOrSegment?.trim() || undefined,
    };

    const budgetData: GovernmentProjectBudgetData = {
      categories: [],
      expenditures: [],
      documents: [],
      revisions: [],
    };

    const supportingDocuments = extras?.supportingDocuments ?? [];
    const isPlanned = values.status === "planned";

    const { data: inserted, error } = await ctx.supabase
      .from("projects")
      .insert({
        code,
        name: values.name,
        category_id: categoryId,
        region_id: regionId,
        agency_id: ctx.agencyId,
        budget_ceiling: values.budgetCeiling,
        realization: 0,
        progress: values.status === "completed" ? 100 : 0,
        status: values.status,
        contractor: values.contractor,
        start_date: values.startDate,
        end_date: values.endDate,
        latitude: values.latitude,
        longitude: values.longitude,
        funding_source: values.fundingSource,
        description: values.description,
        is_planned: isPlanned,
        image_url: imageUrl,
        scope_of_work: parseScopeLines(values.scopeOfWorkText) as unknown as Json,
        stakeholders: stakeholders as unknown as Json,
        contract_info: contractInfo as unknown as Json,
        location_detail: locationDetail as unknown as Json,
        supporting_documents: supportingDocuments as unknown as Json,
        budget_data: budgetData as unknown as Json,
      })
      .select("id")
      .single();

    if (error || !inserted) {
      if (error?.code === "23505") {
        return {
          data: null,
          error: `Kode proyek ${code} sudah digunakan. Gunakan kode proyek yang berbeda.`,
          isLiveSupabase: true,
        };
      }
      return {
        data: null,
        error: error?.message || "Gagal menyimpan proyek baru ke database.",
        isLiveSupabase: true,
      };
    }

    const docsWithFile = supportingDocuments
      .map((doc) => ({
        doc,
        filePath: (doc.storagePath || doc.fileUrl || "").trim(),
      }))
      .filter((item) => item.filePath.length > 0);

    if (docsWithFile.length > 0) {
      const { error: mediaErr } = await ctx.supabase.from("project_media").insert(
        docsWithFile.map(({ doc, filePath }) => ({
          project_id: inserted.id,
          file_path: filePath,
          file_type: "application/pdf",
          caption: doc.title,
        }))
      );

      if (mediaErr) {
        await ctx.supabase
          .from("projects")
          .delete()
          .eq("id", inserted.id)
          .eq("agency_id", ctx.agencyId);
        return {
          data: null,
          error: `Gagal menyimpan referensi dokumen ke project_media: ${mediaErr.message}`,
          isLiveSupabase: true,
        };
      }
    }

    await logGovernmentActivity(ctx, "create_project", "project", inserted.id, {
      code,
      name: values.name,
    });

    void triggerClientCacheInvalidation({
      event: "project_mutation",
      projectCode: values.code,
    });
    return { data: { id: inserted.id }, isLiveSupabase: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Gagal membuat proyek.",
      isLiveSupabase: true,
    };
  }
}

export async function updateGovernmentProjectAsync(
  id: string,
  values: ProjectFormValues,
  extras?: {
    imageUrl?: string;
    supportingDocuments?: GovernmentProjectDocument[];
  }
): Promise<GovernmentMutationResult<{ id: string }>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = updateLocalProject(id, values, extras);
    return {
      data: local ? { id: local.id } : null,
      error: local ? undefined : "Proyek tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  try {
    const { regionId, categoryId } = await resolveRegionAndCategoryIds(
      ctx,
      values.region,
      values.category
    );

    const { data: agencyRow } = await ctx.supabase
      .from("agencies")
      .select("name, officer_name")
      .eq("id", ctx.agencyId)
      .single();

    const agencyName = agencyRow?.name ?? "Instansi Pemerintah";
    const officerName = agencyRow?.officer_name || ctx.officerName;

    const stakeholders: ProjectStakeholder[] = [
      { role: "Instansi Penanggung Jawab", name: agencyName },
      { role: "Pejabat Pembuat Komitmen (PPK)", name: officerName },
      { role: "Kontraktor Pelaksana", name: values.contractor },
      ...(values.supervisorConsultant?.trim()
        ? [
            {
              role: "Konsultan Pengawas",
              name: values.supervisorConsultant.trim(),
            },
          ]
        : []),
    ];

    const contractInfo: ProjectContractInfo = {
      contractNumber: values.contractNumber?.trim() || undefined,
      procurementMethod: values.procurementMethod?.trim() || undefined,
      contractValue: values.budgetCeiling,
      startDate: values.startDate,
      endDate: values.endDate,
    };

    const locationDetail: ProjectLocationDetail = {
      addressOrArea: values.addressOrArea?.trim() || undefined,
      administrativeArea: values.region,
      corridorOrSegment: values.corridorOrSegment?.trim() || undefined,
    };

    const updatePayload: Database["public"]["Tables"]["projects"]["Update"] = {
      code: values.code.toUpperCase(),
      name: values.name,
      category_id: categoryId,
      region_id: regionId,
      description: values.description,
      contractor: values.contractor,
      funding_source: values.fundingSource,
      budget_ceiling: values.budgetCeiling,
      start_date: values.startDate,
      end_date: values.endDate,
      latitude: values.latitude,
      longitude: values.longitude,
      status: values.isPlanned ? "planned" : values.status,
      is_planned: values.isPlanned,
      scope_of_work: parseScopeLines(values.scopeOfWorkText) as unknown as Json,
      stakeholders: stakeholders as unknown as Json,
      contract_info: contractInfo as unknown as Json,
      location_detail: locationDetail as unknown as Json,
    };

    if (extras?.imageUrl) {
      updatePayload.image_url = extras.imageUrl;
    }
    let previousDocs: GovernmentProjectDocument[] = [];
    if (extras?.supportingDocuments) {
      const { data: existingRow } = await ctx.supabase
        .from("projects")
        .select("supporting_documents")
        .eq("id", id)
        .eq("agency_id", ctx.agencyId)
        .maybeSingle();
      previousDocs = safeArray<GovernmentProjectDocument>(existingRow?.supporting_documents);
      updatePayload.supporting_documents =
        extras.supportingDocuments as unknown as Json;
    }

    const { error } = await ctx.supabase
      .from("projects")
      .update(updatePayload)
      .eq("id", id)
      .eq("agency_id", ctx.agencyId);

    if (error) {
      return { data: null, error: error.message, isLiveSupabase: true };
    }

    if (extras?.supportingDocuments) {
      const syncResult = await syncSupportingDocumentsMediaAndStorage(
        ctx,
        id,
        extras.supportingDocuments,
        previousDocs
      );
      if (syncResult.error) {
        await ctx.supabase
          .from("projects")
          .update({ supporting_documents: previousDocs as unknown as Json })
          .eq("id", id)
          .eq("agency_id", ctx.agencyId);
        return { data: null, error: syncResult.error, isLiveSupabase: true };
      }
    }

    await logGovernmentActivity(ctx, "update_project", "project", id, {
      code: values.code.toUpperCase(),
      name: values.name,
    });

    void triggerClientCacheInvalidation({
      event: "project_mutation",
      projectCode: values.code,
    });
    return { data: { id }, isLiveSupabase: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Gagal memperbarui proyek.",
      isLiveSupabase: true,
    };
  }
}

export async function addGovernmentProjectDocumentAsync(
  projectId: string,
  document: Omit<GovernmentProjectDocument, "id" | "publishedAt">
): Promise<GovernmentMutationResult<GovernmentProjectDocument>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const updated = addLocalProjectDocument(projectId, document);
    return {
      data: updated?.supportingDocuments[0] ?? null,
      error: updated ? undefined : "Proyek tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  const { data: project, error: fetchErr } = await ctx.supabase
    .from("projects")
    .select("supporting_documents")
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId)
    .single();

  if (fetchErr || !project) {
    return {
      data: null,
      error: fetchErr?.message || "Proyek tidak ditemukan.",
      isLiveSupabase: true,
    };
  }

  const resolvedFilePath = (document.storagePath || document.fileUrl || "").trim();
  if (!resolvedFilePath) {
    return {
      data: null,
      error: "Berkas dokumen wajib diunggah ke Storage terlebih dahulu.",
      isLiveSupabase: true,
    };
  }

  const existingDocs = safeArray<GovernmentProjectDocument>(
    project.supporting_documents
  );
  const nextDoc: GovernmentProjectDocument = {
    ...document,
    id: `pdoc-${Date.now()}`,
    publishedAt: new Date().toISOString().slice(0, 10),
  };

  const { error: updateErr } = await ctx.supabase
    .from("projects")
    .update({
      supporting_documents: [nextDoc, ...existingDocs] as unknown as Json,
    })
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId);

  if (updateErr) {
    return { data: null, error: updateErr.message, isLiveSupabase: true };
  }

  const { error: mediaErr } = await ctx.supabase.from("project_media").insert({
    project_id: projectId,
    file_path: resolvedFilePath,
    file_type: "application/pdf",
    caption: nextDoc.title,
  });

  if (mediaErr) {
    await ctx.supabase
      .from("projects")
      .update({ supporting_documents: existingDocs as unknown as Json })
      .eq("id", projectId)
      .eq("agency_id", ctx.agencyId);
    return {
      data: null,
      error: `Gagal mencatat dokumen ke project_media: ${mediaErr.message}`,
      isLiveSupabase: true,
    };
  }

  await logGovernmentActivity(ctx, "add_project_document", "project", projectId, {
    title: nextDoc.title,
    docType: nextDoc.docType,
  });

  void triggerClientCacheInvalidation({ event: "project_mutation" });
  return { data: nextDoc, isLiveSupabase: true };
}

export async function removeGovernmentProjectDocumentAsync(
  projectId: string,
  documentId: string
): Promise<GovernmentMutationResult<boolean>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const updated = removeLocalProjectDocument(projectId, documentId);
    return {
      data: Boolean(updated),
      error: updated ? undefined : "Proyek tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  const { data: project, error: fetchErr } = await ctx.supabase
    .from("projects")
    .select("supporting_documents")
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId)
    .single();

  if (fetchErr || !project) {
    return {
      data: null,
      error: fetchErr?.message || "Proyek tidak ditemukan.",
      isLiveSupabase: true,
    };
  }

  const existingDocs = safeArray<GovernmentProjectDocument>(
    project.supporting_documents
  );
  const filtered = existingDocs.filter((doc) => doc.id !== documentId);

  const { error: updateErr } = await ctx.supabase
    .from("projects")
    .update({ supporting_documents: filtered as unknown as Json })
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId);

  if (updateErr) {
    return { data: null, error: updateErr.message, isLiveSupabase: true };
  }

  await syncSupportingDocumentsMediaAndStorage(ctx, projectId, filtered, existingDocs);

  await logGovernmentActivity(
    ctx,
    "remove_project_document",
    "project",
    projectId,
    { documentId }
  );

  void triggerClientCacheInvalidation({ event: "project_mutation" });
  return { data: true, isLiveSupabase: true };
}

export async function updateGovernmentProjectProgressAsync(
  id: string,
  values: ProjectProgressValues,
  extras?: {
    photos?: TimelinePhoto[];
    documents?: TimelineDocument[];
  }
): Promise<GovernmentMutationResult<{ progress: number }>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = updateLocalProjectProgress(id, values, extras);
    return {
      data: local.project ? { progress: local.project.progress } : null,
      error: local.error,
      isLiveSupabase: false,
    };
  }

  const { data: existing, error: fetchErr } = await ctx.supabase
    .from("projects")
    .select("id, progress, status")
    .eq("id", id)
    .eq("agency_id", ctx.agencyId)
    .single();

  if (fetchErr || !existing) {
    return {
      data: null,
      error: fetchErr?.message || "Proyek tidak ditemukan.",
      isLiveSupabase: true,
    };
  }

  if (values.progress < Number(existing.progress)) {
    return {
      data: null,
      error: `Progres fisik tidak boleh diturunkan dari nilai saat ini (${existing.progress}%).`,
      isLiveSupabase: true,
    };
  }

  const { error: insertErr } = await ctx.supabase
    .from("project_updates")
    .insert({
      project_id: id,
      progress: values.progress,
      notes: values.notes,
      title: values.title,
      stage_label: values.stageLabel,
      evidence_caption: values.evidenceCaption || null,
      photos: (extras?.photos ?? []) as unknown as Json,
      documents: (extras?.documents ?? []) as unknown as Json,
      updated_by: ctx.userId,
    });

  if (insertErr) {
    return { data: null, error: insertErr.message, isLiveSupabase: true };
  }

  const nextStatus: ProjectStatus =
    values.progress >= 100
      ? "completed"
      : existing.status === "planned" && values.progress > 0
        ? "ongoing"
        : (existing.status as ProjectStatus);

  const { error: updateErr } = await ctx.supabase
    .from("projects")
    .update({
      progress: values.progress,
      status: nextStatus,
      is_planned: nextStatus === "planned",
    })
    .eq("id", id)
    .eq("agency_id", ctx.agencyId);

  if (updateErr) {
    return { data: null, error: updateErr.message, isLiveSupabase: true };
  }

  await logGovernmentActivity(ctx, "update_progress", "project", id, {
    progress: values.progress,
    stage: values.stageLabel,
  });

  void triggerClientCacheInvalidation({ event: "project_mutation" });
  return { data: { progress: values.progress }, isLiveSupabase: true };
}

export async function updateGovernmentProjectBudgetAsync(
  id: string,
  values: ProjectBudgetValues,
  updatedCategories?: BudgetAllocationCategory[]
): Promise<GovernmentMutationResult<{ budgetCeiling: number; realization: number }>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = updateLocalProjectBudget(id, values, updatedCategories);
    return {
      data: local
        ? { budgetCeiling: local.budgetCeiling, realization: local.realization }
        : null,
      error: local ? undefined : "Proyek tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  const { data: existing, error: fetchErr } = await ctx.supabase
    .from("projects")
    .select(
      "id, code, name, contractor, budget_ceiling, realization, progress, status, start_date, end_date, updated_at, contract_info, budget_data"
    )
    .eq("id", id)
    .eq("agency_id", ctx.agencyId)
    .single();

  if (fetchErr || !existing) {
    return {
      data: null,
      error: fetchErr?.message || "Proyek tidak ditemukan.",
      isLiveSupabase: true,
    };
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const currentBudget = parseBudgetData(
    existing.budget_data,
    existing.code,
    existing.name,
    existing.contractor ?? "Dalam Proses Tender",
    Number(existing.budget_ceiling),
    Number(existing.realization),
    existing.start_date,
    existing.updated_at.slice(0, 10)
  );

  const normalizedCategories =
    updatedCategories && updatedCategories.length > 0
      ? updatedCategories.map((cat) => ({
          ...cat,
          name: cat.name.trim() || "Pos Anggaran",
          allocated: Math.max(0, Number(cat.allocated) || 0),
          realized: Math.max(0, Number(cat.realized) || 0),
        }))
      : currentBudget.categories;

  const resolvedBudgetCeiling =
    updatedCategories && updatedCategories.length > 0
      ? normalizedCategories.reduce((sum, cat) => sum + cat.allocated, 0)
      : values.budgetCeiling;

  if (resolvedBudgetCeiling < 1_000_000) {
    return {
      data: null,
      error: "Total pagu anggaran dari seluruh kategori minimal Rp 1.000.000.",
      isLiveSupabase: true,
    };
  }

  const revisions: BudgetRevisionRecord[] =
    resolvedBudgetCeiling !== Number(existing.budget_ceiling)
      ? [
          {
            id: `rev-${Date.now()}`,
            revisionDate: todayIso,
            previousCeiling: Number(existing.budget_ceiling),
            revisedCeiling: resolvedBudgetCeiling,
            reason: values.notes,
            documentTitle: "Adendum Penyesuaian Pagu Kontrak",
          },
          ...currentBudget.revisions,
        ]
      : currentBudget.revisions;

  const nextBudgetData: GovernmentProjectBudgetData = {
    ...currentBudget,
    categories: normalizedCategories,
    revisions,
  };

  const nextContract = safeObject<ProjectContractInfo>(existing.contract_info, {
    contractValue: resolvedBudgetCeiling,
    startDate: existing.start_date,
    endDate: existing.end_date,
  });
  nextContract.contractValue = resolvedBudgetCeiling;

  const { error: updateErr } = await ctx.supabase
    .from("projects")
    .update({
      budget_ceiling: resolvedBudgetCeiling,
      realization: values.realization,
      contract_info: nextContract as unknown as Json,
      budget_data: nextBudgetData as unknown as Json,
    })
    .eq("id", id)
    .eq("agency_id", ctx.agencyId);

  if (updateErr) {
    return { data: null, error: updateErr.message, isLiveSupabase: true };
  }

  // Record non-decreasing update note on project_updates
  await ctx.supabase.from("project_updates").insert({
    project_id: id,
    progress: Number(existing.progress),
    notes: `[Pembaruan Anggaran] ${values.notes}`,
    title: "Pembaruan Pagu & Realisasi Anggaran",
    stage_label: existing.status === "completed" ? "Penyelesaian" : "Pelaksanaan",
    photos: [] as unknown as Json,
    documents: [] as unknown as Json,
    updated_by: ctx.userId,
  });

  await logGovernmentActivity(ctx, "update_budget", "project", id, {
    budgetCeiling: resolvedBudgetCeiling,
    realization: values.realization,
    overrun: values.realization > resolvedBudgetCeiling,
  });

  void triggerClientCacheInvalidation({ event: "project_mutation" });
  return {
    data: {
      budgetCeiling: resolvedBudgetCeiling,
      realization: values.realization,
    },
    isLiveSupabase: true,
  };
}

export async function addGovernmentBudgetExpenditureAsync(
  projectId: string,
  values: BudgetExpenditureValues,
  syncTotalRealization = true
): Promise<GovernmentMutationResult<BudgetExpenditureRecord>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = addLocalBudgetExpenditure(
      projectId,
      values,
      syncTotalRealization
    );
    return {
      data: local?.budgetData.expenditures[0] ?? null,
      error: local ? undefined : "Proyek tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  const { data: existing, error: fetchErr } = await ctx.supabase
    .from("projects")
    .select(
      "id, code, name, contractor, budget_ceiling, realization, start_date, updated_at, budget_data"
    )
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId)
    .single();

  if (fetchErr || !existing) {
    return {
      data: null,
      error: fetchErr?.message || "Proyek tidak ditemukan.",
      isLiveSupabase: true,
    };
  }

  const currentBudget = parseBudgetData(
    existing.budget_data,
    existing.code,
    existing.name,
    existing.contractor ?? "Dalam Proses Tender",
    Number(existing.budget_ceiling),
    Number(existing.realization),
    existing.start_date,
    existing.updated_at.slice(0, 10)
  );

  const category = currentBudget.categories.find(
    (cat) => cat.id === values.categoryId
  );

  const nextExpenditure: BudgetExpenditureRecord = {
    id: `exp-${Date.now()}`,
    title: values.title,
    date: values.date,
    amount: values.amount,
    categoryId: values.categoryId,
    categoryName: category?.name ?? "Belanja Proyek",
    description: values.description,
    vendor: values.vendor?.trim() || existing.contractor || "Kontraktor Pelaksana",
    documentTitle: values.documentTitle?.trim() || undefined,
    documentType: values.documentType?.trim() || "Bukti Pencairan",
  };

  const nextExpenditures = [nextExpenditure, ...currentBudget.expenditures];
  const nextCategories = currentBudget.categories.map((cat) => {
    const sumForCat = nextExpenditures
      .filter((item) => item.categoryId === cat.id)
      .reduce((acc, item) => acc + item.amount, 0);
    return { ...cat, realized: sumForCat };
  });

  const totalFromExpenditures = nextExpenditures.reduce(
    (acc, item) => acc + item.amount,
    0
  );
  const nextRealization = syncTotalRealization
    ? totalFromExpenditures
    : Number(existing.realization);

  const nextBudgetData: GovernmentProjectBudgetData = {
    ...currentBudget,
    categories: nextCategories,
    expenditures: nextExpenditures,
  };

  const { error: updateErr } = await ctx.supabase
    .from("projects")
    .update({
      realization: nextRealization,
      budget_data: nextBudgetData as unknown as Json,
    })
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId);

  if (updateErr) {
    return { data: null, error: updateErr.message, isLiveSupabase: true };
  }

  await logGovernmentActivity(ctx, "add_budget_expenditure", "project", projectId, {
    title: values.title,
    amount: values.amount,
  });

  void triggerClientCacheInvalidation({ event: "project_mutation" });
  return { data: nextExpenditure, isLiveSupabase: true };
}

export async function removeGovernmentBudgetExpenditureAsync(
  projectId: string,
  expenditureId: string
): Promise<GovernmentMutationResult<boolean>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = removeLocalBudgetExpenditure(projectId, expenditureId);
    return {
      data: Boolean(local),
      error: local ? undefined : "Proyek tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  const { data: existing, error: fetchErr } = await ctx.supabase
    .from("projects")
    .select(
      "id, code, name, contractor, budget_ceiling, realization, start_date, updated_at, budget_data"
    )
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId)
    .single();

  if (fetchErr || !existing) {
    return {
      data: null,
      error: fetchErr?.message || "Proyek tidak ditemukan.",
      isLiveSupabase: true,
    };
  }

  const currentBudget = parseBudgetData(
    existing.budget_data,
    existing.code,
    existing.name,
    existing.contractor ?? "Dalam Proses Tender",
    Number(existing.budget_ceiling),
    Number(existing.realization),
    existing.start_date,
    existing.updated_at.slice(0, 10)
  );

  const target = currentBudget.expenditures.find(
    (item) => item.id === expenditureId
  );
  if (!target) {
    void triggerClientCacheInvalidation({ event: "project_mutation" });
  return { data: true, isLiveSupabase: true };
  }

  const nextExpenditures = currentBudget.expenditures.filter(
    (item) => item.id !== expenditureId
  );
  const nextCategories = currentBudget.categories.map((cat) => {
    const sumForCat = nextExpenditures
      .filter((item) => item.categoryId === cat.id)
      .reduce((acc, item) => acc + item.amount, 0);
    return { ...cat, realized: sumForCat };
  });
  const nextRealization = nextExpenditures.reduce((acc, item) => acc + item.amount, 0);

  const nextBudgetData: GovernmentProjectBudgetData = {
    ...currentBudget,
    categories: nextCategories,
    expenditures: nextExpenditures,
  };

  const { error: updateErr } = await ctx.supabase
    .from("projects")
    .update({
      realization: nextRealization,
      budget_data: nextBudgetData as unknown as Json,
    })
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId);

  if (updateErr) {
    return { data: null, error: updateErr.message, isLiveSupabase: true };
  }

  await logGovernmentActivity(
    ctx,
    "remove_budget_expenditure",
    "project",
    projectId,
    { expenditureId }
  );

  void triggerClientCacheInvalidation({ event: "project_mutation" });
  return { data: true, isLiveSupabase: true };
}

export async function addGovernmentBudgetDocumentAsync(
  projectId: string,
  doc: Omit<BudgetDocumentItem, "id" | "publishedAt">
): Promise<GovernmentMutationResult<BudgetDocumentItem>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = addLocalBudgetDocument(projectId, doc);
    return {
      data: local?.budgetData.documents[0] ?? null,
      error: local ? undefined : "Proyek tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  const { data: existing, error: fetchErr } = await ctx.supabase
    .from("projects")
    .select(
      "id, code, name, contractor, budget_ceiling, realization, start_date, updated_at, budget_data"
    )
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId)
    .single();

  if (fetchErr || !existing) {
    return {
      data: null,
      error: fetchErr?.message || "Proyek tidak ditemukan.",
      isLiveSupabase: true,
    };
  }

  const currentBudget = parseBudgetData(
    existing.budget_data,
    existing.code,
    existing.name,
    existing.contractor ?? "Dalam Proses Tender",
    Number(existing.budget_ceiling),
    Number(existing.realization),
    existing.start_date,
    existing.updated_at.slice(0, 10)
  );

  const nextDoc: BudgetDocumentItem = {
    ...doc,
    id: `bdoc-${Date.now()}`,
    publishedAt: new Date().toISOString().slice(0, 10),
  };

  const nextBudgetData: GovernmentProjectBudgetData = {
    ...currentBudget,
    documents: [nextDoc, ...currentBudget.documents],
  };

  const { error: updateErr } = await ctx.supabase
    .from("projects")
    .update({ budget_data: nextBudgetData as unknown as Json })
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId);

  if (updateErr) {
    return { data: null, error: updateErr.message, isLiveSupabase: true };
  }

  if (nextDoc.storagePath || nextDoc.fileUrl) {
    await ctx.supabase.from("project_media").insert({
      project_id: projectId,
      file_path: nextDoc.storagePath || nextDoc.fileUrl || "",
      file_type: "application/pdf",
      caption: `[${nextDoc.docType}] ${nextDoc.title}`,
    });
  }

  await logGovernmentActivity(ctx, "add_budget_document", "project", projectId, {
    title: nextDoc.title,
    docType: nextDoc.docType,
  });

  void triggerClientCacheInvalidation({ event: "project_mutation" });
  return { data: nextDoc, isLiveSupabase: true };
}

export async function removeGovernmentBudgetDocumentAsync(
  projectId: string,
  docId: string
): Promise<GovernmentMutationResult<boolean>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = removeLocalBudgetDocument(projectId, docId);
    return {
      data: Boolean(local),
      error: local ? undefined : "Proyek tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  const { data: existing, error: fetchErr } = await ctx.supabase
    .from("projects")
    .select(
      "id, code, name, contractor, budget_ceiling, realization, start_date, updated_at, budget_data"
    )
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId)
    .single();

  if (fetchErr || !existing) {
    return {
      data: null,
      error: fetchErr?.message || "Proyek tidak ditemukan.",
      isLiveSupabase: true,
    };
  }

  const currentBudget = parseBudgetData(
    existing.budget_data,
    existing.code,
    existing.name,
    existing.contractor ?? "Dalam Proses Tender",
    Number(existing.budget_ceiling),
    Number(existing.realization),
    existing.start_date,
    existing.updated_at.slice(0, 10)
  );

  const nextBudgetData: GovernmentProjectBudgetData = {
    ...currentBudget,
    documents: currentBudget.documents.filter((item) => item.id !== docId),
  };

  const { error: updateErr } = await ctx.supabase
    .from("projects")
    .update({ budget_data: nextBudgetData as unknown as Json })
    .eq("id", projectId)
    .eq("agency_id", ctx.agencyId);

  if (updateErr) {
    return { data: null, error: updateErr.message, isLiveSupabase: true };
  }

  await logGovernmentActivity(
    ctx,
    "remove_budget_document",
    "project",
    projectId,
    { docId }
  );

  void triggerClientCacheInvalidation({ event: "project_mutation" });
  return { data: true, isLiveSupabase: true };
}

export async function updateGovernmentReportStatusAsync(
  id: string,
  values: ReportActionValues,
  extras?: {
    responseImages?: Array<{
      storagePath: string;
      publicUrl: string;
      caption?: string;
    }>;
  }
): Promise<GovernmentMutationResult<{ status: string }>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = updateLocalReportStatus(id, values);
    return {
      data: local ? { status: local.status } : null,
      error: local ? undefined : "Laporan tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  const { data: existing, error: fetchErr } = await ctx.supabase
    .from("reports")
    .select("id, status")
    .eq("id", id)
    .single();

  if (fetchErr || !existing) {
    return {
      data: null,
      error: fetchErr?.message || "Laporan tidak ditemukan.",
      isLiveSupabase: true,
    };
  }

  const allowedTransitions: Record<string, string[]> = {
    received: ["verified", "rejected"],
    verified: ["in_progress", "rejected"],
    in_progress: ["resolved"],
    resolved: [],
    rejected: [],
  };
  const allowedNext = allowedTransitions[existing.status] ?? [];
  if (!allowedNext.includes(values.status)) {
    return {
      data: null,
      error: "Perubahan status harus mengikuti alur verifikasi secara berurutan.",
      isLiveSupabase: true,
    };
  }

  const { error: updateErr } = await ctx.supabase
    .from("reports")
    .update({
      status: values.status,
      priority: values.priority,
    })
    .eq("id", id);

  if (updateErr) {
    return { data: null, error: updateErr.message, isLiveSupabase: true };
  }

  const { error: histErr } = await ctx.supabase
    .from("report_status_histories")
    .insert({
      report_id: id,
      previous_status: existing.status,
      new_status: values.status,
      notes: values.notes,
      updated_by: ctx.userId,
    });

  if (histErr) {
    return { data: null, error: histErr.message, isLiveSupabase: true };
  }

  const responseImages = extras?.responseImages ?? [];
  if (responseImages.length > 0) {
    const { error: mediaErr } = await ctx.supabase.from("report_media").insert(
      responseImages.map((img) => ({
        report_id: id,
        file_path: img.storagePath,
        uploaded_by_role: "government",
        uploaded_by: ctx.userId,
        caption: img.caption?.trim() || "Foto bukti tindak lanjut instansi",
      }))
    );

    if (mediaErr) {
      return {
        data: null,
        error: `Status tersimpan, namun gagal mencatat foto tanggapan: ${mediaErr.message}`,
        isLiveSupabase: true,
      };
    }
  }

  await logGovernmentActivity(ctx, "update_report_status", "report", id, {
    previousStatus: existing.status,
    status: values.status,
    priority: values.priority,
  });

  void triggerClientCacheInvalidation({ event: "report_mutation" });
  return { data: { status: values.status }, isLiveSupabase: true };
}

export async function replyToGovernmentFeedbackAsync(
  id: string,
  response: string
): Promise<GovernmentMutationResult<{ id: string }>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    const local = replyLocalFeedback(id, response);
    return {
      data: local ? { id: local.id } : null,
      error: local ? undefined : "Masukan tidak ditemukan.",
      isLiveSupabase: false,
    };
  }

  const { error } = await ctx.supabase
    .from("feedbacks")
    .update({
      response: response.trim(),
      responded_by: ctx.userId,
    })
    .eq("id", id);

  if (error) {
    return { data: null, error: error.message, isLiveSupabase: true };
  }

  await logGovernmentActivity(ctx, "reply_feedback", "feedback", id, {
    length: response.trim().length,
  });

  void triggerClientCacheInvalidation({ event: "feedback_mutation" });
  return { data: { id }, isLiveSupabase: true };
}

export interface AgencyProfileUpdateValues {
  shortName?: string;
  agencyLevel?: "provinsi" | "kabupaten" | "kota";
  description?: string;
  officerName: string;
  officerNip?: string;
  officerTitle: string;
  phone: string;
  website?: string;
  serviceHours?: string;
  address: string;
}

export async function getGovernmentAgencySkSignedUrl(
  rawPath: string | null | undefined
): Promise<string | null> {
  if (!rawPath) return null;
  const cleanPath = rawPath.trim().replace(/^agency-docs\//i, "").replace(/^\/+/, "");
  if (!cleanPath) return null;
  try {
    const ctx = await ensureGovernmentSession(false);
    if (!ctx) return null;
    const { data, error } = await ctx.supabase.storage
      .from("agency-docs")
      .createSignedUrl(cleanPath, 60);
    if (error || !data?.signedUrl) return null;
    return data.signedUrl;
  } catch {
    return null;
  }
}

export async function updateGovernmentAgencyProfileAsync(
  values: AgencyProfileUpdateValues
): Promise<GovernmentMutationResult<AgencyProfileUpdateValues>> {
  const ctx = await ensureGovernmentSession(true);
  if (!ctx) {
    return {
      data: null,
      error: "Perubahan profil instansi memerlukan koneksi Supabase aktif.",
      isLiveSupabase: false,
    };
  }

  const { error } = await ctx.supabase
    .from("agencies")
    .update({
      short_name: values.shortName?.trim() || undefined,
      agency_level: values.agencyLevel || undefined,
      description: values.description?.trim() ?? "",
      officer_name: values.officerName.trim(),
      officer_nip: values.officerNip?.trim() ?? "",
      officer_title: values.officerTitle.trim(),
      phone: values.phone.trim(),
      website: values.website?.trim() ?? "",
      service_hours: values.serviceHours?.trim() || "Senin – Jumat, 08.00 – 16.00 WITA",
      address: values.address.trim(),
    })
    .eq("id", ctx.agencyId);

  if (error) {
    return { data: null, error: error.message, isLiveSupabase: true };
  }

  await logGovernmentActivity(ctx, "update_agency_profile", "agency", ctx.agencyId, {
    officerName: values.officerName.trim(),
  });

  void triggerClientCacheInvalidation({ event: "agency_mutation" });
  return { data: values, isLiveSupabase: true };
}
