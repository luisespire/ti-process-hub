/**
 * Generación del reporte de vigencia y frecuencia de consultas (CU-19).
 * Recibe los datos que entrega GET /api/reportes/vigencia-consultas y produce un PDF.
 */
import { jsPDF } from 'jspdf';

const MARGEN = 14;
const ALTO_PAGINA = 280;

export function generarPdfReporte(reporte) {
  const doc = new jsPDF();
  let y = MARGEN;

  const nuevaLinea = (alto = 6) => {
    y += alto;
    if (y > ALTO_PAGINA) {
      doc.addPage();
      y = MARGEN;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(reporte.institucion, MARGEN, y);
  nuevaLinea(8);

  doc.setFontSize(12);
  doc.text(reporte.titulo, MARGEN, y);
  nuevaLinea(7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Generado por: ${reporte.generadoPor}`, MARGEN, y);
  nuevaLinea();
  doc.text(`Fecha: ${new Date(reporte.generadoEl).toLocaleString('es-PE')}`, MARGEN, y);
  nuevaLinea(10);

  doc.setFont('helvetica', 'bold');
  doc.text('Resumen', MARGEN, y);
  nuevaLinea();
  doc.setFont('helvetica', 'normal');
  const r = reporte.resumen;
  [
    `Total de procesos: ${r.totalProcesos}`,
    `Vigentes: ${r.documentosVigentes}   Por actualizar: ${r.documentosPorActualizar}`,
    `Porcentaje de vigencia: ${r.porcentajeVigencia}%`,
    `Consultas totales: ${r.totalConsultas}   Descargas totales: ${r.totalDescargas}`,
  ].forEach((linea) => {
    doc.text(linea, MARGEN, y);
    nuevaLinea();
  });
  nuevaLinea(4);

  doc.setFont('helvetica', 'bold');
  doc.text('Por área', MARGEN, y);
  nuevaLinea();
  doc.setFont('helvetica', 'normal');
  reporte.porArea.forEach((area) => {
    doc.text(
      `${area.area}: ${area.total} proceso(s), ${area.vigentes} vigente(s), ${area.porActualizar} por actualizar, ${area.consultas} consulta(s)`,
      MARGEN,
      y
    );
    nuevaLinea();
  });
  nuevaLinea(4);

  doc.setFont('helvetica', 'bold');
  doc.text('Procesos (ordenados por consultas)', MARGEN, y);
  nuevaLinea();
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  reporte.procesos.forEach((p) => {
    doc.text(`${p.codigo}  ${p.titulo}`, MARGEN, y);
    doc.text(`${p.estado} | ${p.area} | consultas: ${p.consultas} | descargas: ${p.descargas}`, MARGEN + 6, y + 4);
    nuevaLinea(10);
  });

  doc.save(`reporte-vigencia-${new Date().toISOString().slice(0, 10)}.pdf`);
}
