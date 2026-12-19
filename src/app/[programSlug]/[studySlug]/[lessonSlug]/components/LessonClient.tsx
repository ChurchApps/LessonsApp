"use client";

import { useEffect, useMemo, useState } from "react";
import { Container } from "@mui/material";
import { MarkdownPreviewLight } from "@churchapps/apphelper/markdown";
import { ErrorBoundary, Layout } from "@/components";
import { CurriculumHeader } from "@/components/CurriculumHeader";
import { Action } from "@/components/lesson/Action";
import { Downloads } from "@/components/lesson/Downloads";
import { OlfPrintPreview } from "@/components/open-lesson/OlfPrintPreview";
import { lessonPresentation } from "@/helpers/lessonPresentation";
import type { LessonFeedDataInterface } from "@/helpers/interfaces";
import styles from "@/components/curriculum.module.css";
import { PresenterLink } from "./PresenterLink";

interface Props { lessonData: LessonFeedDataInterface; }

export default function LessonClient({ lessonData: { venues } }: Props) {
  const [index, setIndex] = useState(0);
  const [print, setPrint] = useState(false);
  const venue = venues[index] ?? venues[0];
  const { navigation, emphasized } = useMemo(() => lessonPresentation(venue.sections), [venue.sections]);
  const [active, setActive] = useState<number>();

  useEffect(() => {
    if (!navigation.length) return;
    const sections = navigation.map(({ index }) => ({ index, node: document.getElementById("section-" + index) }));
    function update() {
      let current = sections[0].index;
      for (const { index, node } of sections) {
        if (node && node.getBoundingClientRect().top <= 32) current = index;
      }
      setActive(current);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [navigation]);

  useEffect(() => {
    const link = document.querySelector<HTMLElement>('nav[aria-label="Lesson sections"] a[aria-current]');
    const sidebar = link?.closest("aside");
    if (link && sidebar && sidebar.scrollHeight > sidebar.clientHeight) {
      const offset = link.getBoundingClientRect().top - sidebar.getBoundingClientRect().top;
      if (offset < 0 || offset + link.offsetHeight > sidebar.clientHeight) sidebar.scrollTop += offset - sidebar.clientHeight / 2;
    }
  }, [active]);

  useEffect(() => {
    const syncVenue = () => {
      const id = new URLSearchParams(window.location.search).get("venue");
      setIndex(Math.max(0, venues.findIndex(v => v.id === id)));
    };
    syncVenue();
    window.addEventListener("popstate", syncVenue);
    return () => window.removeEventListener("popstate", syncVenue);
  }, [venues]);

  function selectVenue(next: number) {
    const url = new URL(window.location.href);
    const id = venues[next].id;
    if (next && id) url.searchParams.set("venue", id);
    else url.searchParams.delete("venue");
    url.hash = "";
    window.history.replaceState(null, "", url);
    setIndex(next);
  }

  return (
    <Layout withoutNavbar>
      <CurriculumHeader program={venue.programName || ""} programSlug={venue.programSlug || ""}
        study={venue.studyName} studySlug={venue.studySlug} title={venue.lessonName || ""} lessonId={venue.lessonId} image={venue.lessonImage} format={venue.name}>
        <PresenterLink key={venue.id} selectedVenue={venue} />
      </CurriculumHeader>
      {venue.lessonDescription && <div className={styles.intro}><Container>{venue.lessonDescription}</Container></div>}
      <Container>
        <div className={styles.document} key={venue.id}>
          <article>
            <div className={styles.toolbar}>
              {venues.length > 1 ? (
                <select aria-label="Teaching format" value={index} onChange={e => selectVenue(Number(e.target.value))}>
                  {venues.map((v, i) => <option key={v.id ?? i} value={i}>{v.name}</option>)}
                </select>
              ) : <strong>{venue.name}</strong>}
              <button onClick={() => setPrint(true)}>Print</button>
            </div>
            <ErrorBoundary>
              {venue.sections?.map((section, i) => (
                <section key={section.id ?? i} id={"section-" + i}>
                  <h2>{section.name}</h2>
                  {section.materials && <p className={styles.materials}><strong>Materials</strong> {section.materials}</p>}
                  {section.actions?.map((action, j) => (
                    <div key={action.id ?? j} className={action === emphasized ? styles.emphasis : styles.cue}>
                      {action.role && <div className={styles.role}>{action.role}</div>}
                      <Action action={action} lessonId={venue.lessonId} />
                    </div>
                  ))}
                </section>
              ))}
            </ErrorBoundary>
          </article>
          <aside>
            {!!navigation.length && <nav aria-label="Lesson sections">
              <h3>Sections</h3>
              {navigation.map(({ section, index: i }) => <a key={i} aria-current={active === i ? "location" : undefined} href={"#section-" + i}>{section.name}</a>)}
            </nav>}
            {!!venue.downloads?.length && <>
              <h3>Downloads</h3>
              <Downloads lessonId={venue.lessonId} downloads={venue.downloads} />
            </>}
            {venue.programAbout && <><h3>About</h3><MarkdownPreviewLight value={venue.programAbout} /></>}
            {venue.id && <a href={"/tools/olf?feedUrl=" + encodeURIComponent("https://api.lessons.church/venues/public/feed/" + venue.id)}>Export to OLF</a>}
          </aside>
        </div>
      </Container>
      {print && <OlfPrintPreview feed={venue} onClose={() => setPrint(false)} />}
    </Layout>
  );
}
