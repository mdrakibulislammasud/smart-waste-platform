

type ReceiptData = {
  receiptNumber: string;
  paymentDate: string;
  customerName: string;
  customerEmail: string;
  requestNumber: string;
  transactionId: string;
  gateway: string;
  method: string;
  amount: number;
  currency: string;
  status: string;
  supportEmail?: string;
  supportPhone?: string;
  paymentChannel?: string;
  paymentProvider?: string;
  bankTransactionId?: string;
  customerPhone?: string;
  pickupAddress?: string;
};

const GREEN: [number, number, number] = [4, 120, 87];
const DARK: [number, number, number] = [25, 42, 35];
const MUTED: [number, number, number] = [105, 120, 111];
const PALE: [number, number, number] = [241, 248, 243];
const BORDER: [number, number, number] = [224, 234, 227];
const WHITE: [number, number, number] = [255, 255, 255];
const PAID_BG: [number, number, number] = [226, 247, 235];

const show = (value?: string | null) =>
  value?.trim() || "Not available";

const money = (amount: number, currency: string) => {
  const code = currency?.trim() || "BDT";

  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  } catch {
    return `${Number(amount || 0).toFixed(2)} ${code}`;
  }
};

export async function downloadPaymentReceiptPdf(data: ReceiptData) {
  if (data.status?.toUpperCase() !== "PAID") {
    throw new Error("A receipt can only be generated for a paid transaction.");
  }

  const { default: jsPDF } = await import("jspdf"); // loaded only when a receipt is requested
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const W = 210;
  const M = 15;
  const CW = W - M * 2;
  const GAP = 9;
  const COL = (CW - GAP) / 2;
  const FOOTER_Y = 279;

  let y = 13;

  const font = (
    size: number,
    bold = false,
    color: [number, number, number] = DARK,
  ) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };

  const line = (position: number) => {
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.line(M, position, W - M, position);
  };

  const roundedCard = (
    x: number,
    top: number,
    width: number,
    height: number,
    fill: [number, number, number] = WHITE,
  ) => {
    doc.setFillColor(...fill);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.roundedRect(x, top, width, height, 2, 2, "FD");
  };

  const section = (heading: string) => {
    y += 3;

    font(8, true, GREEN);
    doc.text(heading.toUpperCase(), M, y);

    y += 2;
    line(y);
    y += 5;
  };

  const field = (
    label: string,
    value: string,
    x: number,
    top: number,
    width: number,
  ) => {
    font(6.7, false, MUTED);
    doc.text(label.toUpperCase(), x, top);

    font(8, true, DARK);

    const lines = doc.splitTextToSize(show(value), width);
    doc.text(lines, x, top + 4);

    return Math.max(8, lines.length * 3.7 + 4);
  };

  const row = (
    label1: string,
    value1: string,
    label2: string,
    value2: string,
  ) => {
    const leftHeight = field(label1, value1, M, y, COL);
    const rightHeight = field(
      label2,
      value2,
      M + COL + GAP,
      y,
      COL,
    );

    y += Math.max(leftHeight, rightHeight) + 3;
  };

  const fullField = (label: string, value: string) => {
    const height = field(label, value, M, y, CW);
    y += height + 2;
  };

  // HEADER
  font(19, true, GREEN);
  doc.text("EcoCollect", M, y + 7);

  font(6.5, false, MUTED);
  doc.text(
    "SMART WASTE COLLECTION & RECYCLING",
    M,
    y + 12,
  );

  roundedCard(W - M - 25, y + 1, 25, 10, PAID_BG);

  font(8, true, GREEN);
  doc.text("PAID", W - M - 12.5, y + 7.5, {
    align: "center",
  });

  y += 18;
  line(y);

  // TITLE
  y += 7;

  font(16, true, DARK);
  doc.text("Payment Receipt", M, y);

  font(7.5, false, MUTED);
  doc.text(
    "Official confirmation of your successful payment.",
    M,
    y + 5,
  );

  y += 12;

  // RECEIPT INFORMATION
  roundedCard(M, y, CW, 19, PALE);

  font(6.5, false, MUTED);
  doc.text("RECEIPT NUMBER", M + 5, y + 6);

  font(8.5, true, DARK);
  doc.text(show(data.receiptNumber), M + 5, y + 11);

  font(6.5, false, MUTED);
  doc.text("PAYMENT DATE", W - M - 5, y + 6, {
    align: "right",
  });

  font(8, true, DARK);
  doc.text(show(data.paymentDate), W - M - 5, y + 11, {
    align: "right",
  });

  font(7, true, GREEN);
  doc.text("PAYMENT SUCCESSFUL", M + 5, y + 16);

  y += 22;

  // CUSTOMER INFORMATION
  section("Customer Information");

  row(
    "Customer Name",
    data.customerName,
    "Email Address",
    data.customerEmail,
  );

  row(
    "Phone Number",
    show(data.customerPhone),
    "Request Number",
    data.requestNumber,
  );

  fullField("Pickup Address", show(data.pickupAddress));

  // PAYMENT SUMMARY
  y += 1;
  roundedCard(M, y, CW, 21, PALE);

  font(7, false, MUTED);
  doc.text("TOTAL AMOUNT PAID", M + 5, y + 7);

  font(16, true, GREEN);
  doc.text(
    money(data.amount, data.currency),
    M + 5,
    y + 15,
  );

  font(6.5, false, MUTED);
  doc.text("STATUS", W - M - 5, y + 7, {
    align: "right",
  });

  font(8.5, true, GREEN);
  doc.text("PAID", W - M - 5, y + 14, {
    align: "right",
  });

  y += 25;

  // TRANSACTION DETAILS
  section("Transaction Details");

  row(
    "Transaction ID",
    data.transactionId,
    "Payment Gateway",
    data.gateway,
  );

  row(
    "Payment Method",
    data.method,
    "Payment Provider",
    show(data.paymentProvider),
  );

  row(
    "Payment Channel",
    show(data.paymentChannel),
    "Bank Transaction ID",
    show(data.bankTransactionId),
  );

  // VERIFICATION NOTE
  y += 1;

  roundedCard(M, y, CW, 15, PALE);

  font(7, true, GREEN);
  doc.text("PAYMENT VERIFICATION", M + 4, y + 5);

  font(7, false, DARK);
  doc.text(
    "This receipt confirms a payment marked as PAID after server-side gateway verification.",
    M + 4,
    y + 10,
  );

  y += 19;

  // SUPPORT
  section("Customer Support");

  row(
    "Support Email",
    show(data.supportEmail),
    "Support Phone",
    show(data.supportPhone),
  );

  // FOOTER - FIXED AT BOTTOM
  line(FOOTER_Y - 5);

  font(10, true, GREEN);
  doc.text("EcoCollect", M, FOOTER_Y + 1);

  font(6.5, false, MUTED);
  doc.text(
    "Thank you for supporting responsible waste collection and recycling.",
    M,
    FOOTER_Y + 6,
  );

  font(6.2, false, MUTED);
  doc.text(
    "Computer-generated receipt",
    W - M,
    FOOTER_Y + 6,
    { align: "right" },
  );

  // SINGLE-PAGE A4 RECEIPT
  // No addPage() is used, so the receipt will not create
  // an unnecessary second page.

  const receiptName = (data.receiptNumber || "payment")
    .replace(/[^a-zA-Z0-9-_]/g, "-");

  doc.save(`EcoCollect-Receipt-${receiptName}.pdf`);
}
