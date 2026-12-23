import Image from "next/image";
import { MarkdownPreviewLight } from "@churchapps/apphelper/markdown";
import { FeedActionInterface, FeedSectionInterface, FeedVenueInterface } from "@/helpers";
import { groupActions } from "@/helpers/printFeed";
import { SupplyList } from "./SupplyList";

interface Props { feed: FeedVenueInterface; }

export function OlfPrint(props: Props) {
  const getActionGroups = (section: FeedSectionInterface) => {
    const blocks = groupActions(section.actions);
    const result: React.JSX.Element[] = [];
    blocks.forEach(b => {
      if (b.role) result.push(<div className="olfRole">{b.role}</div>);
      result.push(<div className="olfActionBlock">
        <table>
          <tr>
            <td>{(b.actions[0].actionType as string).toUpperCase()}</td>
            <td>
              <ul>{getActions(b.actions)}</ul>
            </td>
          </tr>
        </table>
      </div>);
    });
    return result;
  };

  const getActions = (actions: FeedActionInterface[]) => {
    const result: React.JSX.Element[] = [];
    actions.forEach(a => {
      result.push(<li className="olfAction">
        <MarkdownPreviewLight value={a.content || ""} />
      </li>);
    });
    return result;
  };

  const getSections = () => {
    const result: React.JSX.Element[] = [];
    props.feed?.sections?.forEach((s, sectionIndex) => {
      result.push(<div className="olfSection" key={"section" + sectionIndex}>
        <h2>{s.name}</h2>
        {s.materials && <div className="olfMaterials"><b>Materials:</b> {s.materials}</div>}
        {getActionGroups(s)}
      </div>);
    });
    return result;
  };

  return (
    <div id="olfPrint">
      <div className="olfHeader">
        {props.feed.lessonImage && (
          <div>
            <Image
              src={props.feed.lessonImage}
              alt="lesson image"
              width={256}
              height={144}
              style={{ float: "right" }}
            />
          </div>
        )}
        <h1>{props.feed.studyName}</h1>
        <h2>
          {props.feed.lessonName} | {props.feed.name}
        </h2>
        <div>
          <MarkdownPreviewLight value={props.feed.lessonDescription || ""} />
        </div>
        <div style={{ clear: "both" }}></div>
        <SupplyList feed={props.feed} />
      </div>
      <div className="olfBody">{getSections()}</div>
    </div>
  );
}
