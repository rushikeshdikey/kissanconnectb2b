import { jsPDF } from "jspdf";

interface InvoiceItem {
  name: string;
  nameHindi: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  total: number;
}

interface InvoiceData {
  orderNumber: string;
  createdAt: Date;
  vendor: {
    businessName: string;
    address: any;
    gstNumber?: string;
  };
  supplier?: {
    businessName: string;
    address: any;
    gstNumber?: string;
    fssaiNumber?: string;
  };
  items: InvoiceItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  deliveryAddress: any;
  deliverySlot: Date;
  paymentMethod: string;
  paymentStatus: string;
}

export function generateInvoicePDF(data: InvoiceData): jsPDF {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Helper function to format currency
  const formatCurrency = (amount: number) => {
    return `₹${(amount / 100).toFixed(2)}`;
  };

  // Helper to format address
  const formatAddress = (addr: any) => {
    if (typeof addr === 'string') return addr;
    if (!addr) return 'N/A';
    const parts = [
      addr.street || addr.line1,
      addr.area || addr.line2,
      addr.city,
      addr.state,
      addr.pincode || addr.zip
    ].filter(Boolean);
    return parts.join(', ');
  };

  let y = 20; // Starting Y position

  // Title
  doc.setFontSize(20);
  doc.setFont('Helvetica', 'bold');
  doc.text('🌾 KISSAN B2B CONNECT', pageWidth / 2, y, { align: 'center' });

  y += 8;
  doc.setFontSize(10);
  doc.setFont('Helvetica', 'normal');
  doc.text('TAX INVOICE', pageWidth / 2, y, { align: 'center' });

  y += 10;

  // Invoice details box
  doc.setFontSize(9);
  doc.setFont('Helvetica', 'bold');
  doc.text(`Invoice No: ${data.orderNumber}`, 15, y);
  doc.text(`Date: ${new Date(data.createdAt).toLocaleDateString('en-IN')}`, pageWidth - 15, y, { align: 'right' });

  y += 10;

  // Supplier and Vendor Details (Two columns)
  const leftCol = 15;
  const rightCol = pageWidth / 2 + 5;

  // Supplier (From)
  doc.setFont('Helvetica', 'bold');
  doc.text('FROM (Supplier):', leftCol, y);
  y += 5;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  if (data.supplier) {
    doc.text(data.supplier.businessName, leftCol, y);
    y += 4;
    const supplierAddr = formatAddress(data.supplier.address);
    const supplierLines = doc.splitTextToSize(supplierAddr, 80);
    doc.text(supplierLines, leftCol, y);
    y += supplierLines.length * 4;
    if (data.supplier.gstNumber) {
      doc.text(`GST: ${data.supplier.gstNumber}`, leftCol, y);
      y += 4;
    }
    if (data.supplier.fssaiNumber) {
      doc.text(`FSSAI: ${data.supplier.fssaiNumber}`, leftCol, y);
    }
  } else {
    doc.text('Not assigned', leftCol, y);
    y += 4;
  }

  // Reset y for vendor column
  let yRight = 53;

  // Vendor (To)
  doc.setFontSize(9);
  doc.setFont('Helvetica', 'bold');
  doc.text('TO (Buyer):', rightCol, yRight);
  yRight += 5;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(data.vendor.businessName, rightCol, yRight);
  yRight += 4;
  const vendorAddr = formatAddress(data.vendor.address);
  const vendorLines = doc.splitTextToSize(vendorAddr, 80);
  doc.text(vendorLines, rightCol, yRight);
  yRight += vendorLines.length * 4;
  if (data.vendor.gstNumber) {
    doc.text(`GST: ${data.vendor.gstNumber}`, rightCol, yRight);
  }

  y = Math.max(y, yRight) + 10;

  // Delivery Details
  doc.setFontSize(9);
  doc.setFont('Helvetica', 'bold');
  doc.text('DELIVERY DETAILS:', leftCol, y);
  y += 5;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  const deliveryAddr = formatAddress(data.deliveryAddress);
  const deliveryLines = doc.splitTextToSize(`Address: ${deliveryAddr}`, pageWidth - 30);
  doc.text(deliveryLines, leftCol, y);
  y += deliveryLines.length * 4;
  doc.text(`Delivery Slot: ${new Date(data.deliverySlot).toLocaleString('en-IN')}`, leftCol, y);

  y += 10;

  // Items Table Header
  doc.setFillColor(34, 197, 94); // Green color
  doc.rect(leftCol, y, pageWidth - 30, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('#', leftCol + 2, y + 5);
  doc.text('Item', leftCol + 10, y + 5);
  doc.text('Qty', leftCol + 100, y + 5);
  doc.text('Rate', leftCol + 125, y + 5);
  doc.text('Amount', pageWidth - 20, y + 5, { align: 'right' });

  y += 10;
  doc.setTextColor(0, 0, 0);
  doc.setFont('Helvetica', 'normal');

  // Items
  data.items.forEach((item, index) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }

    doc.text(`${index + 1}`, leftCol + 2, y);
    doc.text(item.name, leftCol + 10, y);
    doc.text(`${item.quantity} ${item.unit}`, leftCol + 100, y);
    doc.text(formatCurrency(item.pricePerUnit), leftCol + 125, y);
    doc.text(formatCurrency(item.total), pageWidth - 20, y, { align: 'right' });
    y += 5;
  });

  y += 5;
  doc.line(leftCol, y, pageWidth - 15, y);
  y += 7;

  // Totals
  doc.setFont('Helvetica', 'normal');
  const totalsX = pageWidth - 80;
  doc.text('Subtotal:', totalsX, y);
  doc.text(formatCurrency(data.subtotal), pageWidth - 20, y, { align: 'right' });
  y += 5;

  if (data.deliveryFee > 0) {
    doc.text('Delivery Fee:', totalsX, y);
    doc.text(formatCurrency(data.deliveryFee), pageWidth - 20, y, { align: 'right' });
    y += 5;
  }

  if (data.tax > 0) {
    doc.text('Tax:', totalsX, y);
    doc.text(formatCurrency(data.tax), pageWidth - 20, y, { align: 'right' });
    y += 5;
  }

  if (data.discount > 0) {
    doc.text('Discount:', totalsX, y);
    doc.text(`-${formatCurrency(data.discount)}`, pageWidth - 20, y, { align: 'right' });
    y += 5;
  }

  y += 2;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('TOTAL:', totalsX, y);
  doc.text(formatCurrency(data.total), pageWidth - 20, y, { align: 'right' });

  y += 10;

  // Payment Info
  doc.setFontSize(8);
  doc.setFont('Helvetica', 'normal');
  doc.text(`Payment Method: ${data.paymentMethod}`, leftCol, y);
  doc.text(`Payment Status: ${data.paymentStatus}`, leftCol + 60, y);

  // Footer
  y = doc.internal.pageSize.getHeight() - 20;
  doc.setFontSize(7);
  doc.setFont('Helvetica', 'italic');
  doc.setTextColor(100, 100, 100);
  doc.text('This is a computer-generated invoice and does not require a signature.', pageWidth / 2, y, { align: 'center' });
  y += 4;
  doc.text('Thank you for your business!', pageWidth / 2, y, { align: 'center' });

  return doc;
}

export function downloadInvoice(data: InvoiceData) {
  const pdf = generateInvoicePDF(data);
  pdf.save(`Invoice-${data.orderNumber}.pdf`);
}

export function printInvoice(data: InvoiceData) {
  const pdf = generateInvoicePDF(data);
  pdf.autoPrint();
  window.open(pdf.output('bloburl'), '_blank');
}
