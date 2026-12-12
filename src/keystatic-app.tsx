import { Keystatic } from '@keystatic/core/ui';
import type { Config } from '@keystatic/core';
import keystaticConfig from '../keystatic.config';

export default function KeystaticApp() {
  return <Keystatic config={keystaticConfig as Config} />;
}
