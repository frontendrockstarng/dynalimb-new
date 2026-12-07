/**
 * Christmas campaign settings. Update these as the campaign runs; every
 * Donate button and the progress card on /donate read from here.
 */
export const CAMPAIGN = {
  /**
   * Optional online payment page (e.g. a Paystack or Flutterwave link).
   * When set, the "Donate now" modal also offers "Pay online" next to the
   * bank details.
   */
  donateUrl: "",

  /** Campaign inbox shown on the page */
  email: "dynalimb@gmail.com",

  goalChildren: 10,

  /**
   * Verified progress. Leave as null until there are real figures to share;
   * the progress card then shows the goal without a bar.
   */
  fundedChildren: null as number | null,
  /** e.g. "₦2,400,000 raised of ₦12,000,000" */
  raisedLabel: null as string | null,
  /** Last day of the campaign (YYYY-MM-DD), used for "days left" */
  endDate: null as string | null,
};

/**
 * Bank transfer details shown in the "Donate now" modal.
 * PLACEHOLDERS: replace with the real account, then set isPlaceholder to
 * false to remove the "sample details" notice from the modal.
 */
export const BANK = {
  isPlaceholder: true,
  bankName: "Sample Bank Plc",
  accountName: "Dynalimb Technologies Ltd",
  accountNumber: "0123456789",
  /** Suggested transfer narration, so the team can match gifts */
  reference: "XMAS10 + your name",
};

/** Opens the bank details modal from anywhere (rendered by <Contact />). */
export const GIVE_EVENT = "dynalimb:give";
export function openGive() {
  window.dispatchEvent(new Event(GIVE_EVENT));
}
