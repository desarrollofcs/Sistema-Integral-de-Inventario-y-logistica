/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Truck, Upload, FileText, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Solicitud } from '../../../types/solicitudes';
import { OrdenPreparacion, EvidenciaEnvio } from '../../../types/envios';
import { StorageService } from '../../../services/storageService';

interface ModalDespachoEnvioProps {
  isOpen: boolean;
  onClose: () => void;
  solicitud: Solicitud;
  orden: OrdenPreparacion;
  onConfirmarDespacho: (
    solicitud: Solicitud,
    ordenId: string,
    datosDespacho: {
      transportista: string;
      numeroGuia?: string;
      tipoEntrega: string;
      responsableDespacho: string;
      observaciones?: string;
    }
  ) => void;
}

export const ModalDespachoEnvio: React.FC<ModalDespachoEnvioProps> = ({
  isOpen,
  onClose,
  solicitud,
  orden,
  onConfirmarDespacho,
}) => {
  if (!isOpen) return null;

  const [transportista, setTransportista] = useState('Transportes Consolidados FCS');
  const [numeroGuia, setNumeroGuia] = useState('');
  const [tipoEntrega, setTipoEntrega] = useState<string>(solicitud.tipoEntregaLogistica || 'Directa a Unidad de Salud');
  const [responsableDespacho, setResponsableDespacho] = useState('Oficial de Embarque SIIL');
  const [observaciones, setObservaciones] = useState('');
  const [evidencias, setEvidencias] = useState<EvidenciaEnvio[]>([]);
  const [subiendoArchivo, setSubiendoArchivo] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubirArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setSubiendoArchivo(true);
    try {
      const res = await StorageService.subirArchivo(file);
      setEvidencias((prev) => [
        ...prev,
        {
          id: res.id,
          nombre: res.nombre,
          tipo: res.tipo || 'application/pdf',
          dataUrl: res.dataUrl,
          fechaSubida: res.fechaSubida,
        },
      ]);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al cargar el documento.');
    } finally {
      setSubiendoArchivo(false);
    }
  };

  const handleConfirmar = () => {
    setErrorMsg(null);
    if (!transportista.trim()) {
      setErrorMsg('Debe registrar el transportista o método de entrega.');
      return;
    }
    if (!responsableDespacho.trim()) {
      setErrorMsg('Debe registrar el responsable del despacho.');
      return;
    }

    onConfirmarDespacho(solicitud, orden.id, {
      transportista,
      numeroGuia,
      tipoEntrega,
      responsableDespacho,
      observaciones,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="siil-cat bg-white dark:bg-[#10304F] rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-3xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#0B2340] dark:bg-[#0B2340] text-white flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="siil-display text-xl font-extrabold text-[#0E2A47] dark:text-white">
                Confirmación de Despacho y Registro de Envío
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Folio Conservado: <span className="font-bold text-[#0B2340]">{solicitud.folio}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Cerrar" className="h-10 w-10 shrink-0 grid place-items-center rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div>
              <strong className="block font-bold">Verificación Logística Aprobada:</strong>
              Esta orden cuenta con el dictamen de verificación logística conforme. Al confirmar, el envío pasará a la <strong>Etapa 3 — En movimiento</strong>.
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-700 dark:text-rose-300 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Resumen de Destino y Contenido */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/20 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-400 font-bold uppercase text-[10px] block">Destinatario / Entidad:</span>
              <span className="font-bold text-[#0E2A47] dark:text-white block">
                {solicitud.responsableDestinatario || solicitud.solicitanteNombre}
              </span>
              <span className="text-slate-600 dark:text-slate-300 block mt-0.5">
                {solicitud.institucion} — {solicitud.entidadFederativa} ({solicitud.unidadSalud})
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-bold uppercase text-[10px] block">Domicilio de Entrega:</span>
              <span className="text-slate-700 dark:text-slate-300 block">
                {solicitud.domicilioEntrega}, CP {solicitud.codigoPostal}
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                Paquetes a despachar: <strong>{orden.paquetes.length} paquete(s)</strong>
              </span>
            </div>
          </div>

          {/* Formulario de Transporte */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Transportista / Paquetería
              </label>
              <input
                type="text"
                placeholder="Ej. DHL Express, Estafeta, Transporte propio FCS..."
                value={transportista}
                onChange={(e) => setTransportista(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Número de Guía (Opcional en entrega directa)
              </label>
              <input
                type="text"
                placeholder="Número de rastreo / albarán (si aplica)"
                value={numeroGuia}
                onChange={(e) => setNumeroGuia(e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Tipo de Modalidad Logística
              </label>
              <select
                value={tipoEntrega}
                onChange={(e) => setTipoEntrega(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
              >
                <option value="Directa a Unidad de Salud">Directa a Unidad de Salud</option>
                <option value="Concentrada en Entidad">Concentrada en Entidad</option>
                <option value="Paquetería Comercial Expresa">Paquetería Comercial Expresa</option>
                <option value="Transporte Propio FCS">Transporte Propio FCS</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Responsable del Despacho
              </label>
              <input
                type="text"
                value={responsableDespacho}
                onChange={(e) => setResponsableDespacho(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200 font-semibold"
              />
            </div>
          </div>

          {/* Carga de Evidencias */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">
              Evidencia / Carta Porte / Foto de Guía
            </label>
            <div className="flex items-center gap-3">
              <label className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl cursor-pointer transition-colors inline-flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-[#0B2340]" />
                {subiendoArchivo ? 'Cargando archivo...' : 'Adjuntar Documento / Foto'}
                <input
                  type="file"
                  onChange={handleSubirArchivo}
                  disabled={subiendoArchivo}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                />
              </label>
              <span className="text-[11px] text-slate-400">Archivos PDF, JPG o PNG hasta 10 MB</span>
            </div>

            {evidencias.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {evidencias.map((ev) => (
                  <div
                    key={ev.id}
                    className="px-2.5 py-1 bg-sky-50 dark:bg-sky-950 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 rounded-lg text-xs font-medium flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[150px]">{ev.nombre}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
              Observaciones del Despacho
            </label>
            <textarea
              rows={2}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Notas relativas al chofer, horario de salida o instrucciones de custodia..."
              className="w-full p-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10304F] text-slate-800 dark:text-slate-200"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <button
            onClick={onClose}
            className="min-h-11 px-5 rounded-full border border-slate-200 dark:border-slate-600 text-[#0E2A47] dark:text-slate-200 text-sm font-bold hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleConfirmar}
            className="min-h-11 px-6 text-sm font-bold text-white bg-[#0B2340] hover:bg-[#0f3459] rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <Truck className="w-4 h-4" />
            Confirmar Despacho e Iniciar Tránsito
          </button>
        </div>
      </div>
    </div>
  );
};
