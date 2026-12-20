import Image from "next/image";
import { Container } from "@mui/material";
import { FreePlayTour } from "./FreePlayTour";
import styles from "@/components/curriculum.module.css";

export function HomeConnect() {
  return (
    <section id="freeplay" className={styles.freeplay} aria-labelledby="freeplay-heading">
      <Container className={styles.homeWidth}>
        <div className={styles.tvFeature}>
          <div>
            <Image src="/images/home/freeplay.png" alt="FreePlay" width={172} height={43} />
            <h2 id="freeplay-heading">Teach from your classroom TV</h2>
            <p>Open FreePlay on your TV and select <strong>Lessons.church</strong>. Download your lesson ahead of time,
              then press play with the remote. It’s free and works offline. No Lessons.church sign-in required.</p>
            <div className={styles.tvLinks}>
              <a href="https://freeplay.church/#download">Get FreePlay <span aria-hidden="true">→</span></a>
              <a href="https://freeplay.church/#how-it-works">See how it works</a>
            </div>
            <div className={styles.stores}>
              <a href="https://apps.apple.com/us/app/freeplay-church/id6758970546">Apple TV</a>
              <a href="https://www.amazon.com/dp/B0GMC4S3RS">Fire TV</a>
              <a href="https://play.google.com/store/apps/details?id=church.freeplay">Android TV</a>
            </div>
          </div>
          <FreePlayTour />
        </div>
        <div className={styles.mobileApps}>
          Plan in <a href="https://admin.b1.church/serving/plans">B1 Admin</a> and follow the lesson on your phone with B1 for{" "}
          <a href="https://apps.apple.com/us/app/b1-church/id1610587256">iOS</a> or{" "}
          <a href="https://play.google.com/store/apps/details?id=church.b1.mobile">Android</a>.
        </div>
      </Container>
    </section>
  );
}
