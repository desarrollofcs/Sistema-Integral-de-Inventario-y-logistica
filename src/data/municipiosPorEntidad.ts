/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Municipios / alcaldías por entidad federativa para listas dependientes.
 * Incluye las 16 alcaldías de la Ciudad de México y los municipios principales
 * de cada entidad. Para municipios no listados se ofrece la opción "Otro".
 * TODO: sustituir por el catálogo completo INEGI (AGEEML) servido desde la base de datos.
 */
export const MUNICIPIOS_POR_ENTIDAD: Record<string, string[]> = {
  'Aguascalientes': ['Aguascalientes', 'Asientos', 'Calvillo', 'Jesús María', 'Pabellón de Arteaga', 'Rincón de Romos', 'San Francisco de los Romo'],
  'Baja California': ['Ensenada', 'Mexicali', 'Playas de Rosarito', 'San Felipe', 'San Quintín', 'Tecate', 'Tijuana'],
  'Baja California Sur': ['Comondú', 'La Paz', 'Loreto', 'Los Cabos', 'Mulegé'],
  'Campeche': ['Calkiní', 'Campeche', 'Carmen', 'Champotón', 'Escárcega', 'Hecelchakán', 'Hopelchén'],
  'Chiapas': ['Comitán de Domínguez', 'Ocosingo', 'Palenque', 'San Cristóbal de las Casas', 'Tapachula', 'Tonalá', 'Tuxtla Gutiérrez', 'Villaflores'],
  'Chihuahua': ['Chihuahua', 'Cuauhtémoc', 'Delicias', 'Hidalgo del Parral', 'Juárez', 'Nuevo Casas Grandes', 'Ojinaga'],
  'Ciudad de México': ['Álvaro Obregón', 'Azcapotzalco', 'Benito Juárez', 'Coyoacán', 'Cuajimalpa de Morelos', 'Cuauhtémoc', 'Gustavo A. Madero', 'Iztacalco', 'Iztapalapa', 'La Magdalena Contreras', 'Miguel Hidalgo', 'Milpa Alta', 'Tláhuac', 'Tlalpan', 'Venustiano Carranza', 'Xochimilco'],
  'Coahuila': ['Acuña', 'Monclova', 'Piedras Negras', 'Ramos Arizpe', 'Sabinas', 'Saltillo', 'San Pedro', 'Torreón'],
  'Colima': ['Armería', 'Colima', 'Comala', 'Coquimatlán', 'Cuauhtémoc', 'Manzanillo', 'Tecomán', 'Villa de Álvarez'],
  'Durango': ['Canatlán', 'Durango', 'Gómez Palacio', 'Lerdo', 'Pueblo Nuevo', 'Santiago Papasquiaro', 'Vicente Guerrero'],
  'Estado de México': ['Atizapán de Zaragoza', 'Chalco', 'Chimalhuacán', 'Cuautitlán Izcalli', 'Ecatepec de Morelos', 'Huixquilucan', 'Ixtapaluca', 'Metepec', 'Naucalpan de Juárez', 'Nezahualcóyotl', 'Tecámac', 'Texcoco', 'Tlalnepantla de Baz', 'Toluca', 'Valle de Chalco Solidaridad', 'Zinacantepec'],
  'Guanajuato': ['Celaya', 'Dolores Hidalgo', 'Guanajuato', 'Irapuato', 'León', 'Pénjamo', 'Salamanca', 'San Miguel de Allende', 'Silao'],
  'Guerrero': ['Acapulco de Juárez', 'Chilpancingo de los Bravo', 'Iguala de la Independencia', 'Ometepec', 'Taxco de Alarcón', 'Tlapa de Comonfort', 'Zihuatanejo de Azueta'],
  'Hidalgo': ['Actopan', 'Huejutla de Reyes', 'Ixmiquilpan', 'Mineral de la Reforma', 'Pachuca de Soto', 'Tula de Allende', 'Tulancingo de Bravo'],
  'Jalisco': ['Guadalajara', 'Lagos de Moreno', 'Puerto Vallarta', 'San Pedro Tlaquepaque', 'Tepatitlán de Morelos', 'Tlajomulco de Zúñiga', 'Tonalá', 'Zapopan', 'Zapotlán el Grande'],
  'Michoacán': ['Apatzingán', 'Hidalgo', 'Lázaro Cárdenas', 'Morelia', 'Pátzcuaro', 'Sahuayo', 'Uruapan', 'Zamora', 'Zitácuaro'],
  'Morelos': ['Cuautla', 'Cuernavaca', 'Emiliano Zapata', 'Jiutepec', 'Temixco', 'Xochitepec', 'Yautepec'],
  'Nayarit': ['Bahía de Banderas', 'Compostela', 'Ixtlán del Río', 'Santiago Ixcuintla', 'Tecuala', 'Tepic', 'Tuxpan'],
  'Nuevo León': ['Apodaca', 'Cadereyta Jiménez', 'García', 'General Escobedo', 'Guadalupe', 'Juárez', 'Monterrey', 'San Nicolás de los Garza', 'San Pedro Garza García', 'Santa Catarina'],
  'Oaxaca': ['Juchitán de Zaragoza', 'Oaxaca de Juárez', 'Salina Cruz', 'San Juan Bautista Tuxtepec', 'Santa Cruz Xoxocotlán', 'Santa Lucía del Camino', 'Santa María Huatulco'],
  'Puebla': ['Atlixco', 'Cholula de Rivadavia', 'Huauchinango', 'Puebla', 'San Andrés Cholula', 'San Martín Texmelucan', 'Tehuacán', 'Teziutlán'],
  'Querétaro': ['Corregidora', 'El Marqués', 'Pedro Escobedo', 'Querétaro', 'San Juan del Río', 'Tequisquiapan'],
  'Quintana Roo': ['Bacalar', 'Benito Juárez', 'Cozumel', 'Felipe Carrillo Puerto', 'Othón P. Blanco', 'Playa del Carmen (Solidaridad)', 'Tulum'],
  'San Luis Potosí': ['Ciudad Valles', 'Matehuala', 'Rioverde', 'San Luis Potosí', 'Soledad de Graciano Sánchez', 'Tamazunchale'],
  'Sinaloa': ['Ahome', 'Culiacán', 'Guasave', 'Mazatlán', 'Navolato', 'Salvador Alvarado'],
  'Sonora': ['Cajeme', 'Guaymas', 'Hermosillo', 'Navojoa', 'Nogales', 'San Luis Río Colorado'],
  'Tabasco': ['Cárdenas', 'Centro', 'Comalcalco', 'Cunduacán', 'Huimanguillo', 'Macuspana', 'Paraíso'],
  'Tamaulipas': ['Altamira', 'Ciudad Madero', 'Matamoros', 'Nuevo Laredo', 'Reynosa', 'Tampico', 'Victoria'],
  'Tlaxcala': ['Apizaco', 'Calpulalpan', 'Chiautempan', 'Huamantla', 'Tlaxcala', 'Zacatelco'],
  'Veracruz': ['Coatzacoalcos', 'Córdoba', 'Minatitlán', 'Orizaba', 'Poza Rica de Hidalgo', 'Tuxpan', 'Veracruz', 'Xalapa'],
  'Yucatán': ['Kanasín', 'Mérida', 'Progreso', 'Tekax', 'Ticul', 'Tizimín', 'Umán', 'Valladolid'],
  'Zacatecas': ['Fresnillo', 'Guadalupe', 'Jerez', 'Río Grande', 'Sombrerete', 'Zacatecas'],
};

export const OTRO_MUNICIPIO = 'Otro (capturar)';
