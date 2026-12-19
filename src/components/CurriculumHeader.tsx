"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button, Container, Dialog, DialogActions, DialogContent, DialogTitle, Snackbar } from "@mui/material";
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
  children?: React.ReactNode;
}

export function CurriculumHeader(props: Props) {
  const [planning, setPlanning] = useState(false);
  const [message, setMessage] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage("Link copied");
    } catch {
      setMessage("Copy the link from your browser’s address bar.");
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
              {props.children}
              <button onClick={() => setPlanning(true)}>Plan in B1</button>
              <button onClick={copy}>Copy link</button>
            </div>
          </div>
          {props.image && <Image src={props.image} alt={props.title} width={480} height={270} priority />}
        </div>
      </Container>
      <Dialog open={planning} onClose={() => setPlanning(false)}>
        <DialogTitle>Plan in B1 Admin</DialogTitle>
        <DialogContent>
          <strong>{[props.program, props.study, props.title, props.format].filter(Boolean).join(" / ")}</strong>
          <p>In Serving, choose your ministry and select this curriculum from Lessons.church. You’ll choose the dates and team in B1.</p>
          <a href="https://support.churchapps.org/docs/b1-admin/serving/scheduling-lessons/" target="_blank" rel="noreferrer">Scheduling instructions</a>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPlanning(false)}>Close</Button>
          <Button variant="contained" href="https://admin.b1.church/serving/plans" target="_blank" rel="noreferrer">Open B1 Admin</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={!!message} message={message} onClose={() => setMessage("")} autoHideDuration={3000} />
    </div>
  );
}
