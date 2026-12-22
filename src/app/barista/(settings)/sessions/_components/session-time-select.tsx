const sessionTimes = Array.from({ length: 19 }, (_, index) => {
  const hours = String(10 + Math.floor(index / 2));

  const minutes = index % 2 === 0 ? "00" : "30";

  return `${hours}:${minutes}`;
});

/**
 * 抽出予定の時刻を30分単位で選択する。
 */
export function SessionTimeSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const isStandardTime = sessionTimes.includes(value);

  return (
    <select
      className="min-h-11 rounded-lg border border-[#d8c7b6] bg-white p-3 text-base"
      name="time"
      value={value}
      required
      onChange={(event) => onChange(event.currentTarget.value)}
    >
      <option value="">時刻を選択</option>
      {value !== "" && !isStandardTime && (
        <option value={value}>{value}（現在の設定）</option>
      )}
      {sessionTimes.map((time) => (
        <option key={time} value={time}>
          {time}
        </option>
      ))}
    </select>
  );
}
