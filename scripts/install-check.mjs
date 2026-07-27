import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const agentDir = await mkdtemp(path.join(os.tmpdir(), "personal-pi-install-check-"));

try {
  await mkdir(agentDir, { recursive: true });
  await writeFile(
    path.join(agentDir, "settings.json"),
    `${JSON.stringify(
      {
        packages: [
          "npm:pi-permission-system@0.7.1",
          "npm:unmanaged-example@1.0.0"
        ]
      },
      null,
      2
    )}\n`
  );

  const result = spawnSync(
    process.execPath,
    [
      "scripts/install-or-update.mjs",
      "--source",
      ".",
      "--skip-pi-install",
      "--skip-package-install",
      "--agent-dir",
      agentDir
    ],
    { stdio: "inherit" }
  );

  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
  } else {
    const settings = JSON.parse(await readFile(path.join(agentDir, "settings.json"), "utf8"));
    if (settings.packages.some((entry) => entry.startsWith("npm:pi-permission-system@"))) {
      throw new Error("Installer did not remove the retired permission package from global settings.");
    }
    if (!settings.packages.includes("npm:unmanaged-example@1.0.0")) {
      throw new Error("Installer did not preserve an unrelated global package.");
    }
  }
} finally {
  await rm(agentDir, { recursive: true, force: true });
}
