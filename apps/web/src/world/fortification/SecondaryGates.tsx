import { Gatehouse } from './Gatehouse';
import { GATES } from './layout';

export function SecondaryGates({ shadows }: { shadows?: boolean }) {
  return <group name="Secondary gates">{GATES.slice(1).map((gate) => <Gatehouse key={gate.id} gate={gate} shadows={shadows} />)}</group>;
}
