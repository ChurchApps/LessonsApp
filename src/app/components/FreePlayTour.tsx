"use client";

import { useRef, useState } from "react";
import styles from "@/components/curriculum.module.css";

export function FreePlayTour() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  return (
    <div>
      <div className={styles.tour}>
        <video ref={video} controls={started} playsInline preload="none" width={1280} height={720}
          poster="/images/home/freeplay-classroom.webp" src="/videos/freeplay-tour.mp4"
          aria-label="How to play a Lessons.church lesson on FreePlay" onPlay={() => setStarted(true)}
          onEnded={() => { setStarted(false); video.current?.load(); }}>
          <track kind="captions" src="/videos/freeplay-tour.vtt" srcLang="en" label="English" />
          <a href="/videos/freeplay-tour.mp4">Download the FreePlay tour</a>
        </video>
        {!started && <button type="button" onClick={() => {
          video.current?.play().catch(() => setStarted(true));
        }}>
          <span><span aria-hidden="true">▶</span> Watch the FreePlay tour · 0:56</span>
        </button>}
      </div>
      <details className={styles.tourText}>
        <summary>Read the steps</summary>
        <ol>
          <li>Find FreePlay in the app store on Apple TV, Google TV, Android TV or Fire TV. Install the app and open it from your home screen.</li>
          <li>On the Providers screen, select Lessons.church and press OK. No sign-in is required.
            If you’ve used FreePlay before, find Providers under Settings.</li>
          <li>Open Lessons, then choose a program, study, lesson and teaching format. The video shows Ark Kids Junior,
            All Aboard, All Aboard Week 1, Large Group.</li>
          <li>Select Download. Once it finishes, press Start on your remote to play the lesson, even offline.</li>
        </ol>
        <p>Want to schedule upcoming lessons? Plan them in <a href="https://admin.b1.church/serving/plans">B1.church Admin</a>,
          then open Settings and choose Providers in FreePlay to connect B1.church instead.</p>
      </details>
    </div>
  );
}
