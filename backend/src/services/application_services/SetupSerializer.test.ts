import assert from "node:assert/strict";
import { test } from "node:test";
import { serializeSetup } from "../../utils/serializers.ts";

test("serializeSetup maps a stored blob path to its public URL", () => {
  const setup = {
    id: "setup-id",
    ownerId: "owner-id",
    title: "Test setup",
    description: "A test description",
    repoUrl: "https://example.com/dotfiles",
    thumbnailBlobPath: "setups/test.webp",
    distro: { name: "Arch" },
    dewm: { name: "Hyprland" },
    shell: { name: "zsh" },
    terminal: { name: "kitty" },
  };

  const result = serializeSetup(setup, {
    getPublicUrl: (path) => `https://cdn.example/${path}`,
  });

  assert.equal(result.thumbnailUrl, "https://cdn.example/setups/test.webp");
});
