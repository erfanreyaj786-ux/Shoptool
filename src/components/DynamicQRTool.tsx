import React, {useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Pencil,
  QrCode,
  RotateCcw,
  Share2,
} from 'lucide-react';
import type {GeneratedQRPayload, ToolSettings} from '../types/upi';
import {downloadQRPng, generateCleanQRDataUrl, shareQRPayment} from '../utils/qrExport';
import {
  buildUpiPaymentUri,
  formatINR,
  validateAmount,
  validateUpiId,
} from '../utils/upi';

interface DynamicQRToolProps {
  settings: ToolSettings;
  onSaveUpiId: (upiId: string) => void;
  onNotify: (message: string) => void;
}

const PRESET_AMOUNTS = [50, 100, 250, 500, 1000];

export const DynamicQRTool: React.FC<DynamicQRToolProps> = ({
  settings,
  onSaveUpiId,
  onNotify,
}) => {
  const hasSavedUpi = Boolean(settings.upiId.trim());

  const [editingUpi, setEditingUpi] = useState(!hasSavedUpi);
  const [draftUpiId, setDraftUpiId] = useState(settings.upiId);
  const [upiError, setUpiError] = useState<string | null>(null);

  const [amountInput, setAmountInput] = useState('');
  const [amountError, setAmountError] = useState<string | null>(null);

  const [generatedQR, setGeneratedQR] = useState<GeneratedQRPayload | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrRenderError, setQrRenderError] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const upiRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftUpiId(settings.upiId);
    if (!settings.upiId.trim()) {
      setEditingUpi(true);
    }
  }, [settings.upiId]);

  useEffect(() => {
    let active = true;
    if (!generatedQR) {
      setQrDataUrl('');
      setQrRenderError(null);
      return;
    }

    setQrRenderError(null);
    generateCleanQRDataUrl(generatedQR.upiUri, 360)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrRenderError('Could not render QR image.');
      });

    return () => {
      active = false;
    };
  }, [generatedQR]);

  const handleSaveUpi = () => {
    const upiCheck = validateUpiId(draftUpiId);
    if (!upiCheck.valid || !upiCheck.normalized) {
      setUpiError(upiCheck.error || 'Enter a valid UPI ID.');
      upiRef.current?.focus();
      return;
    }

    onSaveUpiId(upiCheck.normalized);
    setDraftUpiId(upiCheck.normalized);
    setUpiError(null);
    setEditingUpi(false);

    if (generatedQR) {
      setGeneratedQR({
        ...generatedQR,
        upiId: upiCheck.normalized,
        upiUri: buildUpiPaymentUri({
          upiId: upiCheck.normalized,
          amount: generatedQR.amount,
        }),
      });
    }

    onNotify('UPI ID saved.');
  };

  const handleCancelEdit = () => {
    setDraftUpiId(settings.upiId);
    setUpiError(null);
    setEditingUpi(false);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();

    const upiSource = editingUpi || !hasSavedUpi ? draftUpiId : settings.upiId;
    const upiCheck = validateUpiId(upiSource);
    const amtCheck = validateAmount(amountInput);

    setUpiError(upiCheck.valid ? null : upiCheck.error || 'Enter a valid UPI ID.');
    setAmountError(amtCheck.valid ? null : amtCheck.error || 'Enter a valid amount.');

    if (!upiCheck.valid || !upiCheck.normalized) {
      setEditingUpi(true);
      upiRef.current?.focus();
      return;
    }

    if (!amtCheck.valid || !amtCheck.value) {
      amountRef.current?.focus();
      return;
    }

    if (upiCheck.normalized !== settings.upiId || editingUpi) {
      onSaveUpiId(upiCheck.normalized);
      setDraftUpiId(upiCheck.normalized);
      setEditingUpi(false);
    }

    const upiUri = buildUpiPaymentUri({
      upiId: upiCheck.normalized,
      amount: amtCheck.value,
    });

    setGeneratedQR({
      upiId: upiCheck.normalized,
      amount: amtCheck.value,
      upiUri,
    });

    if (window.innerWidth < 1024) {
      setTimeout(() => {
        resultRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
      }, 60);
    }
  };

  const handleReset = () => {
    setAmountInput('');
    setAmountError(null);
    setGeneratedQR(null);
    amountRef.current?.focus();
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(settings.upiId);
      setCopiedUpi(true);
      onNotify('UPI ID copied.');
      setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      onNotify('Copy unavailable.');
    }
  };

  const handleDownload = async () => {
    if (!generatedQR) return;
    setIsExporting(true);
    try {
      const filename = await downloadQRPng(generatedQR);
      onNotify(`Saved ${filename}`);
    } catch {
      onNotify('Could not download PNG.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!generatedQR) return;
    setIsExporting(true);
    try {
      const res = await shareQRPayment(generatedQR);
      onNotify(res.message);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        onNotify('Could not share QR.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section
      aria-labelledby="dynamic-qr-heading"
      data-testid="dynamic-qr-tool"
      className="card-float rounded-[28px] p-6 sm:p-7"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="dynamic-qr-heading"
            className="font-display text-xl font-bold tracking-[-0.025em] text-[#111827] dark:text-white"
          >
            Dynamic UPI QR
          </h2>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#8DA2BA]">
            Fixed-amount QR for GPay, PhonePe, Paytm &amp; BHIM.
          </p>
        </div>

        {generatedQR && (
          <button
            type="button"
            onClick={handleReset}
            aria-label="Clear"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F7FB] text-[#0A2342] hover:bg-[#DCEEFF] dark:bg-[#09182B] dark:text-[#DCEEFF] dark:hover:bg-[#132C4D] transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* UPI ID + Amount Form (Strictly NO Name, NO Note) */}
      <form onSubmit={handleGenerate} noValidate className="mt-6 space-y-5">
        <div className="rounded-[24px] bg-[#F4F7FB] p-4 dark:bg-[#09182B]">
          {!editingUpi && hasSavedUpi ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  data-testid="active-upi-id"
                  className="font-mono text-sm font-semibold text-[#111827] dark:text-white truncate"
                >
                  {settings.upiId}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  aria-label="Copy UPI ID"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#6B7280] hover:text-[#0A2342] shadow-xs dark:bg-[#0E213B] dark:text-[#8DA2BA] dark:hover:text-[#DCEEFF] transition-colors cursor-pointer"
                >
                  {copiedUpi ? (
                    <Check className="h-3.5 w-3.5 text-[#0A2342] dark:text-[#DCEEFF]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setEditingUpi(true)}
                aria-label="Edit UPI ID"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#0A2342] shadow-xs hover:bg-[#DCEEFF] dark:bg-[#0E213B] dark:text-[#DCEEFF] dark:hover:bg-[#173255] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit UPI</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <label
                htmlFor="tool-upi-id"
                className="block pl-1 text-xs font-semibold text-[#111827] dark:text-[#DCEEFF]"
              >
                UPI ID
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  ref={upiRef}
                  id="tool-upi-id"
                  type="text"
                  value={draftUpiId}
                  onChange={(e) => {
                    setDraftUpiId(e.target.value);
                    if (upiError) setUpiError(null);
                  }}
                  placeholder="name@okaxis"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={Boolean(upiError)}
                  className={`block flex-1 min-h-[48px] rounded-full bg-white px-5 py-2.5 font-mono text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0A2342]/20 dark:bg-[#0E213B] dark:text-white dark:placeholder:text-[#6B829E] dark:focus:ring-[#DCEEFF]/30 ${
                    upiError ? 'soft-input-error' : ''
                  }`}
                />
                <div className="flex gap-2 shrink-0">
                  {hasSavedUpi && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="min-h-[48px] flex-1 sm:flex-none rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#6B7280] hover:text-[#111827] dark:bg-[#0E213B] dark:text-[#8DA2BA] cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveUpi}
                    className="btn-navy-pill min-h-[48px] flex-1 sm:flex-none rounded-full px-6 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Save UPI
                  </button>
                </div>
              </div>
              {upiError && (
                <p
                  role="alert"
                  className="flex items-center gap-1 pl-2 text-xs text-red-600 dark:text-red-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{upiError}</span>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Fixed Amount */}
        <div>
          <label
            htmlFor="qr-amount-input"
            className="block pl-1 text-xs font-semibold text-[#111827] dark:text-[#DCEEFF]"
          >
            Fixed Amount (INR)
          </label>
          <div className="relative mt-2">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5 text-lg font-bold text-[#0A2342] dark:text-[#DCEEFF]"
            >
              ₹
            </span>
            <input
              ref={amountRef}
              id="qr-amount-input"
              type="text"
              inputMode="decimal"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                if (amountError) setAmountError(null);
              }}
              placeholder="0.00"
              aria-invalid={Boolean(amountError)}
              className={`soft-input block w-full min-h-[56px] rounded-full pl-11 pr-5 py-3 font-mono text-xl font-bold text-[#111827] placeholder:text-[#9CA3AF] tabular-nums dark:text-white dark:placeholder:text-[#6B829E] ${
                amountError ? 'soft-input-error' : ''
              }`}
            />
          </div>
          {amountError && (
            <p
              role="alert"
              className="mt-1.5 flex items-center gap-1 pl-2 text-xs text-red-600 dark:text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{amountError}</span>
            </p>
          )}
        </div>

        {/* Quick Amount Presets + Navy Pill CTA with White Circular Arrow */}
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-nowrap sm:gap-1.5"
            role="group"
            aria-label="Quick amount presets"
          >
            {PRESET_AMOUNTS.map((amt) => {
              const selected = amountInput.trim() === String(amt);
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setAmountInput(String(amt));
                    setAmountError(null);
                  }}
                  className={`min-h-[38px] rounded-full px-1.5 sm:px-3 py-1 font-mono text-[11px] sm:text-xs font-semibold tabular-nums whitespace-nowrap cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#0A2342] text-white dark:bg-[#DCEEFF] dark:text-[#0A2342]'
                      : 'bg-[#F4F7FB] text-[#111827] hover:bg-[#DCEEFF] hover:text-[#0A2342] dark:bg-[#09182B] dark:text-[#CBD8E8] dark:hover:bg-[#173255]'
                  }`}
                >
                  ₹{amt}
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            className="btn-navy-pill inline-flex w-full sm:w-auto min-h-[52px] items-center justify-between gap-3 rounded-full pl-6 pr-2 py-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Generate QR</span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0A2342] dark:bg-[#0A2342] dark:text-[#DCEEFF] shrink-0">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </form>

      {/* Output Stage */}
      <div ref={resultRef} className="mt-7 pt-6 border-t border-[#EDF1F7] dark:border-[#18304F]">
        {!generatedQR ? (
          <div className="flex flex-col items-center justify-center rounded-[26px] bg-[#F4F7FB] px-6 py-10 text-center dark:bg-[#09182B]">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#DCEEFF] text-[#0A2342]">
              <QrCode className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-3.5 text-sm font-semibold text-[#111827] dark:text-white">
              Ready to generate
            </p>
            <p className="mt-1 max-w-xs text-xs text-[#6B7280] dark:text-[#8DA2BA]">
              Enter your UPI ID and amount above, then tap Generate QR.
            </p>
          </div>
        ) : (
          <div
            data-testid="qr-output-card"
            className="grid grid-cols-1 gap-6 sm:grid-cols-12 items-center"
          >
            <div className="sm:col-span-6 flex flex-col items-center">
              <div className="inline-flex rounded-[28px] bg-white p-4 shadow-[0_14px_34px_-12px_rgba(10,35,66,0.12)]">
                {qrRenderError ? (
                  <div className="flex h-[212px] w-[212px] items-center justify-center text-xs text-red-600">
                    {qrRenderError}
                  </div>
                ) : qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`UPI QR code for ${formatINR(generatedQR.amount)} payable to ${generatedQR.upiId}`}
                    data-testid="qr-image"
                    className="block h-[212px] w-[212px] rounded-xl"
                  />
                ) : (
                  <div className="h-[212px] w-[212px] animate-pulse rounded-xl bg-[#F4F7FB]" />
                )}
              </div>
              <p className="mt-3 text-center text-xs font-medium text-[#6B7280] dark:text-[#8DA2BA]">
                Scan with any UPI app
              </p>
            </div>

            <div className="sm:col-span-6 space-y-4 text-center sm:text-left">
              <div className="rounded-[24px] bg-[#DCEEFF] p-5 dark:bg-[#132C4D]">
                <p className="text-xs font-medium text-[#0A2342]/75 dark:text-[#DCEEFF]/75">
                  Fixed Payable Amount
                </p>
                <p
                  data-testid="qr-amount-display"
                  className="mt-1 font-display text-4xl font-extrabold tracking-[-0.03em] text-[#0A2342] dark:text-white tabular-nums"
                >
                  {formatINR(generatedQR.amount)}
                </p>
                <p
                  data-testid="qr-upi-display"
                  className="mt-1.5 font-mono text-xs font-medium text-[#0A2342]/80 dark:text-[#DCEEFF] break-words"
                >
                  {generatedQR.upiId}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isExporting}
                  className="btn-navy-pill flex w-full min-h-[50px] items-center justify-between rounded-full pl-5 pr-2 py-2 text-xs sm:text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <span>Download PNG</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0A2342] dark:bg-[#0A2342] dark:text-[#DCEEFF]">
                    <Download className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleShare}
                    disabled={isExporting}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#F4F7FB] px-3 py-2 text-xs sm:text-sm font-semibold text-[#0A2342] hover:bg-[#DCEEFF] dark:bg-[#09182B] dark:text-[#DCEEFF] dark:hover:bg-[#173255] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Share</span>
                  </button>

                  <a
                    href={generatedQR.upiUri}
                    data-testid="qr-upi-link"
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#F4F7FB] px-3 py-2 text-xs sm:text-sm font-semibold text-[#0A2342] hover:bg-[#DCEEFF] dark:bg-[#09182B] dark:text-[#DCEEFF] dark:hover:bg-[#173255] transition-colors"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Pay App</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
