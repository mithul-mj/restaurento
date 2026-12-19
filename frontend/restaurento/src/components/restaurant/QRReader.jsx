import React from "react";
import useTicketScanner from "../../hooks/useTicketScanner";

const QRReader = ({ onScanSuccess, onScanError }) => {
  useTicketScanner(onScanSuccess, onScanError);

  return (
    <div className="flex flex-col items-center justify-center p-4 h-full w-full bg-gray-900">
      <div
        id="qr-reader"
        className="w-full max-w-sm rounded-xl overflow-hidden bg-gray-900"
        style={{
          backgroundColor: "#111827",
          border: "none",
          minHeight: "280px",
        }}
      />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            #qr-reader {
              border: none !important;
              background-color: transparent !important;
              width: 100% !important;
            }
            #qr-reader__scan_region {
              background: transparent;
              border-radius: 0.75rem;
              overflow: hidden;
              display: flex;
              justify-content: center;
            }
            #qr-reader__scan_region video {
              object-fit: cover !important;
              border-radius: 0.75rem !important;
            }
            #qr-reader__dashboard_section_csr button {
              background-color: #ff5e00 !important;
              color: white !important;
              border: none !important;
              padding: 0.5rem 1.25rem !important;
              border-radius: 0.5rem !important;
              font-weight: 500 !important;
              font-size: 0.875rem !important;
              margin-top: 0.75rem !important;
              cursor: pointer;
            }
            #qr-reader__dashboard_section_swaplink {
              text-decoration: underline !important;
              color: #ff5e00 !important;
              margin-top: 0.5rem !important;
              font-size: 0.75rem !important;
            }
          `,
        }}
      />
    </div>
  );
};

export default QRReader;
