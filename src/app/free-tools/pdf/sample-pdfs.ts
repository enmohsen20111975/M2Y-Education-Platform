import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

/**
 * 1-click realistic engineering samples for Free PDF Studio (Wave S1 — Edge).
 * Builds two genuine multi-page PDF documents 100% in-browser with pdf-lib —
 * a pump datasheet and a motor test report — so visitors can try inspect /
 * merge / split / annotate instantly without hunting for files. Zero server
 * involvement: the bytes are produced in the browser and downloaded locally.
 */

export interface GeneratedSamplePdf {
  filename: string;
  bytes: Uint8Array;
}

interface PageSpec {
  title: string;
  body: string[];
}

async function buildPdf(filename: string, pages: PageSpec[], footer: string): Promise<GeneratedSamplePdf> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  pages.forEach((page, pageIndex) => {
    const sheet = pdf.addPage([595.28, 841.89]); // A4
    const { width, height } = sheet.getSize();
    const accent = rgb(0.11, 0.47, 0.35);
    sheet.drawRectangle({ x: 0, y: height - 64, width, height: 64, color: accent });
    sheet.drawText(page.title, { x: 42, y: height - 42, size: 18, font: bold, color: rgb(1, 1, 1) });
    let cursor = height - 100;
    for (const line of page.body) {
      sheet.drawText(line, { x: 42, y: cursor, size: 11, font, color: rgb(0.15, 0.15, 0.15) });
      cursor -= 22;
    }
    sheet.drawText(`${footer}  ·  ${pageIndex + 1}/${pages.length}`, {
      x: 42,
      y: 32,
      size: 9,
      font,
      color: rgb(0.45, 0.45, 0.45),
    });
  });

  const bytes = await pdf.save();
  return { filename, bytes };
}

/** Two-page pump datasheet (realistic centrifugal pump duty points). */
function buildPumpDatasheet(): Promise<GeneratedSamplePdf> {
  return buildPdf(
    "M2Y-Sample-Pump-Datasheet-P101.pdf",
    [
      {
        title: "Centrifugal Pump Datasheet - P-101",
        body: [
          "Service: Boiler feed water  |  Manufacturer doc ref: DS-P101-R3",
          "Rated flow: 120 m3/h  |  Rated head: 68 m  |  Efficiency: 78%",
          "Suction: 2.5 bar(g) @ 30 degC  |  NPSHR: 3.2 m  |  NPSHA (calc): 6.8 m",
          "Impeller: 265 mm  |  Speed: 2900 rpm  |  Shaft power: 33.9 kW",
          "Motor: 45 kW, 400 V, 50 Hz, IE3, IP55  |  Coupling: flexible spacer",
          "",
          "Duty points (Q m3/h / H m / eta %):",
          "  40 / 74 / 62      80 / 71 / 73      120 / 68 / 78",
          "  140 / 63 / 76     160 / 57 / 71     180 / 49 / 62",
        ],
      },
      {
        title: "Materials & Test Acceptance - P-101",
        body: [
          "Casing: ASTM A216 WCB  |  Impeller: ASTM A743 CF8M",
          "Wear rings: 13% Cr steel, clearance 0.35 mm (new)",
          "Hydrotest: 1.5x design pressure, 30 min hold - PASS",
          "Vibration at duty: 2.9 mm/s RMS (ISO 10816 zone A/B)",
          "Balance grade: G6.3 @ 2900 rpm",
          "Witness points: hydro + performance + vibration (customer)",
        ],
      },
    ],
    "M2Y Engineering sample document (generated in-browser)",
  );
}

/** Three-page motor test report (realistic induction motor FAT results). */
function buildMotorTestReport(): Promise<GeneratedSamplePdf> {
  return buildPdf(
    "M2Y-Sample-Motor-Test-Report-M205.pdf",
    [
      {
        title: "Induction Motor Test Report - M-205",
        body: [
          "Unit: 75 kW, 400 V, 50 Hz, 2-pole, IE3 squirrel cage",
          "Serial: EMX-2026-0417  |  Test standard: IEC 60034-2-1",
          "Insulation class: F / temperature rise class B",
          "",
          "No-load test: 400.2 V  |  14.8 A  |  2.61 kW",
          "Locked rotor: 412 A  |  Torque 310 Nm",
          "Load points measured at 50/75/100% with slip & losses",
        ],
      },
      {
        title: "Measured Performance - M-205",
        body: [
          "Load   Current   Efficiency   Power factor   Slip",
          " 25%     36.1 A     91.2 %        0.72        0.6 %",
          " 50%     66.8 A     94.6 %        0.84        1.1 %",
          " 75%     97.5 A     95.3 %        0.88        1.7 %",
          "100%    128.9 A     95.1 %        0.89        2.4 %",
          "",
          "Conclusion: efficiency exceeds IE3 threshold at all loads. ACCEPTED.",
        ],
      },
      {
        title: "Temperature Rise & Vibration - M-205",
        body: [
          "Rated-load winding rise: 63 K (limit 80 K, class F) - PASS",
          "Bearing DE temp: 58 degC  |  NDE: 55 degC after 2 h",
          "Vibration: 1.8 mm/s RMS (ISO 20816 zone A)",
          "Noise @ 1 m: 82 dB(A)",
          "Insulation resistance: 1.2 GOhm @ 500 VDC",
          "Signed: QA lab  |  Reviewed: chief engineer",
        ],
      },
    ],
    "M2Y Engineering sample document (generated in-browser)",
  );
}

/** Generates both sample documents in-memory (client-side only). */
export async function generateSamplePdfs(): Promise<GeneratedSamplePdf[]> {
  return Promise.all([buildPumpDatasheet(), buildMotorTestReport()]);
}

/** Triggers a browser download for one generated sample document. */
export function downloadSamplePdf(sample: GeneratedSamplePdf): void {
  const buffer = new Uint8Array(sample.bytes);
  const blob = new Blob([buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = sample.filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
