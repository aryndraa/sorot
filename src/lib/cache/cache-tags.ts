import { revalidatePath, revalidateTag } from "next/cache";

export const SOROT_CACHE_TAGS = {
  projects: "sorot:projects",
  projectDetail: (codeOrId: string) => `sorot:project:${codeOrId}`,
  planned: "sorot:planned",
  map: "sorot:map",
  homepage: "sorot:homepage",
  news: "sorot:news",
  newsArticle: (slug: string) => `sorot:news:${slug}`,
  categories: "sorot:categories",
  regions: "sorot:regions",
  agencies: "sorot:agencies",
  feedbacks: "sorot:feedbacks",
} as const;

export const SOROT_CACHE_TTL = {
  /** Reference data (categories, regions, agencies) — 1 hour */
  referenceSeconds: 3600,
  /** Public news & articles — 15 minutes */
  newsSeconds: 900,
  /** Public projects, planned projects, maps, homepage — 5 minutes */
  projectsSeconds: 300,
} as const;

export type SorotCacheInvalidationEvent =
  | { event: "project_mutation"; projectCode?: string }
  | { event: "news_mutation"; slug?: string }
  | { event: "category_mutation" }
  | { event: "region_mutation" }
  | { event: "agency_mutation"; agencyId?: string }
  | { event: "feedback_mutation"; projectCode?: string }
  | { event: "report_mutation"; projectCode?: string };

/**
 * Centralized cross-panel cache invalidation.
 * Must only be invoked AFTER a database mutation succeeds.
 */
export function invalidateSorotCache(payload: SorotCacheInvalidationEvent): void {
  const tags = new Set<string>();
  const paths = new Set<string>();

  switch (payload.event) {
    case "project_mutation": {
      tags.add(SOROT_CACHE_TAGS.projects);
      tags.add(SOROT_CACHE_TAGS.planned);
      tags.add(SOROT_CACHE_TAGS.map);
      tags.add(SOROT_CACHE_TAGS.homepage);
      if (payload.projectCode) {
        tags.add(SOROT_CACHE_TAGS.projectDetail(payload.projectCode));
        paths.add(`/projects/${payload.projectCode}`);
      }
      paths.add("/");
      paths.add("/projects");
      paths.add("/planned");
      paths.add("/map");
      paths.add("/admin/dashboard");
      paths.add("/admin/projects");
      paths.add("/admin/oversight");
      break;
    }

    case "news_mutation": {
      tags.add(SOROT_CACHE_TAGS.news);
      tags.add(SOROT_CACHE_TAGS.homepage);
      if (payload.slug) {
        tags.add(SOROT_CACHE_TAGS.newsArticle(payload.slug));
        paths.add(`/news/${payload.slug}`);
      }
      paths.add("/");
      paths.add("/news");
      paths.add("/admin/news");
      break;
    }

    case "category_mutation": {
      tags.add(SOROT_CACHE_TAGS.categories);
      tags.add(SOROT_CACHE_TAGS.projects);
      tags.add(SOROT_CACHE_TAGS.planned);
      tags.add(SOROT_CACHE_TAGS.map);
      tags.add(SOROT_CACHE_TAGS.homepage);
      paths.add("/");
      paths.add("/projects");
      paths.add("/planned");
      paths.add("/map");
      paths.add("/admin/categories");
      paths.add("/admin/projects");
      paths.add("/government/projects");
      break;
    }

    case "region_mutation": {
      tags.add(SOROT_CACHE_TAGS.regions);
      tags.add(SOROT_CACHE_TAGS.projects);
      tags.add(SOROT_CACHE_TAGS.planned);
      tags.add(SOROT_CACHE_TAGS.map);
      tags.add(SOROT_CACHE_TAGS.homepage);
      paths.add("/");
      paths.add("/projects");
      paths.add("/planned");
      paths.add("/map");
      paths.add("/admin/regions");
      paths.add("/admin/projects");
      paths.add("/government/projects");
      break;
    }

    case "agency_mutation": {
      tags.add(SOROT_CACHE_TAGS.agencies);
      tags.add(SOROT_CACHE_TAGS.projects);
      tags.add(SOROT_CACHE_TAGS.planned);
      tags.add(SOROT_CACHE_TAGS.map);
      tags.add(SOROT_CACHE_TAGS.homepage);
      paths.add("/");
      paths.add("/projects");
      paths.add("/planned");
      paths.add("/map");
      paths.add("/government");
      paths.add("/admin/dashboard");
      paths.add("/admin/agencies");
      paths.add("/admin/agencies/verification");
      if (payload.agencyId) {
        paths.add(`/admin/agencies/${payload.agencyId}`);
      }
      break;
    }

    case "feedback_mutation": {
      tags.add(SOROT_CACHE_TAGS.feedbacks);
      if (payload.projectCode) {
        tags.add(SOROT_CACHE_TAGS.projectDetail(payload.projectCode));
        paths.add(`/projects/${payload.projectCode}`);
      }
      paths.add("/projects");
      paths.add("/government/feedbacks");
      paths.add("/admin/dashboard");
      paths.add("/admin/reports");
      break;
    }

    case "report_mutation": {
      tags.add(SOROT_CACHE_TAGS.projects);
      tags.add(SOROT_CACHE_TAGS.homepage);
      if (payload.projectCode) {
        tags.add(SOROT_CACHE_TAGS.projectDetail(payload.projectCode));
        paths.add(`/projects/${payload.projectCode}`);
      }
      paths.add("/government/reports");
      paths.add("/admin/dashboard");
      paths.add("/admin/reports");
      break;
    }
  }

  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of paths) {
    revalidatePath(path);
  }
}
