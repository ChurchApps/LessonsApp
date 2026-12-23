import { Icon } from "@mui/material";
import { AnalyticsHelper, CommonEnvironmentHelper } from "@churchapps/apphelper";
import { FeedDownloadInterface, UserHelper } from "@/helpers";
import { logDownload } from "@/helpers/DownloadLogger";
import { formatBytes } from "@/helpers/formatBytes";

interface Props { downloads: FeedDownloadInterface[]; lessonId: string; }

export function Downloads(props: Props) {
  const trackDownload = (download: FeedDownloadInterface) => {
    if (CommonEnvironmentHelper.GoogleAnalyticsTag && CommonEnvironmentHelper.GoogleAnalyticsTag !== "") {
      const action = download.name || "";
      const label = window.location.pathname;
      try {
        AnalyticsHelper.logEvent("Download", action, label);
      } catch (error) {
        console.warn("Analytics logging failed:", error);
      }
    }
    if (!download.files || !download.files[0]) return;
    const d = {
      lessonId: props.lessonId,
      fileId: download.files[0].id,
      userId: UserHelper.user?.id || "",
      churchId: UserHelper.currentUserChurch?.church?.id || "",
      ipAddress: "",
      downloadDate: new Date(),
      fileName: download.name
    };
    logDownload(d);
  };

  const getDownloads = () => {
    const result: React.JSX.Element[] = [];
    props.downloads?.forEach((d, idx) => {
      if (!d.files || !d.files[0]) return;
      const size = formatBytes(d.files[0].bytes);
      result.push(<li key={"download-" + idx}>
        <a
          href={d.files[0].url}
          onClick={_e => { trackDownload(d); }}
          download={true}>
          <Icon>download</Icon>
          {d?.name}{size && ` (${size})`}
        </a>
      </li>);
    });
    return result;
  };

  return (
    props.downloads?.length > 0 && (
      <>
        <ul>{getDownloads()}</ul>
      </>
    )
  );
}
