import type { TInterfaceConfig } from 'librechat-data-provider';

type UseFlag = boolean | { use?: boolean } | undefined;

export function isInterfaceUseEnabled(value: UseFlag, fallback = true): boolean {
  if (value === undefined) {
    return fallback;
  }
  return typeof value === 'boolean' ? value : value.use !== false;
}

/** `interface.projects` seeds the PROJECTS role permission; `false` or `use: false` turns it off. */
export function areProjectsEnabled(interfaceConfig?: Partial<TInterfaceConfig>): boolean {
  return isInterfaceUseEnabled(interfaceConfig?.projects);
}

export function isFilesPanelEnabled(interfaceConfig?: Partial<TInterfaceConfig>): boolean {
  return interfaceConfig?.fileSearch !== false;
}

/** LibreChat treats `HELP_AND_FAQ_URL=/` as "help disabled". */
export function isHelpUrlEnabled(url: string | undefined): url is string {
  return !!url && url !== '/';
}

export function shouldHideModelSelector(
  modelSelect: boolean | undefined,
  specCount: number,
): boolean {
  return modelSelect === false && specCount <= 1;
}
