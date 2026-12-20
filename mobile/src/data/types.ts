export type TDistro = string;
export type TDesktopWM = string;
export type TShell = string;
export type TTerminal = string;

export type TDistroFilter = string;
export type TDewmFilter = string;
export type TShellFilter = string;
export type TTerminalFilter = string;

export type TQueueStatus = string;
export type TVerdict = string;

export type TOptionSets = {
  distros: TDistro[];
  dewms: TDesktopWM[];
  shells: TShell[];
  terminals: TTerminal[];
  queueStatuses: TQueueStatus[];
  verdicts: TVerdict[];
};

export type TUser = {
  id: string;
  userName: string;
  email?: string;
  bio: string;
};

export type TSetup = {
  id: string;
  ownerId: string;
  title: string;
  distro: TDistro;
  dewm: TDesktopWM;
  shell: TShell;
  terminal: TTerminal;
  description: string;
  thumbnailUrl?: string;
  repoUrl: string;
};

export type TQueueEntry = {
  userId: string;
  setupId: string;
  status: TQueueStatus;
};

/**
 * @property distro is the one the user was using while trying the setup.
 * It's a logical thing to include since one can test the same setup with a different distro
 * than the one the setup owner was using.
 */
export type TReport = {
  id: string;
  setupId: string;
  userId: string;
  userName: string;
  distro: TDistro;
  verdict: TVerdict;
  note: string;
  createdAt: number;
};

export type TAppData = {
  options: TOptionSets;
  users: TUser[];
  setups: TSetup[];
  queue: TQueueEntry[];
  reports: TReport[];
  currentUserId: string | null;
  hasSeenWalkthrough: boolean;
};

export type TActionResult<TData, TError> =
  { success: true; data: TData } | { success: false; error: TError };
