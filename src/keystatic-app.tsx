import { Keystatic } from '@keystatic/core/ui';
import keystaticConfig from '../keystatic.config';

export default function KeystaticApp() {
  return <Keystatic config={keystaticConfig} />;
}
