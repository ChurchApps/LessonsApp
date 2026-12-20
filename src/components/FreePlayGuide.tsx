"use client";

import { useEffect, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { ApiHelper } from "@churchapps/apphelper";
import type { LessonInterface } from "@/helpers/interfaces";
import styles from "./curriculum.module.css";

interface Props { program: string; study: string; lessonId?: string; lesson?: string; format?: string; }

export function FreePlayGuide({ program, study, lessonId, lesson, format }: Props) {
  const [open, setOpen] = useState(false);
  const [folder, setFolder] = useState<LessonInterface>();

  // FreePlay uses the catalog name (often a week number). The lesson feed only has the title.
  useEffect(() => {
    if (!open || !lessonId || folder?.id === lessonId) return;
    let cancelled = false;
    ApiHelper.getAnonymous("/lessons/public/" + encodeURIComponent(lessonId), "LessonsApi")
      .then((data: { lesson?: LessonInterface }) => {
        if (!cancelled && data?.lesson?.id === lessonId) setFolder(data.lesson);
      })
      .catch(() => { /* The supplied title remains available offline. */ });
    return () => { cancelled = true; };
  }, [open, lessonId, folder?.id]);

  const label = folder?.id === lessonId ? folder?.name || lesson : lesson;
  const path = [program, study, label, format].filter(Boolean);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Find in FreePlay</button>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs" aria-labelledby="tv-title">
        <DialogTitle id="tv-title">Find {lesson ? "this lesson" : "this study"} in FreePlay</DialogTitle>
        <DialogContent>
          <p>On your TV, open FreePlay and choose <strong>Lessons.church</strong>. Open <strong>Lessons</strong>, then select these in order.</p>
          <ol className={styles.tvPath}>
            {path.map((name, i) => <li key={i}>{name}</li>)}
          </ol>
          {lesson && label !== lesson && <p>Look for <strong>{label}</strong> on the TV for “{lesson}”.</p>}
          <p>{!lesson && "Choose a lesson and teaching format. "}Download the lesson on your TV, then press play with the remote. You can play it offline after downloading.</p>
          <a href="https://freeplay.church/#download" target="_blank" rel="noreferrer">Get FreePlay for Apple TV, Fire TV or Android TV</a>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Close</Button></DialogActions>
      </Dialog>
    </>
  );
}
