import { useState } from "react";
import { StyleSheet, View } from "react-native";

import AppDropdownSelect from "@/components/ui/form/AppDropdownSelect";
import AppTextInput from "@/components/ui/form/AppTextInput";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { Spacing } from "@/constants/theme";
import {
  getFieldErrors,
  reportSchema,
  type FieldErrors,
  type TReportValues,
} from "@/data/schemas";

type ReportFormProps = {
  defaultDistro: string;
  distros: string[];
  verdicts: string[];
  hasReported: boolean;
  onSubmit: (values: TReportValues) => void;
};

export default function ReportForm({
  defaultDistro,
  distros,
  verdicts,
  hasReported,
  onSubmit,
}: ReportFormProps) {
  const [verdict, setVerdict] = useState("");
  const [distro, setDistro] = useState(defaultDistro);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  function handleSubmit() {
    const result = reportSchema.safeParse({ verdict, distro, note });
    if (!result.success) {
      setErrors(getFieldErrors(result.error));
      return;
    }

    setErrors({});
    onSubmit(result.data);
    setVerdict("");
    setNote("");
  }

  return (
    <View style={styles.form}>
      <AppText type="smallBold">
        {hasReported ? "Update your report" : "Add a compatibility report"}
      </AppText>

      <View style={styles.optionRow}>
        <AppDropdownSelect
          compact
          label="Verdict"
          options={verdicts}
          selected={verdict}
          onChange={setVerdict}
          error={errors.verdict}
        />
        <AppDropdownSelect
          compact
          label="Your distro"
          options={distros}
          selected={distro}
          onChange={setDistro}
          error={errors.distro}
        />
      </View>
      <View style={styles.noteField}>
        <AppText type="smallBold">Note (optional)</AppText>
        <AppTextInput
          value={note}
          onChangeText={setNote}
          placeholder="What worked, what needed fixing, or what went wrong?"
          multiline
          maxLength={280}
          textAlignVertical="top"
          style={styles.noteInput}
        />
        {errors.note && (
          <AppText type="small" themeColor="danger">
            {errors.note}
          </AppText>
        )}
      </View>

      <AppButton
        content={{
          text: hasReported ? "Update report" : "Submit report",
        }}
        onPress={handleSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.three },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: Spacing.two,
  },
  noteField: { gap: Spacing.one },
  noteInput: { minHeight: 100 },
});
