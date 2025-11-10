'use client';

import { useRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Button } from '@/components/ui/button';

interface SignaturePadProps {
  penColor?: string;
  width?: number;
  height?: number;
  className?: string;
}

export default function SignaturePad({ 
  penColor = 'green', 
  width = 500, 
  height = 200,
  className = ''
}: SignaturePadProps) {
  const sigPadRef = useRef<SignatureCanvas>(null);

  const handleSubmit = () => {
    if (!sigPadRef.current) {
      console.log('Signature pad not initialized');
      return;
    }

    if (sigPadRef.current.isEmpty()) {
      console.log('Please sign before submitting');
      return;
    }

    // Get signature as base64 image data
    const signatureDataURL = sigPadRef.current.toDataURL();

    // Prepare data to send to backend
    const signatureData = {
      imageDataURL: signatureDataURL,
      timestamp: new Date().toISOString(),
    };

    console.log('Signature data to send to backend:', signatureData);
    console.log('Signature image data URL:', signatureDataURL);
  };

  const handleClear = () => {
    if (sigPadRef.current) {
      sigPadRef.current.clear();
    }
  };

  return (
    <div className="flex flex-col gap-4 p-6 bg-white rounded-lg">
      <div className="border-2 border-gray-300 rounded-lg">
        <SignatureCanvas
          ref={sigPadRef}
          penColor={penColor}
          canvasProps={{
            width,
            height,
            className: `sigCanvas ${className}`
          }}
        />
      </div>
      <div className="flex gap-3">
        <Button
          onClick={handleClear}
          variant="outline"
          type="button"
        >
          Clear
        </Button>
        <Button
          onClick={handleSubmit}
          type="button"
          className="bg-blue-600 hover:bg-blue-700"
        >
          Submit Signature
        </Button>
      </div>
    </div>
  );
}

