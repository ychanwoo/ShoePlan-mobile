import type { RunningMix, RunningType } from "./shoeRegistration";
export function allocate(
  ids: RunningType[],
  primary?: RunningType,
): RunningMix {
  if (!ids.length) return {};
  if (ids.length === 1) return { [ids[0]]: 100 };
  const rest = ids.filter((x) => x !== primary),
    budget = primary ? 20 : 100;
  return Object.fromEntries(
    ids.map((id) => [
      id,
      id === primary
        ? 80
        : Math.floor(budget / rest.length) +
          (rest.indexOf(id) < budget % rest.length ? 1 : 0),
    ]),
  );
}
