// apps/mobile/src/features/updates/UpdateCheck.tsx
// The installed version, and a check the listener can ask for. Unlike the home page's banner it answers either way, and shows a version even if it was skipped.

import { useState } from "react";
import { StyleSheet, View } from "react-native";

import type { CheckResult } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import Chip from "../../components/Chip";
import { APP_VERSION, RELEASE_REPO } from "../../platform/appInfo";
import UpdateAction from "./UpdateAction";
import { checkForUpdate } from "./updates";

const ANSWER: Record<Exclude<CheckResult["kind"], "available">, string> = {
  "up-to-date": "You have the latest version.",
  failed: "Could not check. Try again in a while.",
};

function UpdateCheck() {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);

  const check = async () => {
    setChecking(true);
    setResult(await checkForUpdate());
    setChecking(false);
  };

  return (
    <View style={styles.block}>
      <AppText variant="h2">AcharyaSongs {APP_VERSION}</AppText>
      {RELEASE_REPO && (
        <>
          <View style={styles.row}>
            <Chip label={checking ? "Checking…" : "Check for updates"} selected={false} disabled={checking} onPress={() => void check()} />
          </View>
          {result && !checking && <AppText tone="muted" accessibilityLiveRegion="polite">{result.kind === "available" ? `Version ${result.release.version} is out.` : ANSWER[result.kind]}</AppText>}
          {result?.kind === "available" && !checking && <UpdateAction release={result.release} />}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: space(3), paddingBottom: space(2) },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space(3) },
});

export default UpdateCheck;
