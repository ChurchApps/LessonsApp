import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@mui/material";
import { Layout } from "@/components/Layout";
import { textSearch, type SearchResult } from "@/helpers/SearchHelper";
import styles from "@/components/curriculum.module.css";

interface Props { searchParams: Promise<{ q?: string; age?: string; type?: string; page?: string }>; }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `Search: ${q} | Lessons.church` : "Search | Lessons.church", robots: { index: false, follow: true } };
}

function resultLink(item: SearchResult) {
  const program = "/" + item.programSlug;
  const study = program + "/" + item.studySlug;
  return item.type === "program" ? program : item.type === "study" ? study : study + "/" + item.lessonSlug;
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = String(params.q || "").trim();
  const age = String(params.age || "");
  const type = String(params.type || "");
  const limit = 20;
  const page = Math.max(1, parseInt(params.page || "", 10) || 1);
  const offset = (page - 1) * limit;
  const data = await textSearch(q, limit, { age, type, offset }).catch(() => null);
  const link = (next: number) => ({ pathname: "/search", query: { q, age, type, page: next } });

  return (
    <Layout>
      <Container>
        <div className={styles.list}>
          <h1>{q ? `Search results for “${q}”` : "Search Curriculum"}</h1>
          <form className={styles.filters} action="/search" key={JSON.stringify(params)}>
            <input type="search" name="q" aria-label="Search curriculum" defaultValue={q} placeholder="Search lessons and studies" />
            <select name="age" aria-label="Age group" defaultValue={age}>
              <option value="">All ages</option>
              {data?.ages.map(value => <option key={value}>{value}</option>)}
            </select>
            <select name="type" aria-label="Resource type" defaultValue={type}>
              <option value="">All resources</option>
              <option value="program">Programs</option>
              <option value="study">Studies</option>
              <option value="lesson">Lessons</option>
            </select>
            <button type="submit">Search</button>
          </form>
          {!data ? <p role="alert">Search is unavailable right now. Please try again later.</p> : <>
            <p>{data.count ? `${offset + 1}–${offset + data.results.length} of ${data.count} results` : q || type || age ? "No results found" : "Search by keyword or choose a filter."}</p>
            {data.results.map(item => (
              <Link key={item.id} href={resultLink(item)} className={styles.row}>
                {item.image && <Image src={item.image} alt="" width={384} height={216} />}
                <div>
                  <strong>{[item.age, item.type, item.programName, item.studyName].filter(Boolean).join(" · ")}</strong>
                  <h2>{item.name}</h2>
                  <p>{item.description?.replace(/<[^>]*>/g, "")}</p>
                </div>
              </Link>
            ))}
            <nav aria-label="Result pages" className={styles.filters}>
              {page > 1 && <Link href={link(page - 1)}>Previous page</Link>}
              {offset + limit < data.count && <Link href={link(page + 1)}>Next page</Link>}
            </nav>
          </>}
        </div>
      </Container>
    </Layout>
  );
}
