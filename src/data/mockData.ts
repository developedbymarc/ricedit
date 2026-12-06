import type { TAppData, TUser, TSetup, TQueueEntry, TReport } from "@/data/types";

export const mockUsers: TUser[] = [
  {
    id: "u1",
    userName: "marc",
    email: "marc@ricedit.dev",
    password: "ricedit2026",
    bio: "Tinkering with my desktop every weekend.",
  },
  {
    id: "u2",
    userName: "joe",
    email: "joe@ricedit.dev",
    password: "kde12345",
    bio: "Minimal setups only.",
  },
  {
    id: "u3",
    userName: "i.need.ram",
    email: "ram@ricedit.dev",
    password: "ram12345",
    bio: "hello. i love debian",
  },
];

export const mockSetups: TSetup[] = [
  {
    id: "s1",
    ownerId: "u2",
    title: "Tokyo Night Hyprland",
    distro: "Arch",
    dewm: "Hyprland",
    shell: "zsh",
    terminal: "kitty",
    description:
      "Blurred panels, a Tokyo Night palette and smooth workspace animations.",
    thumbnailUrl: "https://unsplash.it/800/450?image=1080",
    repoUrl: "https://github.com/example/tokyo-hypr-dots",
  },
  {
    id: "s2",
    ownerId: "u3",
    title: "Declarative sway",
    distro: "NixOS",
    dewm: "sway",
    shell: "fish",
    terminal: "foot",
    description:
      "A whole sway desktop described in one Nix flake. Reproducible in minutes.",
    thumbnailUrl: "https://unsplash.it/800/450?image=1080",
    repoUrl: "https://gitlab.com/example/nix-sway-flake",
  },
  {
    id: "s3",
    ownerId: "u1",
    title: "Calm i3 for work",
    distro: "Debian",
    dewm: "i3",
    shell: "bash",
    terminal: "alacritty",
    description: "A quiet i3 setup with a simple bar and large readable fonts.",
    thumbnailUrl: "https://unsplash.it/800/450?image=1080",
    repoUrl: "https://github.com/example/calm-i3",
  },
  {
    id: "s4",
    ownerId: "u2",
    title: "GNOME but pretty",
    distro: "Fedora",
    dewm: "GNOME",
    shell: "bash",
    terminal: "GNOME Terminal",
    description:
      "Extensions, a dock and a custom theme that keeps GNOME feeling stock.",
    thumbnailUrl: "https://unsplash.it/800/450?image=1080",
    repoUrl: "https://github.com/example/pretty-gnome",
  },
  {
    id: "s5",
    ownerId: "u3",
    title: "Gruvbox bspwm",
    distro: "Void",
    dewm: "bspwm",
    shell: "zsh",
    terminal: "alacritty",
    description:
      "Warm gruvbox colors, tiling rules and a polybar made of small scripts.",
    thumbnailUrl: "https://unsplash.it/800/450?image=1080",
    repoUrl: "https://github.com/example/gruvbox-bspwm",
  },
];

export const mockReports: TReport[] = [
  {
    id: "r1",
    setupId: "s1",
    userId: "g1",
    userName: "Alex",
    distro: "Arch",
    verdict: "worked",
    note: "No issues on a fresh install.",
    createdAt: 1796544000000,
  },
  {
    id: "r2",
    setupId: "s1",
    userId: "g2",
    userName: "Jo",
    distro: "Arch",
    verdict: "worked",
    note: "",
    createdAt: 1796544001000,
  },
  {
    id: "r3",
    setupId: "s1",
    userId: "g3",
    userName: "Riya",
    distro: "Fedora",
    verdict: "worked",
    note: "Needed a small change to the display manager config.",
    createdAt: 1796544002000,
  },
  {
    id: "r4",
    setupId: "s1",
    userId: "g4",
    userName: "Lee",
    distro: "Debian",
    verdict: "worked",
    note: "",
    createdAt: 1796544003000,
  },
  {
    id: "r5",
    setupId: "s1",
    userId: "g5",
    userName: "Omar",
    distro: "NixOS",
    verdict: "broke",
    note: "Could not get the status bar scripts to run.",
    createdAt: 1796544004000,
  },
  {
    id: "r6",
    setupId: "s2",
    userId: "g1",
    userName: "Alex",
    distro: "NixOS",
    verdict: "needed tweaks",
    note: "Fixed it by installing the missing font package.",
    createdAt: 1796544005000,
  },
];

export const mockQueue: TQueueEntry[] = [
  { userId: "u1", setupId: "s1", status: "to try" },
  { userId: "u1", setupId: "s2", status: "keeper" },
];

export const createMockAppData = (): TAppData => ({
  users: mockUsers.map((user) => ({ ...user })),
  setups: mockSetups.map((setup) => ({ ...setup })),
  queue: mockQueue.map((entry) => ({ ...entry })),
  reports: mockReports.map((report) => ({ ...report })),
  currentUserId: null,
  hasSeenWalkthrough: false,
});
