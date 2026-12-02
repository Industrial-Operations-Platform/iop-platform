import { DetailFacts } from "../../../../design/components";
import { t } from "../../../../localization/i18n";
import type { AnalysisWorkspace } from "../../application/workspace";

export function EquipmentCodeCaption({ application, code }: { application: AnalysisWorkspace; code: string }) {
  if (!application.canInterpretEquipment) return null;
  const designation = application.describeEquipment(code);
  return <small>{designation ? <>
    {designation.classCode ? `${designation.classCode} · ${t(designation.classLabel ?? "Unclassified")}` : t("Location-level reference")}
    {" · "}{designation.placeKey}
    {designation.connection && <> · {t("Connection: {0}", [designation.connection])}</>}
  </> : t("Unclassified source code")}</small>;
}

export function EquipmentDesignationDetails({ application, code }: { application: AnalysisWorkspace; code: string }) {
  if (!application.canInterpretEquipment) return null;
  const designation = application.describeEquipment(code);
  return <>
    {designation ? <DetailFacts items={[
      { label: t("Installation code"), value: designation.installation },
      { label: t("Place code"), value: designation.place },
      ...(designation.placeKind ? [{ label: t("Place meaning"), value: t(designation.placeKind) }] : []),
      { label: t("Component class"), value: designation.classCode ? `${designation.classCode} · ${t(designation.classLabel ?? "Unclassified")}` : t("Location-level reference") },
      ...(designation.componentReference ? [{ label: t("Component reference"), value: designation.componentReference }] : []),
      ...(designation.identifier ? [{ label: t(designation.identifierLabel ?? "Source identifier"), value: designation.identifier }] : []),
      ...(designation.connection ? [{ label: t("Connection"), value: designation.connection }] : []),
      ...(designation.voltageClass ? [{ label: t("Documented terminal voltage class"), value: designation.voltageClass }] : []),
    ]} /> : <p>{t("Unclassified source code")}</p>}
    <p className="analysis-footnote">{t("Code meanings follow the supplied source manual and remain unverified. The sensor class does not distinguish photoelectric sensors, proximity switches and PPI.")}</p>
  </>;
}
