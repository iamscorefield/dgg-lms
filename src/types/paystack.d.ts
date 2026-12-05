// Paystack inline checkout (loaded from https://js.paystack.co/v1/inline.js).
export {};

declare global {
  interface PaystackSetupOptions {
    key: string;
    email: string;
    amount: number; // kobo
    currency?: string;
    reference: string;
    metadata?: Record<string, unknown>;
    callback?: (response: { reference: string }) => void;
    onClose?: () => void;
  }

  interface Window {
    PaystackPop?: {
      setup(options: PaystackSetupOptions): { openIframe: () => void };
    };
  }
}
