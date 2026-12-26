let razorpayLoadPromise = null;

/**
 * Lazily loads Razorpay Checkout script only when payment is initiated,
 * keeping public landing and discovery pages free of checkout bloat.
 */
export const loadRazorpayScript = () => {
  if (typeof window !== "undefined" && typeof window.Razorpay === "function") {
    return Promise.resolve(true);
  }

  if (razorpayLoadPromise) {
    return razorpayLoadPromise;
  }

  razorpayLoadPromise = new Promise((resolve) => {
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener(
        "error",
        () => {
          razorpayLoadPromise = null;
          resolve(false);
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayLoadPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return razorpayLoadPromise;
};
