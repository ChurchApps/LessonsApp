import { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { Stats } from "./components/Stats";
import { preload } from "react-dom";
import { Container } from "@mui/material";
import { ApiHelper } from "@churchapps/apphelper";
import { HomeAbout } from "@/app/components/HomeAbout";
import { HomeConnect } from "@/app/components/HomeConnect";
import { HomeHero } from "@/app/components/HomeHero";
import { HomeTestimonials } from "@/app/components/HomeTestimonials";
import { Programs } from "@/app/components/Programs";
import { SITE_URL, WEBSITE_ID, SeoHelper } from "@/helpers/SeoHelper";
import { slugPath } from "@/helpers/slugPath";
import { Layout } from "@/components/Layout";
import { EnvironmentHelper } from "@/helpers/EnvironmentHelper";
import { MetaHelper } from "@/helpers/MetaHelper";
import { ProgramInterface, StudyInterface, ProviderStatsInterface } from "@/helpers/interfaces";
import { FloatingSupportWrapper } from "./components/FloatingSupportWrapper";

const loadData = async () => {
  EnvironmentHelper.init();
  const [programs, studies, stats]: [ProgramInterface[], StudyInterface[], ProviderStatsInterface | undefined] = await Promise.all([
    ApiHelper.getAnonymous("/programs/public", "LessonsApi"),
    ApiHelper.getAnonymous("/studies/public", "LessonsApi"),
    ApiHelper.getAnonymous("/providers/stats", "LessonsApi").catch(() => undefined)
  ]);
  return { programs, studies, stats, errorMessage: "" };
};

// loadData throws on failure so a failed load is never cached.
const loadSharedData = async () => {
  try {
    return await unstable_cache(loadData, ["/home"], { tags: ["all"], revalidate: 3600 })();
  } catch (error: unknown) {
    return { programs: [], studies: [], stats: undefined, errorMessage: String(error) };
  }
};

export async function generateMetadata(): Promise<Metadata> { return MetaHelper.getMetaData(); }

export default async function Home() {
  const { programs, studies, stats, errorMessage } = await loadSharedData();

  // Let Next retry a failed load instead of caching an error as the homepage.
  if (errorMessage) throw new Error(errorMessage);

  const catalog = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free Sunday School Lessons and Church Curriculum",
    url: SITE_URL + "/",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: programs.filter(p => p.slug && p.name).map((program, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: SeoHelper.cleanName(program.name),
        url: SITE_URL + slugPath(program.slug)
      }))
    }
  };

  // The hero background is the desktop LCP element; CSS backgrounds are otherwise discovered late.
  preload("/images/home/home-hero.webp", { as: "image", fetchPriority: "high" });

  return (
    <Layout withoutNavbar>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SeoHelper.jsonLd(catalog) }} />
      <HomeHero programs={programs} studies={studies} />
      <HomeConnect />
      <Container sx={{ textAlign: "center", py: 4 }}>
        <p>Find free Sunday school lessons for preschool and elementary classes, youth group studies and adult Bible studies.
          Choose a program below to explore its videos, leader guides and printable activities.</p>
        {stats && <Stats stats={stats} />}
      </Container>
      <HomeAbout />
      <Programs programs={programs} studies={studies} />
      <HomeTestimonials />

      <FloatingSupportWrapper />
    </Layout>
  );
}
