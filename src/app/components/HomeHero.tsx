import Image from "next/image";
import Link from "next/link";
import { slugPath } from "@/helpers/slugPath";
import { Container } from "@mui/material";
import type { ProgramInterface, StudyInterface } from "@/helpers/interfaces";
import styles from "@/components/curriculum.module.css";
import { featuredStudies } from "@/helpers/featuredStudies";
import { HeaderWrapper } from "./HeaderWrapper";

interface Props { programs: ProgramInterface[]; studies: StudyInterface[]; }

export function HomeHero({ programs, studies }: Props) {
  const ages = [...new Set(programs.map(p => p.age).filter(Boolean))];
  const featured = featuredStudies(programs, studies, process.env.FEATURED_STUDY_IDS);

  return (
    <>
      <div className={styles.hero}>
        <Container className={styles.homeWidth}>
          <HeaderWrapper position="static" />
          <div className={styles.eyebrow}>Free Church Lessons</div>
          <h1>Completely Free Curriculum for Churches</h1>
          <form action="/search" role="search">
            <input name="q" type="search" aria-label="Search lessons and studies" placeholder="Search lessons and studies" required />
            <button type="submit">Search</button>
          </form>
          <div className={styles.ages}>
            {ages.map(age => <Link key={age} href={{ pathname: "/search", query: { age } }}>{age}</Link>)}
          </div>
          <a className={styles.tvAnchor} href="#freeplay">
            <Image src="/images/home/freeplay.png" alt="FreePlay" width={100} height={25} />
            <span>Play lessons on your TV <span aria-hidden="true">↓</span></span>
          </a>
        </Container>
      </div>
      {!!featured.length && <div className={styles.shelf}>
        <Container className={styles.homeWidth}>
          <h2>Featured studies</h2>
          <div className={styles.cards}>
            {featured.map(({ program, study }) => (
              <Link key={study.id} href={slugPath(program.slug, study.slug)}>
                <Image src={study.image!} width={480} height={270} sizes="(max-width: 800px) 48vw, (max-width: 1866px) 22vw, 404px" alt="" />
                <strong>{study.name}</strong>
                <span>{program.name}</span>
              </Link>
            ))}
          </div>
        </Container>
      </div>}
    </>
  );
}
