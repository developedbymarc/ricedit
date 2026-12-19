type LookupTable = {
  findUnique: (args: {
    where: { normalizedName: string };
  }) => Promise<{ id: number } | null>;
};

type LookupClient = {
  distro: LookupTable;
  dEWM: LookupTable;
  shell: LookupTable;
  terminal: LookupTable;
  queueStatus: LookupTable;
  verdict: LookupTable;
};

function normalized(value: string): string {
  return value.trim().toLowerCase();
}

function missingOption(category: string, value: string): Error & { status: number } {
  return Object.assign(new Error(`Unknown ${category} option: ${value}`), {
    status: 400,
  });
}

export async function getDistroId(client: LookupClient, name: string) {
  const result = await client.distro.findUnique({
    where: { normalizedName: normalized(name) },
  });
  if (!result) throw missingOption("distro", name);
  return result.id;
}

export async function getDewmId(client: LookupClient, name: string) {
  const result = await client.dEWM.findUnique({
    where: { normalizedName: normalized(name) },
  });
  if (!result) throw missingOption("desktop environment/window manager", name);
  return result.id;
}

export async function getShellId(client: LookupClient, name: string) {
  const result = await client.shell.findUnique({
    where: { normalizedName: normalized(name) },
  });
  if (!result) throw missingOption("shell", name);
  return result.id;
}

export async function getTerminalId(client: LookupClient, name: string) {
  const result = await client.terminal.findUnique({
    where: { normalizedName: normalized(name) },
  });
  if (!result) throw missingOption("terminal", name);
  return result.id;
}

export async function getQueueStatusId(client: LookupClient, name: string) {
  const result = await client.queueStatus.findUnique({
    where: { normalizedName: normalized(name) },
  });
  if (!result) throw missingOption("queue status", name);
  return result.id;
}

export async function getVerdictId(client: LookupClient, name: string) {
  const result = await client.verdict.findUnique({
    where: { normalizedName: normalized(name) },
  });
  if (!result) throw missingOption("verdict", name);
  return result.id;
}

