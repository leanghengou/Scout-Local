'use client';
import QRCode from "react-qr-code";

type QrCodePopUpProps = {
  phoneNum?: string;
  // Width and height of the QR code in px.
  size?: number;
};

export default function QrCodePopUp({ phoneNum, size = 120 }: QrCodePopUpProps) {
  if (!phoneNum) return null;

  return (
    <div style={{ height: "auto", margin: "0 auto", maxWidth: size, width: "100%" }}>
      <QRCode
        size={256}
        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
        value={phoneNum}
        viewBox={`0 0 256 256`}
      />
    </div>
  );
}
