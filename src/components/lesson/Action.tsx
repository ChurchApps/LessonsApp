import Image from "next/image";
import React from "react";
import { AnalyticsHelper } from "@churchapps/apphelper";
import { MarkdownPreviewLight } from "@churchapps/apphelper/markdown";
import { FeedActionInterface, FeedFileInterface, UserHelper } from "@/helpers";
import { logDownload } from "@/helpers/DownloadLogger";
import { mediaKind } from "@/helpers/lessonPresentation";
import { ImageModal } from "../ImageModal";
import { VideoModal } from "../VideoModal";

interface Props { action: FeedActionInterface; lessonId: string; }

export function Action(props: Props) {
  const [showPreview, setShowPreview] = React.useState(false);

  let result = <></>;

  switch (props.action.actionType) {
    case "note":
      result = (
      <div className="note">
        <MarkdownPreviewLight value={props.action.content || ""} />
      </div>
      );
      break;
    case "do":
      result = (
      <div className="actions">
        <MarkdownPreviewLight value={props.action.content || ""} />
      </div>
      );
      break;
    case "say":
      result = (
      <div className="say">
        <MarkdownPreviewLight value={props.action.content || ""} />
      </div>
      );
      break;
    case "add-on": result = <div>{props.action.content}</div>; break;
    case "play": {
      const f = props.action.files?.[0];
      const kind = mediaKind(props.action);
      if (!f || kind === "missing") {
        result = (
        <div className="playAction">
          <span className="text">{props.action.content}</span>
        </div>
        );
      } else {
        let duration: React.JSX.Element | null = null;
        if (f.seconds && f.seconds > 0) {
          const min = Math.floor(f.seconds / 60);
          const sec = f.seconds % 60;
          duration = <span className="duration">{min.toString() + ":" + sec.toString().padStart(2, "0")}</span>;
        }
        let thumbnail = f.thumbnail || (kind === "image" ? f.url : "") || "";
        if (thumbnail.indexOf(".mp4") > -1 || thumbnail.indexOf(".webm") > -1) thumbnail = "";

        result = (
        <div className="playAction">
          {duration}
          {thumbnail && (
            <Image src={thumbnail} alt={props.action.content || ""} width={128} height={72} style={{ height: 72 }} />
          )}
          <a
            href={f.url || f.streamUrl}
            rel="noopener noreferrer"
            onClick={e => { if (kind !== "file") { e.preventDefault(); handlePreviewClick(f); } }}
            className="text">
            {props.action.content}
          </a>
          {kind === "video" && showPreview && (
            <VideoModal onClose={() => setShowPreview(false)} url={f.streamUrl || f.url} loopVideo={f.loop} />
          )}
          {kind === "image" && showPreview && <ImageModal onClose={() => setShowPreview(false)} url={f.url} />}
        </div>
        );
      }
      break;
    }
    default: result = <div>{props.action.content}</div>;
  }

  const handlePreviewClick = (file: FeedFileInterface) => {
    const action = file.name || "";
    const label = window.location.pathname;
    try {
      AnalyticsHelper.logEvent("Preview", action, label);
    } catch (error) {
      console.warn("Analytics logging failed:", error);
    }
    const download = {
      lessonId: props.lessonId,
      fileId: file.id,
      userId: UserHelper.user?.id || "",
      churchId: UserHelper.currentUserChurch?.church?.id || "",
      ipAddress: "",
      downloadDate: new Date(),
      fileName: file.name
    };
    logDownload(download);
    setShowPreview(true);
  };

  return result;
}
