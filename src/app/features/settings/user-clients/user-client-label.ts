/** Visible client identity: catalog key plus the names that differ from it. */
export function formatUserClientLabel(client: {
  id: number;
  code?: string | null;
  tradeName?: string | null;
  legalName?: string | null;
}): string {
  const code = client.code?.trim() ?? '';
  const names = [client.tradeName, client.legalName]
    .map((value) => value?.trim() ?? '')
    .filter((value) => value.length > 0 && value !== code);
  const name = [...new Set(names)].join(' · ');
  if (code && name) {
    return `${code} — ${name}`;
  }
  return name || code || String(client.id);
}
