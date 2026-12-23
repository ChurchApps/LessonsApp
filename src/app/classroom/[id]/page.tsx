"use client";

import Link from "next/link";
import { notFound, useParams, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { AppBar, Container, Grid, Stack } from "@mui/material";
import { ArrayHelper, ChurchInterface, DateHelper, UserHelper } from "@churchapps/apphelper";
import { MarkdownPreviewLight } from "@churchapps/apphelper/markdown";
import { Layout } from "@/components";
import {
  ApiHelper,
  ClassroomInterface,
  EnvironmentHelper,
  LessonInterface,
  ProgramInterface,
  ScheduleInterface,
  StudyInterface
} from "@/helpers";
import { loadClassroom } from "@/helpers/classroomLoader";
import { ExternalProviderHelper } from "@/helpers/ExternalProviderHelper";

type PageParams = { id: string };

export default function Venue() {
  const params = useParams<PageParams>();
  const searchParams = useSearchParams();

  const [classroom, setClassroom] = useState<ClassroomInterface | null>(null);
  const [schedules, setSchedules] = useState<ScheduleInterface[]>([]);
  const [lessons, setLessons] = useState<LessonInterface[]>([]);
  const [studies, setStudies] = useState<StudyInterface[]>([]);
  const [programs, setPrograms] = useState<ProgramInterface[]>([]);
  const [church, setChurch] = useState<ChurchInterface | null>(null);
  const [churchSettings, setChurchSettings] = useState<Record<string, string>>({});

  const [missing, setMissing] = useState(false);
  const [error, setError] = useState("");

  const id = params.id;
  const upcoming = searchParams.get("upcoming") === "1";

  useEffect(() => {
    setMissing(false);
    setError("");
    loadData().catch(() => setError("This classroom could not be loaded. Please try again later."));
  }, [params.id]);

  const loadData = async () => {
    EnvironmentHelper.init();
    if (id) {
      ApiHelper.getAnonymous("/programs/public", "LessonsApi").then((p: ProgramInterface[]) => setPrograms(p));

      const c = await loadClassroom(ApiHelper.getConfig("LessonsApi")!.url, id);
      if (!c) { setMissing(true); return; }
      setClassroom(c);

      // Parents are anonymous; /churches/:id needs a member token, so the name only shows for the church's own users.
      const ownChurch = UserHelper.currentUserChurch?.church;
      if (ownChurch?.id === c.churchId) setChurch(ownChurch);
      ApiHelper.getAnonymous("/settings/public/" + c.churchId, "MembershipApi").then((set: Record<string, string>) => setChurchSettings(set));

      const s = await ApiHelper.getAnonymous("/schedules/public/classroom/" + c.id, "LessonsApi");
      const filteredSchedules = filterSchedules(s);
      setSchedules(filteredSchedules);
      const lessonIds = ArrayHelper.getIds(filteredSchedules, "lessonId");
      if (lessonIds.length > 0) { if (filteredSchedules[0].externalProviderId) await loadExternalLessons(filteredSchedules[0].externalProviderId, filteredSchedules); else await loadLessons(lessonIds); }
    }
  };

  const loadExternalLessons = async (externalProviderId: string, schedules: ScheduleInterface[]) => {
    const data = await ApiHelper.get("/externalProviders/" + externalProviderId + "/lessons", "LessonsApi");
    const lessonArray: LessonInterface[] = [];
    const studyArray: StudyInterface[] = [];

    schedules.forEach(s => {
      const { lesson, study, program: _program } = ExternalProviderHelper.getLesson(data, s.programId || "", s.studyId || "", s.lessonId || "");
      if (lesson) { lessonArray.push(lesson); if (!ArrayHelper.getOne(studyArray, "id", lesson.studyId)) studyArray.push(study); }
    });
    console.log("Lessons are: ", lessonArray);
    console.log("Studies are: ", studyArray);

    setLessons(lessonArray);
    setStudies(studyArray);
    setPrograms(data.programs);
  };

  const loadLessons = async (lessonIds: string[]) => {
    const l = await ApiHelper.getAnonymous("/lessons/public/ids?ids=" + lessonIds, "LessonsApi");
    setLessons(l);
    const studyIds = ArrayHelper.getIds(l, "studyId");
    if (studyIds.length > 0) { const st = await ApiHelper.getAnonymous("/studies/public/ids?ids=" + studyIds, "LessonsApi"); setStudies(st); }
  };

  const filterSchedules = (s: ScheduleInterface[]) => {
    let result: ScheduleInterface[] = [];
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    if (upcoming) {
      for (let i = s.length - 1; i >= 0; i--) if (DateHelper.toDate(s[i].scheduledDate) < todayStart) s.splice(i, 1);

      result = s.sort((a, b) => (DateHelper.toDate(a.scheduledDate) > DateHelper.toDate(b.scheduledDate) ? 1 : -1));
      if (result.length > 4) result.splice(4, result.length - 4);
    } else {
      for (let i = s.length - 1; i >= 0; i--) if (DateHelper.toDate(s[i].scheduledDate) > todayEnd) s.splice(i, 1);

      if (s.length > 4) s.splice(0, s.length - 4);
      result = s.sort((a, b) => (DateHelper.toDate(a.scheduledDate) < DateHelper.toDate(b.scheduledDate) ? 1 : -1));
    }
    return result;
  };

  const getRows = () => {
    const result: React.JSX.Element[] = [];
    schedules?.forEach(s => {
      const { lesson, study, program } = getRowData(s);
      if (program) {
        const url = s.externalProviderId
          ? "/external/" + s.externalProviderId + "/" + s.programId + "/" + s.studyId + "/" + s.lessonId
          : "/" + program.slug + "/" + study.slug + "/" + lesson.slug;

        result.push(<Link href={url} key={lesson.id} style={{ textDecoration: "none", color: "inherit" }}>
          <h3>{DateHelper.prettyDate(DateHelper.toDate(s.scheduledDate))}</h3>
          <Grid container spacing={3} style={{ paddingBottom: 20, borderBottom: "1px solid #CCC" }}>
            <Grid size={{ md: 3, xs: 12 }}>
              <img src={lesson.image} style={{ verticalAlign: "middle" }} alt={lesson.name} className="img-fluid" />
            </Grid>
            <Grid size={{ md: 9, xs: 12 }}>
              <div className="title">{lesson.name}</div>
              <h3 style={{ fontSize: "28px", fontWeight: 600, margin: "0 0 8px 0" }}>{lesson.title}</h3>
              <p style={{ margin: "0 0 16px 0" }}>
                <MarkdownPreviewLight value={lesson.description || ""} />
              </p>
              {(lesson.bottomLine || lesson.verse || lesson.parentQuestion || lesson.parentNote) && (
                <div data-testid="parent-take-home">
                  {lesson.bottomLine && <p style={{ margin: "0 0 8px 0" }}><strong>Bottom line:</strong> {lesson.bottomLine}</p>}
                  {lesson.verse && <p style={{ margin: "0 0 8px 0" }}><strong>Verse:</strong> {lesson.verse}</p>}
                  {lesson.parentQuestion && <p style={{ margin: "0 0 8px 0" }}><strong>Question:</strong> {lesson.parentQuestion}</p>}
                  {lesson.parentNote && <MarkdownPreviewLight value={lesson.parentNote} />}
                </div>
              )}
            </Grid>
          </Grid>
        </Link>);
      }
    });

    return result;
  };

  const getRowData = (schedule: ScheduleInterface) => {
    const result: { lesson: LessonInterface; study: StudyInterface; program: ProgramInterface } = {
      lesson: null as unknown as LessonInterface,
      study: null as unknown as StudyInterface,
      program: null as unknown as ProgramInterface
    };
    result.lesson = ArrayHelper.getOne(lessons, "id", schedule.lessonId);
    if (result.lesson) { result.study = ArrayHelper.getOne(studies, "id", schedule.studyId); if (result.study) result.program = ArrayHelper.getOne(programs, "id", schedule.programId); }
    console.log("ROW DATA is: ", result);
    return result;
  };

  if (missing) notFound();

  let logoUrl = "/images/logo-dark.png";
  if (churchSettings?.logoDark) logoUrl = churchSettings.logoDark;

  return (
    <Layout withoutNavbar={true} withoutFooter={true}>
      <div>
        <div id="studyHero" style={{ minHeight: 70 }}>
          <div className="content">
            <Container fixed>
              <AppBar id="navbar" position="fixed">
                <Container>
                  <Stack direction="row" justifyContent="left" alignItems="center">
                    <Link href="/" className="logo">
                      <img src={logoUrl} alt="Lessons.church - Free Curriculum for Churches" className="img-fluid" />
                    </Link>
                    <b style={{ color: "#FFF", fontSize: 24, paddingLeft: 30 }}>{church?.name}</b>
                  </Stack>
                </Container>
              </AppBar>
              <div id="navSpacer" />
            </Container>
          </div>
        </div>
      </div>
      <Container fixed>
        <h1>{classroom?.name} Lesson</h1>
        {error && <p role="alert">{error}</p>}
        {getRows()}
      </Container>

      <br />
    </Layout>
  );
}
