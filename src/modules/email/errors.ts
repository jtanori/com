/** A provider rejection we can distinguish from an ambiguous post-send outcome. */
export class EmailDeliveryError extends Error {
  readonly confirmed: boolean;

  constructor(message: string, options: { confirmed: boolean }) {
    super(message);
    this.name = "EmailDeliveryError";
    this.confirmed = options.confirmed;
  }
}
