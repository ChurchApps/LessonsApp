import Image from "next/image";
import Link from "next/link";
import { Container } from "@mui/material";
import type { ProgramInterface, StudyInterface } from "@/helpers/interfaces";
import styles from "@/components/curriculum.module.css";
import { HeaderWrapper } from "./HeaderWrapper";

interface Props { programs: ProgramInterface[]; studies: StudyInterface[]; }

export function HomeHero({ programs, studies }: Props) {
  const ages = [...new Set(programs.map(p => p.age).filter(Boolean))];
  const featured = ages.flatMap(age => {
    const program = programs.find(p => p.age === age && studies.some(s => s.programId === p.id && s.slug && s.image));
    if (!program) return [];
    const study = studies.find(s => s.programId === program.id && s.slug && s.image);
    return study ? [{ program, study }] : [];
  }).slice(0, 4);

  return (
    <>
      <div className={styles.hero}>
        <Container>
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
        </Container>
      </div>
      {!!featured.length && <div className={styles.shelf}>
        <Container>
          <h2>Featured studies</h2>
          <div className={styles.cards}>
            {featured.map(({ program, study }) => (
              <Link key={study.id} href={`/${program.slug}/${study.slug}`}>
                <Image src={study.image!} width={384} height={216} alt="" />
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
