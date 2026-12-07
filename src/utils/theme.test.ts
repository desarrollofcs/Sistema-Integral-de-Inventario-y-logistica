/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { THEME_OPTIONS } from '../components/ThemeSelector';

test('theme options includes Claro Institucional with id original', () => {
  const original = THEME_OPTIONS.find((t) => t.id === 'original');
  assert.ok(original !== undefined, 'Expected original theme to be present');
  assert.equal(original?.name, 'Claro Institucional');
  assert.equal(original?.subtitle, 'Estilo clásico FCS');
  assert.equal(original?.accentPreview, '#0B2340');
  assert.equal(original?.textPreview, '#0f172a');
  assert.equal(original?.cardPreview, '#ffffff');
  assert.equal(original?.bgPreview, '#f8fafc');
  assert.equal(original?.borderPreview, '#e2e8f0');
});

test('original theme description matches requirements', () => {
  const original = THEME_OPTIONS.find((t) => t.id === 'original');
  assert.equal(
    original?.description,
    'Aspecto limpio y diáfano con azul institucional FCS, fondos blancos nítidos y lectura equilibrada.'
  );
});
