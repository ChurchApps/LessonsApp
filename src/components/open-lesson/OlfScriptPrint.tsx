import Image from "next/image";
import { MarkdownPreviewLight } from "@churchapps/apphelper/markdown";
import { FeedActionInterface, FeedVenueInterface } from "@/helpers";
import { SupplyList } from "./SupplyList";

interface Props { feed: FeedVenueInterface; }

export function OlfScriptPrint(props: Props) {
  const getActions = (actions: FeedActionInterface[]) => {
    const result: React.JSX.Element[] = [];
    actions.forEach(a => {
      if (a.role) result.push(<li className="olfAction olfRole">{a.role}</li>);
      result.push(<li className={"olfAction " + a.actionType}>
        <MarkdownPreviewLight value={a.content || ""} />
      </li>);
    });
    return result;
  };

  const getSections = () => {
    const result: React.JSX.Element[] = [];
    props.feed?.sections?.forEach((s, sectionIndex) => {
      result.push(<div className="olfScriptSection" key={"section" + sectionIndex}>
        <h2>{s.name}</h2>
        {s.materials && <div className="olfMaterials"><b>Materials:</b> {s.materials}</div>}
        {getActions(s.actions || [])}
      </div>);
    });
    return result;
  };

  return (
    <div id="olfScriptPrint">
      <div className="olfScriptHeader">
        {props.feed.lessonImage && (
          <div style={{ textAlign: "center" }}>
            <Image src={props.feed.lessonImage} alt="lesson image" width={320} height={180} />
          </div>
        )}
        <h1>{props.feed.studyName}</h1>
        <h2>{props.feed.lessonName}</h2>
        <h3>{props.feed.name}</h3>
        <div>
          <MarkdownPreviewLight value={props.feed.lessonDescription || ""} />
        </div>
        <SupplyList feed={props.feed} />
      </div>
      <div className="olfBody">{getSections()}</div>
    </div>
  );
}
