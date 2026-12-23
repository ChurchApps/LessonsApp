"use client";

import { useState } from "react";
import Icon from "@mui/material/Icon";
import { AnalyticsHelper, ApiHelper } from "@churchapps/apphelper";
import { Presenter } from "@/components/Presenter";
import { VenueInterface } from "@/helpers/interfaces";

interface Props { selectedVenue: VenueInterface; }

export function PresenterLink(props: Props) {
  const [presenting, setPresenting] = useState(false);

  const startPresenter = () => {
    try {
      AnalyticsHelper.logEvent("Presenter", "Start", props.selectedVenue.name);
    } catch (error) {
      console.warn("Analytics logging failed:", error);
    }
    setPresenting(true);
  };

  const loadPlaylist = () => ApiHelper.get("/venues/playlist/" + props.selectedVenue.id + "?mode=web", "LessonsApi");

  return (
    <>
      <a
        href="#"
        onClick={e => { e.preventDefault(); startPresenter(); }}
        className="cta">
        <Icon style={{ float: "left", marginRight: 10 }}>play_circle</Icon>Play in browser
      </a>
      {presenting && <Presenter loadPlaylist={loadPlaylist} onClose={() => setPresenting(false)} />}
    </>
  );
}
