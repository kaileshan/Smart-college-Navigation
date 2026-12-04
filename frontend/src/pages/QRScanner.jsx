
import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useNavigate } from "react-router-dom";

function QRScanner() {
  const scannerRef = useRef(null);
  const [message, setMessage] = useState("Ready to scan QR Code");
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner?.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, []);

  const startScanner = async () => {
    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      setMessage("Requesting camera permission...");
      setScanning(true);

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        async (decodedText) => {
          setMessage("QR Code detected!");

          try {
            await scanner.stop();
          } catch {}

          setScanning(false);

          try {
            const parsed = new URL(decodedText);

            if (
              parsed.origin === window.location.origin &&
              parsed.pathname === "/navigate"
            ) {
              navigate(parsed.pathname + parsed.search);
            } else {
              setMessage("Invalid college navigation QR Code.");
            }
          } catch {
            setMessage("Invalid QR Code.");
          }
        },
        () => {}
      );

      setMessage("Point your camera at the college QR Code.");
    } catch {
      setScanning(false);
      setMessage(
        "Camera access failed. Allow camera permission and try again."
      );
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop();
    }

    setScanning(false);
    setMessage("Scanner stopped.");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f1f5f9",
        padding: 20,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 550,
          margin: "40px auto",
          background: "white",
          padding: 25,
          borderRadius: 16,
          textAlign: "center",
          boxShadow: "0 5px 25px rgba(0,0,0,0.08)",
        }}
      >
        <h1>College QR Scanner</h1>

        <p style={{ color: "#64748b" }}>
          Scan a college location QR Code to continue.
        </p>

        <div
          id="qr-reader"
          style={{
            width: "100%",
            margin: "20px auto",
          }}
        />

        <p>{message}</p>

        {!scanning ? (
          <button
            onClick={startScanner}
            style={buttonStyle}
          >
            Start QR Scanner
          </button>
        ) : (
          <button
            onClick={stopScanner}
            style={{
              ...buttonStyle,
              background: "#dc2626",
            }}
          >
            Stop Scanner
          </button>
        )}
      </div>
    </div>
  );
}

const buttonStyle = {
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: 8,
  padding: "13px 25px",
  fontSize: 16,
  cursor: "pointer",
};

export default QRScanner;
