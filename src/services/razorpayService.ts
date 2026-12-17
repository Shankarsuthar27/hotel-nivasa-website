export interface RazorpayOrderRequest {
  amountInRupees: number;
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
}

export interface RazorpayPaymentSuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, callback: (resp: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

let scriptPromise: Promise<boolean> | null = null;

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

function getApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_RAZORPAY_API_BASE_URL || "").trim();
  return configured.replace(/\/+$/, "");
}

export async function createRazorpayOrder(
  payload: RazorpayOrderRequest
): Promise<RazorpayOrderResponse> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error("Razorpay backend URL (VITE_RAZORPAY_API_BASE_URL) is not configured.");
  }

  const res = await fetch(`${baseUrl}/createRazorpayOrder`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.orderId) {
    throw new Error(data.error || "Unable to initiate Razorpay order. Please try again.");
  }

  return {
    orderId: data.orderId,
    amount: data.amount,
    currency: data.currency || "INR",
  };
}

export async function verifyRazorpayPayment(
  payload: RazorpayPaymentSuccess
): Promise<boolean> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error("Razorpay backend URL (VITE_RAZORPAY_API_BASE_URL) is not configured.");
  }

  const res = await fetch(`${baseUrl}/verifyRazorpayPayment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.verified) {
    throw new Error(data.error || "Payment signature verification failed.");
  }
  return true;
}

export async function openRazorpayCheckout(params: {
  order: RazorpayOrderResponse;
  bookingId: string;
  description: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
}): Promise<RazorpayPaymentSuccess> {
  const keyId = (import.meta.env.VITE_RAZORPAY_KEY_ID || "").trim();
  if (!keyId) {
    throw new Error("Razorpay Key ID (VITE_RAZORPAY_KEY_ID) is not configured.");
  }

  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error("Failed to load Razorpay Checkout. Please check your internet connection.");
  }

  return new Promise((resolve, reject) => {
    let settled = false;

    const rzp = new window.Razorpay!({
      key: keyId,
      amount: params.order.amount,
      currency: params.order.currency,
      name: "Hotel Nivasa, Jalore",
      description: params.description,
      order_id: params.order.orderId,
      prefill: {
        name: params.guestName,
        email: params.guestEmail,
        contact: params.guestPhone,
      },
      notes: {
        bookingId: params.bookingId,
        propertyId: "prop_astha_01",
      },
      theme: {
        color: "#072154",
      },
      handler: (response: RazorpayPaymentSuccess) => {
        settled = true;
        resolve(response);
      },
      modal: {
        ondismiss: () => {
          if (!settled) {
            settled = true;
            reject(new Error("PAYMENT_CANCELLED"));
          }
        },
      },
    });

    rzp.on("payment.failed", (resp) => {
      if (!settled) {
        settled = true;
        reject(new Error(resp?.error?.description || "Payment failed. Please try again."));
      }
    });

    rzp.open();
  });
}
