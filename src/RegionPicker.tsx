// 地方を選ぶ 8 つのラジオ (7 つの地方と「どこか」)。初めての画面 (Consent) と設定のシート (Settings) で使う。
import { REGIONS, regionLabel, type RegionOrNone } from "./regions";

const CHOICES: readonly RegionOrNone[] = [...REGIONS, ""];

export function RegionPicker({
  value,
  onChange,
}: {
  value: RegionOrNone;
  onChange: (r: RegionOrNone) => void;
}) {
  return (
    <fieldset aria-label="あなたの地方" className="region-picker">
      <legend>あなたの地方</legend>
      {CHOICES.map((r) => (
        <label key={r === "" ? "none" : r} className="chip">
          <input type="radio" name="region" checked={value === r} onChange={() => onChange(r)} />
          {regionLabel(r)}
        </label>
      ))}
    </fieldset>
  );
}
