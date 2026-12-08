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

/** Currencies a donor can report in the "Tell us about your gift" form */
export const DONATION_CURRENCIES = [
  { value: "NGN", label: "₦ NGN" },
  { value: "USD", label: "$ USD" },
];

export type BankAccount = {
  /** Currency code; preselects the gift form's currency */
  id: "NGN" | "USD";
  /** Toggle label in the modal */
  currency: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  /** For international (SWIFT) transfers */
  swift?: string;
};

/** Bank accounts shown in the "Donate now" modal; the first is shown by default. */
export const BANK_ACCOUNTS: BankAccount[] = [
  {
    id: "NGN",
    currency: "Naira (₦)",
    bankName: "Access Bank",
    accountName: "Dynalimb Technologies Limited",
    accountNumber: "1975949381",
  },
  {
    id: "USD",
    currency: "US Dollar ($)",
    bankName: "Access Bank",
    accountName: "Dynalimb Technologies Limited",
    accountNumber: "1974948741",
    swift: "ABNGNGLA",
  },
];

/** Suggested transfer narration, so the team can match gifts */
export const GIVE_REFERENCE = "XMAS10 + your name";

/** Opens the bank details modal from anywhere (rendered by <Contact />). */
export const GIVE_EVENT = "dynalimb:give";
export function openGive() {
  window.dispatchEvent(new Event(GIVE_EVENT));
}
