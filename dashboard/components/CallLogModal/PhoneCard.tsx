import { useState, type ReactNode } from 'react';
import Icon from '../StoreCard/Icon';
import { ICONS } from '../StoreCard/icons';
import QrCodePopUp from '../qr-code/qrPopUp';

type PhoneCardProps = {
  phone?: string;
  // Company detail, shown in the right column above the phone number.
  children?: ReactNode;
};

// QR code on the left; company detail, phone number and call/copy buttons on the right.
export default function PhoneCard({ phone, children }: PhoneCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!phone) return;
    await navigator.clipboard.writeText(phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="mt-4 flex gap-4 rounded-xl bg-neutral-50 p-3">
      {phone && (
        <div className="flex shrink-0 flex-col items-center gap-1.5">
          <div className="rounded-lg border border-neutral-200 bg-white p-2">
            <QrCodePopUp phoneNum={phone} size={128} />
          </div>
          <span className="text-[10px] text-neutral-500">Scan to call on phone</span>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {children}
        <div>
          <div className="text-base font-semibold tracking-tight">{phone ?? 'No phone number'}</div>
          {phone && (
            <div className="mt-2 flex gap-2">
              <a
                href={`tel:${phone}`}
                className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#111] px-2.5 text-[11px] font-medium text-white transition-colors hover:bg-neutral-800"
              >
                <Icon d={ICONS.phone} />
                Call from computer
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border border-neutral-200 bg-white px-2.5 text-[11px] font-medium text-neutral-900 transition-colors hover:bg-neutral-50"
              >
                <Icon d={ICONS.copy} />
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
