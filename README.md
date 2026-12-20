# Paper Gauge

Make an actual-size device footprint or four-corner screw-hole template on one A4 sheet. Enter dimensions in millimetres, optionally add inset hole centres, then download the vector PDF. Print on A4 at **Actual size / 100%** and measure the calibration line before using the template. No data or files are sent from the editor.

Open `dist/index.html` directly; no packages or build required.

## Verification

Run `python3 tests/browser.py /tmp/paper-gauge-check.pdf` with Firefox installed. The suite runs at phone and desktop widths and captures the PDF produced by the actual download action. Inspect the PDF with `pdfinfo`; it should contain one A4 page.
