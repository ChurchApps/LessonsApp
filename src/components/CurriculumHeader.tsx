"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button, Container, Dialog, DialogActions, DialogContent, DialogTitle, Snackbar } from "@mui/material";
import { FreePlayGuide } from "./FreePlayGuide";
import { Header } from "./Header";
import styles from "./curriculum.module.css";

interface Props {
  program: string;
  programSlug: string;
  study?: string;
  studySlug?: string;
  title: string;
  image?: string;
  format?: string;
  lessonId?: string;
  children?: React.ReactNode;
}

export function CurriculumHeader(props: Props) {
  const [planning, setPlanning] = useState(false);
  const [message, setMessage] = useState("");
  const [groupMessage, setGroupMessage] = useState("");
  const selection = [props.program, props.study, props.title, props.format].filter(Boolean).join(" / ");
  const copy = async (value: string, success: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(success);
    } catch {
      setMessage("Clipboard unavailable. Select and copy the text or URL manually.");
    }
  };

  return (
    <div className={styles.cover}>
      <Container>
        <Header position="static" />
        <div className={styles.headline}>
          <div>
            <Link href={"/" + props.programSlug}>{props.program}</Link>
            {props.study && <> / <Link href={"/" + props.programSlug + "/" + props.studySlug}>{props.study}</Link></>}
            <h1>{props.title}</h1>
            <div className={styles.actions}>
              <FreePlayGuide program={props.program} study={props.study || props.title}
                lessonId={props.lessonId} lesson={props.studySlug ? props.title : undefined} format={props.format} />
              {props.children}
              <button onClick={() => setPlanning(true)}>Plan in B1</button>
              <button onClick={() => copy(window.location.href, "Link copied")}>Copy link</button>
              {props.studySlug && <button onClick={() => setGroupMessage(selection + "\n" + window.location.href)}>Share to B1 Group</button>}
            </div>
          </div>
          {props.image && <Image src={props.image} alt={props.title} width={480} height={270} priority />}
        </div>
      </Container>
      <Dialog open={planning} onClose={() => setPlanning(false)}>
        <DialogTitle>Plan in B1 Admin</DialogTitle>
        <DialogContent>
          <strong>{selection}</strong>
          <p>In Serving, choose your ministry and select this curriculum from Lessons.church. You’ll choose the dates and team in B1.</p>
          <a href="https://support.churchapps.org/docs/b1-admin/serving/scheduling-lessons/" target="_blank" rel="noreferrer">Scheduling instructions</a>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPlanning(false)}>Close</Button>
          <Button onClick={() => copy(selection, "Curriculum details copied")}>Copy details</Button>
          <Button variant="contained" href="https://admin.b1.church/serving/plans" target="_blank" rel="noreferrer">Open B1 Admin</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={!!groupMessage} onClose={() => setGroupMessage("")} fullWidth>
        <DialogTitle>Share to B1 Group</DialogTitle>
        <DialogContent>
          <p>Copy this message and paste it into your group chat in B1.</p>
          <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", userSelect: "all" }}>{groupMessage}</div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGroupMessage("")}>Close</Button>
          <Button variant="contained" onClick={() => copy(groupMessage, "Message copied")}>Copy message</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={!!message} message={message} onClose={() => setMessage("")} autoHideDuration={3000} />
    </div>
  );
}
