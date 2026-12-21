import QRCode from 'qrcode';
import type {GeneratedQRPayload} from '../types/upi';
import {formatINR, slugifyFilename} from './upi';

/**
 * Generates an offline, high-contrast scannable QR code data URL on a pure white background.
 */
export async function generateCleanQRDataUrl(upiUri: string, width = 360): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = width;

  await QRCode.toCanvas(canvas, upiUri, {
    width,
    margin: 3,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0A2342',
      light: '#FFFFFF',
    },
  });

  return canvas.toDataURL('image/png');
}

/**
 * Renders a crisp minimalist PNG payment card containing only UPI ID, fixed amount, and QR code.
 */
export async function renderQRCardBlob(payload: GeneratedQRPayload): Promise<Blob> {
  const width = 800;
  const height = 940;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#6B7280';
  ctx.font = '600 24px "IBM Plex Mono", monospace';
  ctx.fillText(payload.upiId, width / 2, 102);

  ctx.fillStyle = '#0A2342';
  ctx.font = '800 66px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(formatINR(payload.amount), width / 2, 196);

  const qrSize = 468;
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, payload.upiUri, {
    width: qrSize,
    margin: 3,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0A2342',
      light: '#FFFFFF',
    },
  });

  const qrX = Math.round((width - qrSize) / 2);
  const qrY = 264;

  ctx.strokeStyle = '#DCEEFF';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40, 28);
  ctx.stroke();
  ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

  ctx.fillStyle = '#334840';
  ctx.font = '600 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Scan with GPay · PhonePe · Paytm · BHIM · Any UPI App', width / 2, 836);

  ctx.fillStyle = '#6B8077';
  ctx.font = '400 17px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Verify receiver and amount in your UPI app before entering PIN.', width / 2, 878);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not export QR image'));
    }, 'image/png');
  });
}

export async function downloadQRPng(payload: GeneratedQRPayload): Promise<string> {
  const blob = await renderQRCardBlob(payload);
  const idSlug = slugifyFilename(payload.upiId.split('@')[0] || 'upi');
  const filename = `shoptool-${idSlug}-${payload.amount.toFixed(2)}.png`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export async function shareQRPayment(
  payload: GeneratedQRPayload
): Promise<{method: 'web-share-file' | 'web-share-text' | 'clipboard'; message: string}> {
  const shareText = `Pay ${formatINR(payload.amount)} to ${payload.upiId}.\nUPI Link: ${payload.upiUri}\n\nVerify receiver in your UPI app before entering your UPI PIN.`;

  try {
    const blob = await renderQRCardBlob(payload);
    const idSlug = slugifyFilename(payload.upiId.split('@')[0] || 'upi');
    const filename = `shoptool-${idSlug}-${payload.amount.toFixed(2)}.png`;
    const file = new File([blob], filename, {type: 'image/png'});

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({files: [file]})
    ) {
      await navigator.share({
        title: `UPI Payment — ${formatINR(payload.amount)}`,
        text: shareText,
        files: [file],
      });
      return {method: 'web-share-file', message: 'QR image shared.'};
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({
        title: `UPI Payment — ${formatINR(payload.amount)}`,
        text: shareText,
      });
      return {method: 'web-share-text', message: 'Payment link shared.'};
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(shareText);
    return {
      method: 'clipboard',
      message: 'Payment link copied to clipboard.',
    };
  }

  await downloadQRPng(payload);
  return {
    method: 'clipboard',
    message: 'QR PNG downloaded.',
  };
}
