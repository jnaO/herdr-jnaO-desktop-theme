// Preview mode for screenshots. tools/preview-stage writes the staged space ids
// to <Herdr home>/.jnao-theme/preview.json as {spaces: [ids]}; this copies them
// to shared state PREVIEW, or null without the file. jnao-spaces, jnao-agents
// and this mod's status bar show only those spaces and their agents while set.

import { appHome, checking, readTextFile, setShared, shared, watchFolder } from "herdr";

export const PREVIEW = "jnao-theme-preview";

async function sync(file) {
  let ids = null;
  try {
    const p = JSON.parse(await readTextFile(file));
    if (Array.isArray(p?.spaces) && p.spaces.every((s) => typeof s === "string")) ids = p.spaces;
  } catch {
    ids = null;
  }
  if (JSON.stringify(shared(PREVIEW) ?? null) !== JSON.stringify(ids)) setShared(PREVIEW, ids);
}

export function watchPreview(cx) {
  if (checking()) return;
  const home = appHome();
  const dir = home + "/.jnao-theme";
  cx.spawn(async () => {
    await sync(dir + "/preview.json");
    for (;;) {
      try {
        await watchFolder(dir);
      } catch {
        try {
          await watchFolder(home);
        } catch {
          return;
        }
      }
      await sync(dir + "/preview.json");
    }
  });
}
