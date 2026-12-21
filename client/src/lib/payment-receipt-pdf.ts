type ReceiptData = {
  receiptNumber: string; paymentDate: string; customerName: string; customerEmail: string;
  requestNumber: string; transactionId: string; gateway: string; method: string;
  amount: number; currency: string; status: string; supportEmail?: string; supportPhone?: string;
};

const safe = (value: string) => value.normalize("NFKD").replace(/[^\x20-\x7E]/g, "?").replace(/([\\()])/g, "\\$1");

export function downloadPaymentReceiptPdf(data: ReceiptData) {
  const newline = String.fromCharCode(10);
  const amount = `${Number(data.amount).toFixed(2)} ${data.currency || "BDT"}`;
  const rows = [
    "ECOCYCLE | SMART WASTE COLLECTION & RECYCLING", "OFFICIAL PAYMENT RECEIPT", "",
    `Receipt number: ${data.receiptNumber}`, `Payment date: ${data.paymentDate}`, `Payment status: ${data.status}`, "",
    "CUSTOMER", `Name: ${data.customerName || "Not provided"}`, `Email: ${data.customerEmail || "Not provided"}`, "",
    "COLLECTION & TRANSACTION", `Collection request: ${data.requestNumber || "Not available"}`,
    `Transaction ID: ${data.transactionId || "Not available"}`, `Payment gateway: ${data.gateway}`,
    `Payment method: ${data.method || "Not provided by gateway"}`, "", `TOTAL PAID: ${amount}`, "",
    "This receipt represents a payment marked PAID after server-side gateway verification.",
    data.supportEmail ? `Support email: ${data.supportEmail}` : "Company support email: Not configured",
    data.supportPhone ? `Support phone: ${data.supportPhone}` : "Company phone: Not configured",
    "Thank you for supporting responsible waste collection and recycling.",
  ].map(safe);
  const commands = ["BT", "/F1 16 Tf", "50 790 Td", `(${rows[0]}) Tj`, "/F1 13 Tf", "0 -30 Td", `(${rows[1]}) Tj`, "/F1 10 Tf"];
  for (const row of rows.slice(2)) commands.push("0 -22 Td", `(${row}) Tj`);
  commands.push("ET");
  const stream = commands.join(newline);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${new TextEncoder().encode(stream).length} >>${newline}stream${newline}${stream}${newline}endstream`,
  ];
  let pdf = `%PDF-1.4${newline}`;
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(new TextEncoder().encode(pdf).length);
    pdf += `${i + 1} 0 obj${newline}${objects[i]}${newline}endobj${newline}`;
  }
  const xref = new TextEncoder().encode(pdf).length;
  pdf += `xref${newline}0 ${objects.length + 1}${newline}0000000000 65535 f ${newline}`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, "0")} 00000 n ${newline}`;
  pdf += `trailer${newline}<< /Size ${objects.length + 1} /Root 1 0 R >>${newline}startxref${newline}${xref}${newline}%%EOF`;
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = `EcoCycle-Receipt-${safe(data.receiptNumber)}.pdf`;
  document.body.appendChild(anchor); anchor.click(); anchor.remove();
  URL.revokeObjectURL(url);
}
