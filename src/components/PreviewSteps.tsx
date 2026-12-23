import { Button } from "@mui/material";

interface Props { index: number; count: number; onChange: (index: number) => void; }

export function PreviewSteps(props: Props) {
  return (
    <>
      <Button disabled={props.index === 0} onClick={() => props.onChange(props.index - 1)}>Previous</Button>
      <span role="status">{props.index + 1} of {props.count}</span>
      <Button disabled={props.index === props.count - 1} onClick={() => props.onChange(props.index + 1)}>Next</Button>
    </>
  );
}
