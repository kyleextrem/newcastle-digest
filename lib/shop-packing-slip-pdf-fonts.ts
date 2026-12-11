/**
 * Register pdfkit standard fonts used by the packing slip.
 *
 * pdfkit 0.21+ loads Helvetica*.cjs relative to its package directory. Once
 * Next.js bundles pdfkit into a serverless chunk those relative requires fail.
 * Static imports + registerStdFonts() keep the font metrics in the module graph
 * so generation works whether pdfkit is external or bundled.
 */
import { registerStdFonts } from 'pdfkit';
import Helvetica from 'pdfkit/standard-fonts/Helvetica';
import HelveticaBold from 'pdfkit/standard-fonts/HelveticaBold';

let registered = false;

export function ensurePackingSlipFonts(): void {
  if (registered) {
    return;
  }
  registerStdFonts(Helvetica, HelveticaBold);
  registered = true;
}

ensurePackingSlipFonts();
