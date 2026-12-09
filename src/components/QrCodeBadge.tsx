import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeBadgeProps {
  value: string;
  size?: number;
}

export function QrCodeBadge({ value, size = 132 }: QrCodeBadgeProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center font-mono text-xs text-slate-500"
      >
        {value}
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`Ticket pass QR code for ${value}`}
      width={size}
      height={size}
      className="rounded-lg border border-slate-200 bg-white p-1"
    />
  );
}
