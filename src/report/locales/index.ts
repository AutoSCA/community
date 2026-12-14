import { koMessages } from './ko/messages';
import type { Locale, LocaleMessages, MessageKey, MessageParams } from './types';
export type { Locale } from './types';

export function formatMessage(template: string, params?: MessageParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match
  );
}

function resolveKey(messages: LocaleMessages, key: MessageKey): string {
  const parts = key.split('.');
  let current: unknown = messages;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return key;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : key;
}

export function t(key: MessageKey, params?: MessageParams, _locale?: Locale): string {
  const raw = resolveKey(koMessages, key);
  return formatMessage(raw, params);
}
