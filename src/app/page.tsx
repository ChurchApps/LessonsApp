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
import Error from "@/components/Error";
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

  if (errorMessage) return <Error message={errorMessage} />;

  // The hero background is the desktop LCP element; CSS backgrounds are otherwise discovered late.
  preload("/images/home/home-hero.webp", { as: "image", fetchPriority: "high" });

  return (
    <Layout withoutNavbar>
      <HomeHero programs={programs} studies={studies} />
      <Container sx={{ textAlign: "center", py: 4 }}>
        <p>We believe that limited church budgets should never stand in the way of teaching both children and adults
          the word of God in the most effective way possible.</p>
        {stats && <Stats stats={stats} />}
      </Container>
      <HomeAbout />
      <Programs programs={programs} studies={studies} />
      <HomeTestimonials />
      <HomeConnect />

      <FloatingSupportWrapper />
    </Layout>
  );
}
