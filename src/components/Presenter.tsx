import { useEffect, useState } from "react";
import { IconButton } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import { SimpleCarousel } from "./SimpleCarousel";
import { PlaylistResponseInterface, PresenterSlideInterface } from "@/helpers";
import { keyStep, moveSlide, presenterSlides } from "@/helpers/presenterSlides";
import { PresenterSlide } from "./PresenterSlide";

interface Props { loadPlaylist: () => Promise<PlaylistResponseInterface>; onClose: () => void; }

const POSITION_VISIBLE_MS = 3000;

export function Presenter(props: Props) {
  const [slides, setSlides] = useState<PresenterSlideInterface[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState<number>(0);
  const [showPosition, setShowPosition] = useState(true);
  const [lastMoved, setLastMoved] = useState(0);

  const count = slides?.length || 0;

  const handleFullScreenChanged = () => { if (!document.fullscreenElement) props.onClose(); };

  const handleClose = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => props.onClose());
    else props.onClose();
  };

  useEffect(() => {
    let closed = false;
    props.loadPlaylist()
      .then(data => { if (!closed) setSlides(presenterSlides(data)); })
      .catch(() => { if (!closed) setFailed(true); });

    const element = document.getElementById("presenter");
    if (element) {
      // Fullscreen can be refused (expired gesture, iframe, iPhone); the fixed overlay and close button still work.
      element.requestFullscreen?.().catch(() => null);
      element.addEventListener("fullscreenchange", handleFullScreenChanged);
    }
    return () => { closed = true; element?.removeEventListener("fullscreenchange", handleFullScreenChanged); };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) props.onClose();
      const step = keyStep(e.key);
      // Space on a focused button presses that button.
      if (!step || (e.key === " " && (e.target as HTMLElement)?.closest?.("button"))) return;
      e.preventDefault(); // the page behind must not scroll
      if (!e.repeat) setIndex(i => moveSlide(i, step, count));
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [count, props.onClose]);

  // The position fades so it does not sit on top of the slide; moving the mouse brings it back.
  useEffect(() => {
    setShowPosition(true);
    const timer = setTimeout(() => setShowPosition(false), POSITION_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [index, count, lastMoved]);

  let message = "";
  if (failed) message = "This lesson could not be loaded. Please check your connection and try again.";
  else if (!slides) message = "Loading...";
  else if (count === 0) message = "This lesson has nothing to play.";

  return (
    <div id="presenter" onMouseMove={() => { if (!showPosition) setLastMoved(Date.now()); }} style={{ position: "fixed", inset: 0, zIndex: 1300, backgroundColor: "#000" }}>
      <IconButton aria-label="Close presenter" onClick={handleClose} sx={{ position: "absolute", top: 8, right: 8, zIndex: 2, color: "#fff", backgroundColor: "rgba(0,0,0,0.4)", "&:hover": { backgroundColor: "rgba(0,0,0,0.6)" } }}>
        <CloseIcon />
      </IconButton>
      {message ? (
        <div role={failed ? "alert" : "status"} style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", fontSize: 24 }}>{message}</div>
      ) : (
        <>
          <SimpleCarousel
            height={"100vh"}
            autoPlay={false}
            fullHeightHover={true}
            navButtonsAlwaysVisible={false}
            next={next => { setIndex(next); }}
            index={index}>
            {slides!.map((f, i) => (
              <div key={i}>{i === index ? <PresenterSlide file={f} /> : <div></div>}</div>
            ))}
          </SimpleCarousel>
          <div data-testid="presenter-position" style={{ position: "absolute", bottom: 12, left: 12, zIndex: 2, padding: "4px 12px", borderRadius: 4, backgroundColor: "rgba(0,0,0,0.6)", opacity: showPosition ? 1 : 0, transition: "opacity 0.5s", pointerEvents: "none" }}>
            {[`${index + 1} of ${count}`, slides![index].section].filter(Boolean).join(" · ")}
          </div>
        </>
      )}
    </div>
  );
}
