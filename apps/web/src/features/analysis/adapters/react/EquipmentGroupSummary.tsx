import { CompactSelect, Disclosure, Table, TableViewport } from "../../../../design/components";
import { t } from "../../../../localization/i18n";
import type { AnalysisWorkspace } from "../../application/workspace";
import type { EquipmentGrouping } from "../../domain/equipment-designation";
import { equipmentGroups } from "../../domain/equipment-groups";
import { number } from "../echarts/charts";

const percentage = (value: number | null) => value === null ? t("Unavailable") : `${number(value)}%`;

export function EquipmentGroupSummary({ members, application, grouping, onGrouping, open, onToggle }: {
  members: readonly { code: string; frequency: number; seconds: number }[];
  application: AnalysisWorkspace;
  grouping: EquipmentGrouping;
  onGrouping: (grouping: EquipmentGrouping) => void;
  open?: boolean;
  onToggle?: (open: boolean) => void;
}) {
  const groups = equipmentGroups(members, grouping, code => application.describeEquipment(code));
  return <Disclosure variant="panel" className="analysis-group-summary" summary={t("Place and component summaries")}
    open={open} onToggle={event => onToggle?.(event.currentTarget.open)}>
    <CompactSelect caption="Summarise by" value={grouping} onChange={value => onGrouping(value as EquipmentGrouping)} choices={[
      { id: "place", label: t("Place code") }, { id: "class", label: t("Component class") },
      { id: "component", label: t("Component reference") },
    ]} />
    <p className="analysis-footnote">{t("Groups follow the source designation, including installation and place. Connection variants remain separate source codes and their alarm measures are added.")}</p>
    <TableViewport><Table className="analysis-family-members">
      <caption>{t("Grouped equipment totals · current period")}</caption>
      <thead><tr>
        <th scope="col" data-align="text">{t("Group")}</th>
        <th scope="col" data-align="number">{t("Source codes")}</th>
        <th scope="col" data-align="number">{t("Frequency")}</th>
        <th scope="col" data-align="number">{t("Alarm minutes")}</th>
        <th scope="col" data-align="number">{t("Share of frequency")}</th>
        <th scope="col" data-align="number">{t("Share of alarm time")}</th>
      </tr></thead>
      <tbody>{groups.map(group => <tr key={group.key}>
        <th scope="row" data-align="text">{grouping === "class" && group.key ? `${group.key} · ` : ""}
          {grouping === "class" ? t(group.label) : group.key ? group.label : t("Unclassified")}</th>
        <td data-align="number">{number(group.codes)}</td><td data-align="number">{number(group.frequency)}</td>
        <td data-align="number">{number(group.minutes)}</td><td data-align="number">{percentage(group.frequencyShare)}</td>
        <td data-align="number">{percentage(group.minutesShare)}</td>
      </tr>)}</tbody>
    </Table></TableViewport>
  </Disclosure>;
}
