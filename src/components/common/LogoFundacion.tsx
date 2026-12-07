/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Logotipo de Fundación Carlos Slim.
 *  - auto: versión gris/negra en tema claro y blanca en tema oscuro.
 *  - claro / oscuro: fuerza una versión (p. ej. "oscuro" sobre fondos azules).
 */

import React from 'react';

const CLARO = '/logos/fcs-logo-claro.png';
const OSCURO = '/logos/fcs-logo-oscuro.png';

export const LogoFundacion: React.FC<{ variante?: 'auto' | 'claro' | 'oscuro'; className?: string }> = ({
  variante = 'auto',
  className = 'h-6',
}) => {
  if (variante !== 'auto') {
    return <img src={variante === 'claro' ? CLARO : OSCURO} alt="Fundación Carlos Slim" className={`w-auto object-contain ${className}`} />;
  }
  return (
    <>
      <img src={CLARO} alt="Fundación Carlos Slim" className={`w-auto object-contain dark:hidden ${className}`} />
      <img src={OSCURO} alt="Fundación Carlos Slim" className={`hidden w-auto object-contain dark:block ${className}`} />
    </>
  );
};
