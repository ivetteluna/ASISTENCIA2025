export interface PDFReportData {
  date: string
  levels: any[]
  general_totals: any
  logoUrl: string
}

export function generatePDFReport(data: PDFReportData): string {
  const { date, levels, general_totals, logoUrl } = data
  
  // Crear el HTML para el PDF con mejor formato
  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <title>Reporte de Asistencia - ${date}</title>
      <style>
        @page {
          margin: 20mm;
          size: A4;
        }
        
        body {
          font-family: 'Arial', sans-serif;
          margin: 0;
          padding: 0;
          font-size: 11px;
          line-height: 1.4;
          color: #333;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 3px solid #2563eb;
          padding-bottom: 20px;
          page-break-inside: avoid;
        }
        
        .logo {
          max-height: 100px;
          max-width: 200px;
          margin: 0 auto 15px auto;
          display: block;
        }
        
        .main-title {
          font-size: 28px;
          font-weight: bold;
          color: #1f2937;
          margin: 15px 0 10px 0;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        .report-title {
          font-size: 24px;
          font-weight: bold;
          color: #2563eb;
          margin: 10px 0;
          text-transform: uppercase;
        }
        
        .date-info {
          font-size: 16px;
          color: #6b7280;
          margin: 10px 0;
          font-weight: 500;
        }
        
        .summary-section {
          margin: 25px 0;
          background: #f8fafc;
          padding: 20px;
          border-radius: 8px;
          border: 2px solid #e2e8f0;
          page-break-inside: avoid;
        }
        
        .summary-title {
          font-size: 18px;
          font-weight: bold;
          color: #1f2937;
          margin-bottom: 15px;
          text-align: center;
          text-transform: uppercase;
        }
        
        .summary-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 20px;
          text-align: center;
        }
        
        .summary-item {
          background: white;
          padding: 15px;
          border-radius: 6px;
          border: 1px solid #d1d5db;
        }
        
        .summary-number {
          font-size: 28px;
          font-weight: bold;
          margin: 8px 0;
        }
        
        .summary-hembras { color: #ec4899; }
        .summary-varones { color: #3b82f6; }
        .summary-total { color: #10b981; }
        
        .summary-label {
          font-size: 12px;
          color: #6b7280;
          font-weight: 600;
          text-transform: uppercase;
        }
        
        .summary-percentage {
          font-size: 11px;
          color: #9ca3af;
          margin-top: 4px;
        }
        
        .level-section {
          margin: 25px 0;
          page-break-inside: avoid;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          overflow: hidden;
        }
        
        .level-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 15px 20px;
          font-size: 18px;
          font-weight: bold;
          text-transform: uppercase;
        }
        
        .level-stats {
          background: #f1f5f9;
          padding: 12px 20px;
          border-bottom: 1px solid #e2e8f0;
          font-size: 12px;
        }
        
        .level-stats strong {
          color: #1f2937;
        }
        
        .grade-section {
          margin: 0;
          border-bottom: 1px solid #f1f5f9;
        }
        
        .grade-header {
          background: #f8fafc;
          padding: 12px 20px;
          border-bottom: 1px solid #e2e8f0;
          font-weight: bold;
          font-size: 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .grade-stats {
          display: flex;
          gap: 15px;
          font-size: 11px;
        }
        
        .stat-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
          font-size: 10px;
        }
        
        .stat-hembras { background: #fce7f3; color: #be185d; }
        .stat-varones { background: #dbeafe; color: #1d4ed8; }
        .stat-total { background: #d1fae5; color: #065f46; }
        
        .sections-table {
          width: 100%;
          border-collapse: collapse;
          margin: 0;
        }
        
        .sections-table th {
          background: #f8fafc;
          padding: 8px 6px;
          text-align: center;
          font-weight: 600;
          border-bottom: 2px solid #e2e8f0;
          font-size: 10px;
          color: #374151;
        }
        
        .sections-table td {
          padding: 6px;
          text-align: center;
          border-bottom: 1px solid #f1f5f9;
          font-size: 10px;
        }
        
        .sections-table tr:nth-child(even) {
          background: #f9fafb;
        }
        
        .section-name {
          font-weight: 600;
          text-align: left !important;
          color: #1f2937;
        }
        
        .number-cell {
          font-weight: 600;
          color: #1f2937;
        }
        
        .percentage-cell {
          font-size: 9px;
          color: #6b7280;
          font-weight: 500;
        }
        
        .footer {
          margin-top: 30px;
          text-align: center;
          font-size: 9px;
          color: #9ca3af;
          border-top: 1px solid #e5e7eb;
          padding-top: 15px;
          page-break-inside: avoid;
        }
        
        .footer p {
          margin: 3px 0;
        }
        
        @media print {
          body { 
            font-size: 10px;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .level-section { 
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .grade-section { 
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .summary-section {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <img src="${logoUrl}" alt="Logo Centro Educativo Carlos Díaz" class="logo">
        <div class="main-title">Centro Educativo Carlos Díaz</div>
        <div class="report-title">Reporte</div>
        <div class="date-info">
          Reporte de Asistencia Escolar<br>
          ${new Date(date).toLocaleDateString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      <div class="summary-section">
        <div class="summary-title">Resumen General</div>
        <div class="summary-grid">
          <div class="summary-item">
            <div class="summary-number summary-hembras">${general_totals.total_hembras}</div>
            <div class="summary-label">Total Hembras</div>
            <div class="summary-percentage">${general_totals.porcentaje_hembras.toFixed(1)}% de ${general_totals.total_matricula_hembras}</div>
          </div>
          <div class="summary-item">
            <div class="summary-number summary-varones">${general_totals.total_varones}</div>
            <div class="summary-label">Total Varones</div>
            <div class="summary-percentage">${general_totals.porcentaje_varones.toFixed(1)}% de ${general_totals.total_matricula_varones}</div>
          </div>
          <div class="summary-item">
            <div class="summary-number summary-total">${general_totals.total_estudiantes}</div>
            <div class="summary-label">Total General</div>
            <div class="summary-percentage">${general_totals.porcentaje_total.toFixed(1)}% de ${general_totals.total_matricula}</div>
          </div>
        </div>
      </div>

      ${levels.map(level => `
        <div class="level-section">
          <div class="level-header">${level.level}</div>
          <div class="level-stats">
            <strong>Totales del Nivel:</strong> 
            Hembras: <strong>${level.total_hembras}</strong> (${level.porcentaje_hembras.toFixed(1)}%) • 
            Varones: <strong>${level.total_varones}</strong> (${level.porcentaje_varones.toFixed(1)}%) • 
            Total: <strong>${level.total_estudiantes}</strong> (${level.porcentaje_total.toFixed(1)}%)
          </div>
          
          ${level.grades.map(grade => `
            <div class="grade-section">
              <div class="grade-header">
                <span><strong>${grade.grade}</strong></span>
                <div class="grade-stats">
                  <span class="stat-badge stat-hembras">H: ${grade.total_hembras} (${grade.porcentaje_hembras.toFixed(1)}%)</span>
                  <span class="stat-badge stat-varones">V: ${grade.total_varones} (${grade.porcentaje_varones.toFixed(1)}%)</span>
                  <span class="stat-badge stat-total">Total: ${grade.total_estudiantes} (${grade.porcentaje_total.toFixed(1)}%)</span>
                </div>
              </div>
              
              <table class="sections-table">
                <thead>
                  <tr>
                    <th style="width: 15%;">Sección</th>
                    <th style="width: 10%;">Hembras</th>
                    <th style="width: 8%;">% H</th>
                    <th style="width: 10%;">Varones</th>
                    <th style="width: 8%;">% V</th>
                    <th style="width: 10%;">Total</th>
                    <th style="width: 8%;">% Total</th>
                    <th style="width: 10%;">Mat. H</th>
                    <th style="width: 10%;">Mat. V</th>
                    <th style="width: 11%;">Mat. Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${grade.sections.map(section => `
                    <tr>
                      <td class="section-name">${section.section}</td>
                      <td class="number-cell">${section.hembras}</td>
                      <td class="percentage-cell">${section.porcentaje_hembras.toFixed(1)}%</td>
                      <td class="number-cell">${section.varones}</td>
                      <td class="percentage-cell">${section.porcentaje_varones.toFixed(1)}%</td>
                      <td class="number-cell">${section.total}</td>
                      <td class="percentage-cell">${section.porcentaje_total.toFixed(1)}%</td>
                      <td>${section.matricula_hembras}</td>
                      <td>${section.matricula_varones}</td>
                      <td><strong>${section.matricula_total}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `).join('')}
        </div>
      `).join('')}

      <div class="footer">
        <p><strong>Reporte generado el ${new Date().toLocaleString('es-ES')}</strong></p>
        <p>Sistema de Asistencia Escolar - Centro Educativo Carlos Díaz</p>
        <p>Este reporte muestra la asistencia registrada para la fecha seleccionada</p>
      </div>
    </body>
    </html>
  `
  
  return html
}
