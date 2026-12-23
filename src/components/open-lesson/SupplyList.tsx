import { FeedVenueInterface } from "@/helpers";
import { supplyList } from "@/helpers/printFeed";

interface Props { feed: FeedVenueInterface; }

export function SupplyList(props: Props) {
  const supplies = supplyList(props.feed);
  if (supplies.length === 0) return null;
  return (
    <div className="olfSupplies">
      <h3>Supplies</h3>
      <ul>
        {supplies.map(s => <li key={s.materials}>{s.sections && <b>{s.sections}: </b>}{s.materials}</li>)}
      </ul>
    </div>
  );
}
