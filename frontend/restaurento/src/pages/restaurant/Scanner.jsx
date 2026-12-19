import React, { useState } from "react";
import { Camera, CameraOff } from "lucide-react";
import restaurantService from "../../services/restaurant.service";
import { showToast } from "../../utils/alert";
import QRReader from "../../components/restaurant/QRReader";
import VerifyResult from "../../components/restaurant/VerifyResult";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const Scanner = () => {
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [manualToken, setManualToken] = useState("");

  const handleVerifyTicket = async (token) => {
    const trimmed = token?.trim();
    if (!trimmed) return;
    setIsVerifying(true);
    setError(null);
    try {
      const resp = await restaurantService.verifyCheckIn(trimmed);
      setScanResult(resp.guest);
      showToast("Verified", "success");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid Ticket");
    } finally {
      setIsVerifying(false);
      setIsScanning(false);
    }
  };

  const handleScanSuccess = (decodedText) => {
    handleVerifyTicket(decodedText);
  };

  const handleScanError = (errorMessage) => {
    if (errorMessage) {
      setError(errorMessage);
      setIsScanning(false);
    }
  };

  const toggleScanner = () => {
    setIsScanning((prev) => {
      const next = !prev;
      if (next) {
        setError(null);
        setScanResult(null);
      }
      return next;
    });
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualToken.trim()) {
      handleVerifyTicket(manualToken);
    }
  };

  const reset = () => {
    setError(null);
    setScanResult(null);
    setIsScanning(false);
    setManualToken("");
  };

  return (
    <>
      <PageHeader
        title="Scan & Check-in"
        subtitle="Scan guest QR passes or verify a booking token manually."
      />

      {!scanResult && !error && !isVerifying ? (
        <div className="max-w-xl mx-auto">
          <Card bodyClassName="space-y-5">
            {isScanning ? (
              <div className="bg-gray-900 rounded-xl overflow-hidden border border-gray-200 min-h-[280px]">
                <QRReader
                  onScanSuccess={handleScanSuccess}
                  onScanError={handleScanError}
                />
              </div>
            ) : (
              <div className="py-12 px-6 bg-gray-50/70 rounded-xl border border-dashed border-gray-200 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 rounded-full bg-orange-50 border border-orange-100 text-[#ff5e00] flex items-center justify-center mb-3">
                  <Camera size={22} />
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  Camera Scanner Offline
                </p>
                <p className="text-xs text-gray-500 mt-1 max-w-xs">
                  Activate your camera to scan the guest's booking QR code at
                  the door.
                </p>
              </div>
            )}

            <Button
              type="button"
              variant={isScanning ? "secondary" : "primary"}
              size="lg"
              icon={isScanning ? CameraOff : Camera}
              iconSize={17}
              onClick={toggleScanner}
              className="w-full"
            >
              {isScanning ? "Stop Scanner" : "Activate Camera"}
            </Button>

            {!isScanning && (
              <div className="pt-5 border-t border-gray-100">
                <p className="text-xs font-medium text-gray-500 mb-2.5">
                  Manual Check-in Token
                </p>
                <form
                  onSubmit={handleManualSubmit}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    id="manual-checkin-token"
                    name="manualToken"
                    type="text"
                    aria-label="Check-in token"
                    value={manualToken}
                    onChange={(e) => setManualToken(e.target.value)}
                    placeholder="Paste check-in token..."
                    className="w-full sm:flex-1 sm:w-auto min-w-0 h-10 shrink-0 px-3.5 bg-white border border-gray-200 rounded-lg font-mono text-sm text-gray-700 placeholder:text-gray-400 placeholder:font-sans focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="lg"
                    disabled={!manualToken.trim()}
                    className="shrink-0"
                  >
                    Verify
                  </Button>
                </form>
              </div>
            )}
          </Card>
        </div>
      ) : (
        <VerifyResult
          scanResult={scanResult}
          error={error}
          isVerifying={isVerifying}
          reset={reset}
        />
      )}
    </>
  );
};

export default Scanner;
