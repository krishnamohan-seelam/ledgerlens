/**
 * Blueprint Tag intent for each transaction status.
 * @type {Record<string, import("@blueprintjs/core").Intent>}
 */
export const STATUS_INTENT = {
  pending: "warning",
  reconciled: "success",
  void: "none",
};
