import { Router, type Request, type Response, type NextFunction } from "express";
import { Types } from "mongoose";
import { randomBytes, randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { authenticateBearerToken, requireRole } from "../middleware/auth.middleware.js";
import { CollectionRequest } from "../models/CollectionRequest.model.js";
import { Payment } from "../models/Payment.model.js";
import { transitionStatus } from "../services/request-status.service.js";

export const paymentRouter = Router();
export const paymentCallbackRouter = Router();
paymentRouter.use(authenticateBearerToken, requireRole("customer"));

type GatewayResult = {
  status?: string; tran_id?: string; val_id?: string; amount?: string;
  currency?: string; currency_type?: string; risk_level?: string;
  bank_tran_id?: string; card_type?: string; card_brand?: string;
  card_no?: string; store_id?: string; sessionkey?: string;
  GatewayPageURL?: string; failedreason?: string; APIConnect?: string;
  element?: GatewayResult[];
  [key: string]: unknown;
};

const clientAppUrl = (process.env.CLIENT_APP_URL ?? process.env.CLIENT_URL ?? "http://localhost:3000").replace(/\/$/, "");
const apiPublicUrl = (process.env.API_PUBLIC_URL ?? `http://localhost:${process.env.PORT ?? 5000}`).replace(/\/$/, "");
const live = process.env.SSLCOMMERZ_IS_LIVE === "true";
const gatewayBase = live ? "https://securepay.sslcommerz.com" : "https://sandbox.sslcommerz.com";
const asyncRoute = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { void fn(req, res).catch(next); };
function httpError(message: string, status: number) { return Object.assign(new Error(message), { status }); }
function objectId(value: string) { if (!Types.ObjectId.isValid(value)) throw httpError("Invalid id.", 400); return new Types.ObjectId(value); }
function credentials() {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;
  if (!storeId || !storePassword) throw httpError("SSLCommerz is not configured. Add SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD to server/.env.", 503);
  return { storeId, storePassword };
}
function moneyAmount(value: unknown) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.round((n + Number.EPSILON) * 100) / 100 : NaN;
}
function sameAmount(a: unknown, b: number) { return Number.isFinite(Number(a)) && moneyAmount(a) === moneyAmount(b); }
function makeTransactionId() { return `EC${Date.now().toString(36).toUpperCase()}${randomBytes(7).toString("hex").toUpperCase()}`.slice(0, 30); }
function stringValue(value: unknown, fallback = "") { return typeof value === "string" ? value.trim() : fallback; }
function gatewayUrl(path: string) { return `${gatewayBase}${path}`; }

async function gatewayPost(url: string, values: Record<string, string>) {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(values), signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw httpError(`SSLCommerz request failed (${response.status}).`, 502);
  return await response.json() as GatewayResult;
}
async function validateByValId(valId: string): Promise<GatewayResult> {
  const { storeId, storePassword } = credentials();
  const url = new URL(gatewayUrl("/validator/api/validationserverAPI.php"));
  url.search = new URLSearchParams({ val_id: valId, store_id: storeId, store_passwd: storePassword, v: "1", format: "json" }).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw httpError("Could not validate the SSLCommerz transaction.", 502);
  return await response.json() as GatewayResult;
}
async function queryByTransactionId(tranId: string): Promise<GatewayResult | null> {
  const { storeId, storePassword } = credentials();
  const url = new URL(gatewayUrl("/validator/api/merchantTransIDvalidationAPI.php"));
  url.search = new URLSearchParams({ tran_id: tranId, store_id: storeId, store_passwd: storePassword }).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw httpError("Could not query the SSLCommerz transaction.", 502);
  const data = await response.json() as GatewayResult;
  return data.element?.find((entry) => entry.tran_id === tranId) ?? (data.tran_id === tranId ? data : null);
}

async function markPaymentPaid(payment: InstanceType<typeof Payment>, verified: GatewayResult) {
  // Do not return early when the Payment is already PAID. A previous callback
  // may have saved the payment but failed before updating the collection request.
  // Reconcile both records on every verified callback so IPN retries are safe.
  const request = await CollectionRequest.findOne({ _id: payment.collectionRequest, customer: payment.customer });
  if (!request) throw httpError("The collection request linked to this payment no longer exists.", 404);
  const expectedAmount = request.fees.finalCollectionFee;
  const verifiedCurrency = stringValue(verified.currency_type || verified.currency).toUpperCase();
  if (verified.status !== "VALID" && verified.status !== "VALIDATED") throw httpError("SSLCommerz has not validated this transaction.", 409);
  if (verified.tran_id !== payment.transactionId) throw httpError("SSLCommerz transaction ID does not match this payment.", 409);
  const { storeId } = credentials();
  // Validation responses usually omit store_id. The lookup is already made with this
  // store's credentials, so reject only a store_id that is present and different.
  if (verified.store_id && verified.store_id.trim() !== storeId) {
    throw httpError("SSLCommerz merchant identity does not match this store.", 409);
  }
  if (expectedAmount == null || !sameAmount(verified.amount, expectedAmount) || !sameAmount(payment.amount, expectedAmount) || verifiedCurrency !== "BDT" || payment.currency !== "BDT" || request.fees.currency.toUpperCase() !== "BDT") {
    throw httpError("SSLCommerz payment amount or currency does not match the collection request.", 409);
  }
  if (verified.risk_level === "1") {
    // A delayed high-risk callback must not save a stale PENDING document over
    // a payment that another callback has already confirmed as PAID.
    await Payment.updateOne(
      { _id: payment._id, status: "PENDING" },
      { $set: { gatewayResponse: { ...((payment.gatewayResponse as Record<string, unknown>) ?? {}), validation: verified, reviewRequired: true, reason: "SSLCommerz marked this transaction as high risk." } } },
    );
    return (await Payment.findById(payment._id)) ?? payment;
  }
  // SSLCommerz may retry callbacks after the request has already advanced to
  // COMPLETED. A verified, already-recorded payment must remain idempotent.
  if (request.paymentStatus === "PAID" && payment.status === "PAID") return payment;
  if (request.status === "PAID" || request.paymentStatus === "PAID") {
    const winner = await Payment.findOne({ collectionRequest: request._id, status: "PAID" });
    if (winner && String(winner._id) !== String(payment._id)) {
      await Payment.updateOne(
        { _id: payment._id, status: { $ne: "PAID" } },
        { $set: { status: "FAILED", gatewayResponse: { ...((payment.gatewayResponse as Record<string, unknown>) ?? {}), reason: "A different payment attempt already settled this request." } } },
      );
      return (await Payment.findById(payment._id)) ?? payment;
    }
  } else if (request.status !== "AWAITING_PAYMENT") {
    throw httpError("This collection request is not awaiting payment.", 409);
  }
  // Persist the request lifecycle first. If the process stops before the
  // Payment save, a repeated verified callback can safely finish that save.
  if (request.status !== "PAID") {
    request.paymentStatus = "PAID";
    await transitionStatus(request, "PAID", request.customer as Types.ObjectId, `SSLCommerz verified payment ${payment.transactionId}.`);
  } else if (request.paymentStatus !== "PAID") {
    request.paymentStatus = "PAID";
    await request.save();
  }

  payment.status = "PAID";
  payment.verifiedAt = payment.verifiedAt ?? new Date();
  payment.gatewayResponse = { validation: verified, valId: verified.val_id, bankTransactionId: verified.bank_tran_id, cardType: verified.card_type, cardBrand: verified.card_brand, cardNumberMasked: verified.card_no };
  await payment.save();
  return payment;
}

const STALE_PENDING_MS = 30 * 60 * 1000;
const isStale = (payment: InstanceType<typeof Payment>) =>
  Date.now() - new Date((payment as unknown as { createdAt: Date }).createdAt).getTime() > STALE_PENDING_MS;

/** Close an attempt that SSLCommerz has no record of (the customer left the gateway).
 * A late, gateway-validated success is still accepted by markPaymentPaid. */
async function closeUnattempted(payment: InstanceType<typeof Payment>, status: "FAILED" | "CANCELLED") {
  const update = await Payment.updateOne({ _id: payment._id, status: "PENDING" }, { $set: { status } });
  if (update.modifiedCount === 1) {
    await CollectionRequest.updateOne(
      { _id: payment.collectionRequest, customer: payment.customer, status: "AWAITING_PAYMENT", paymentStatus: "PENDING" },
      { $set: { paymentStatus: "FAILED" } },
    );
  }
  return (await Payment.findById(payment._id)) ?? payment;
}

async function recordNonSuccess(tranId: string, fallback?: "FAILED" | "CANCELLED") {
  const payment = await Payment.findOne({ transactionId: tranId });
  if (!payment || payment.status === "PAID") return payment;
  const result = await queryByTransactionId(tranId);
  const closeAs = fallback ?? (isStale(payment) ? "CANCELLED" : undefined);
  if (!result && closeAs) return closeUnattempted(payment, closeAs);
  if (!result || result.tran_id !== tranId || !sameAmount(result.amount, payment.amount) || stringValue(result.currency_type || result.currency).toUpperCase() !== payment.currency) throw httpError("SSLCommerz transaction could not be verified.", 409);
  const gatewayStatus = stringValue(result.status).toUpperCase();
  if (gatewayStatus === "VALID" || gatewayStatus === "VALIDATED") {
    const valId = stringValue(result.val_id);
    if (valId) return markPaymentPaid(payment, await validateByValId(valId));
    return payment;
  }
  if (["FAILED", "CANCELLED", "EXPIRED", "UNATTEMPTED"].includes(gatewayStatus)) {
    // Compare-and-set prevents a delayed fail/cancel callback from overwriting
    // a successful payment callback that has already changed PENDING to PAID.
    const nextStatus = gatewayStatus === "FAILED" ? "FAILED" : "CANCELLED";
    const update = await Payment.updateOne(
      { _id: payment._id, status: "PENDING" },
      { $set: {
        status: nextStatus,
        gatewayResponse: {
          ...(typeof payment.gatewayResponse === "object" && payment.gatewayResponse ? payment.gatewayResponse as Record<string, unknown> : {}),
          gatewayStatus: result.status,
          bankTransactionId: result.bank_tran_id,
        },
      } },
    );
    if (update.modifiedCount === 1) {
      await CollectionRequest.updateOne(
        { _id: payment.collectionRequest, customer: payment.customer, status: "AWAITING_PAYMENT", paymentStatus: "PENDING" },
        { $set: { paymentStatus: "FAILED" } },
      );
    }
  }
  return (await Payment.findById(payment._id)) ?? payment;
}

async function processSuccessCallback(req: Request, res: Response) {
  const tranId = stringValue(req.body?.tran_id);
  const valId = stringValue(req.body?.val_id);
  if (!tranId || !valId) return res.redirect(`${clientAppUrl}/dashboard/payments?checkout=verification_failed`);
  const payment = await Payment.findOne({ transactionId: tranId });
  if (!payment) return res.redirect(`${clientAppUrl}/dashboard/payments?checkout=not_found`);
  const verified = await validateByValId(valId);
  await markPaymentPaid(payment, verified);
  return res.redirect(`${clientAppUrl}/dashboard/payments/${payment._id}?checkout=${payment.status === "PAID" ? "success" : "pending"}`);
}

paymentCallbackRouter.post("/success", asyncRoute(async (req, res) => processSuccessCallback(req, res)));
paymentCallbackRouter.post("/ipn", asyncRoute(async (req, res) => {
  const tranId = stringValue(req.body?.tran_id); const valId = stringValue(req.body?.val_id);
  if (!tranId || !valId) return res.status(400).send("Missing transaction details.");
  const payment = await Payment.findOne({ transactionId: tranId });
  if (!payment) return res.status(404).send("Payment not found.");
  await markPaymentPaid(payment, await validateByValId(valId));
  return res.status(200).send("IPN processed.");
}));
paymentCallbackRouter.post("/fail", asyncRoute(async (req, res) => {
  const tranId = stringValue(req.body?.tran_id);
  try {
    if (tranId) await recordNonSuccess(tranId, "FAILED");
  } catch (error) {
    // Always return the customer to the app; they can re-check from Payment History.
    console.error("SSLCommerz fail callback could not be reconciled:", error);
  }
  return res.redirect(`${clientAppUrl}/dashboard/payments?checkout=failed`);
}));
paymentCallbackRouter.post("/cancel", asyncRoute(async (req, res) => {
  const tranId = stringValue(req.body?.tran_id);
  try {
    if (tranId) await recordNonSuccess(tranId, "CANCELLED");
  } catch (error) {
    // Always return the customer to the app; they can re-check from Payment History.
    console.error("SSLCommerz cancel callback could not be reconciled:", error);
  }
  return res.redirect(`${clientAppUrl}/dashboard/payments?checkout=cancelled`);
}));

paymentRouter.post("/checkout/:requestId", asyncRoute(async (req, res) => {
  const customerId = objectId(req.user!.id); const requestId = objectId(req.params.requestId);
  const request = await CollectionRequest.findOne({ _id: requestId, customer: customerId });
  if (!request) throw httpError("Collection request not found.", 404);
  if (request.status === "PAID" || request.paymentStatus === "PAID") throw httpError("This collection request has already been paid.", 409);
  if (request.status !== "AWAITING_PAYMENT" || request.fees.finalCollectionFee == null) throw httpError("This request is not ready for payment.", 409);
  if (request.fees.currency.toUpperCase() !== "BDT") throw httpError("SSLCommerz checkout currently requires BDT currency.", 409);
  const amount = moneyAmount(request.fees.finalCollectionFee);
  if (!Number.isFinite(amount) || amount < 10 || amount > 500000) throw httpError(amount < 10 ? "The final collection fee is below SSLCommerz minimum (BDT 10.00). The fee has not been increased. Please contact the service administrator for an approved alternative payment arrangement." : "SSLCommerz supports transaction amounts up to BDT 500,000.00.", 400);
  const { storeId, storePassword } = credentials();
  const existingPending = await Payment.findOne({ collectionRequest: request._id, customer: customerId, status: "PENDING" });
  if (existingPending && isStale(existingPending)) await recordNonSuccess(existingPending.transactionId);
  if (existingPending && (await Payment.exists({ _id: existingPending._id, status: { $in: ["PENDING", "PAID"] } }))) throw httpError("A payment attempt is already pending. Refresh payment details or wait for SSLCommerz confirmation.", 409);
  const user = await mongoose.connection.db!.collection("user").findOne({ _id: customerId });
  const name = stringValue(user?.name, "EcoCollect Customer").slice(0, 50);
  const email = stringValue(user?.email).slice(0, 50);
  const phone = stringValue(user?.phoneNumber || user?.phone).replace(/[^\d+]/g, "").slice(0, 20);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError("Your account email address is missing or invalid. Update your profile before payment.", 400);
  if (phone.replace(/\D/g, "").length < 7) throw httpError("Your phone number is missing or invalid. Add a valid phone number in Profile Settings before payment.", 400);
  const tranId = makeTransactionId();
  let payment: InstanceType<typeof Payment>;
  try {
    payment = await Payment.create({ collectionRequest: request._id, customer: customerId, amount, currency: "BDT", provider: "SSLCOMMERZ", status: "PENDING", transactionId: tranId, providerSessionId: "", idempotencyKey: randomUUID() });
  } catch (error) {
    // The unique partial index is the final guard against two simultaneous
    // checkout requests creating more than one active payment attempt.
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw httpError("A payment attempt is already being created for this request. Please check Payment History.", 409);
    }
    throw error;
  }
  try {
    const address = stringValue(request.pickupAddress, "Dhaka").replace(/\s+/g, " ").slice(0, 50) || "Dhaka";
    const session = await gatewayPost(gatewayUrl("/gwprocess/v4/api.php"), {
      store_id: storeId, store_passwd: storePassword, total_amount: amount.toFixed(2), currency: "BDT", tran_id: tranId,
      success_url: `${apiPublicUrl}/api/payments/callback/success`, fail_url: `${apiPublicUrl}/api/payments/callback/fail`, cancel_url: `${apiPublicUrl}/api/payments/callback/cancel`, ipn_url: `${apiPublicUrl}/api/payments/callback/ipn`,
      cus_name: name || "EcoCollect Customer", cus_email: email, cus_add1: address, cus_add2: "N/A", cus_city: "Dhaka", cus_state: "Dhaka", cus_postcode: "1000", cus_country: "Bangladesh", cus_phone: phone,
      shipping_method: "NO", num_of_item: "1", product_name: `EcoCollect pickup ${request.requestNumber}`.slice(0, 255), product_category: "waste collection", product_profile: "non-physical-goods", value_a: String(payment._id), value_b: String(request._id),
    });
    if (session.status !== "SUCCESS" || !session.GatewayPageURL || !session.sessionkey) throw httpError(session.failedreason || "SSLCommerz could not create a checkout session.", 502);
    payment.providerSessionId = session.sessionkey;
    payment.gatewayResponse = { sessionKey: session.sessionkey, sessionStatus: session.status };
    await payment.save();
    await CollectionRequest.updateOne({ _id: request._id, status: "AWAITING_PAYMENT" }, { $set: { paymentStatus: "PENDING" } });
    res.status(201).json({ item: payment, checkoutUrl: session.GatewayPageURL });
  } catch (error) {
    payment.status = "FAILED"; payment.gatewayResponse = { error: error instanceof Error ? error.message : "SSLCommerz checkout creation failed." }; await payment.save();
    throw error;
  }
}));

paymentRouter.get("/", asyncRoute(async (req, res) => {
  const items = await Payment.find({ customer: objectId(req.user!.id) }).populate("collectionRequest", "requestNumber status paymentStatus").sort({ createdAt: -1 }).lean();
  res.json({ items });
}));
paymentRouter.get("/:id", asyncRoute(async (req, res) => {
  const customerId = objectId(req.user!.id); const item = await Payment.findOne({ _id: objectId(req.params.id), customer: customerId });
  if (!item) throw httpError("Payment record not found.", 404);
  const request = await CollectionRequest.findOne({ _id: item.collectionRequest, customer: customerId }).select("requestNumber status paymentStatus fees.finalCollectionFee fees.currency").lean();
  res.json({ item, request });
}));
paymentRouter.post("/:id/verify", asyncRoute(async (req, res) => {
  const item = await Payment.findOne({ _id: objectId(req.params.id), customer: objectId(req.user!.id) });
  if (!item) throw httpError("Payment record not found.", 404);
  if (item.status === "PAID") {
    const request = await CollectionRequest.findById(item.collectionRequest).select("requestNumber status paymentStatus fees.finalCollectionFee fees.currency").lean();
    return res.json({ item, request, message: "This payment is already verified." });
  }

  // A page refresh alone cannot verify a gateway transaction. Query SSLCommerz
  // from the server, then validate any successful transaction with its val_id.
  const gatewayResult = await queryByTransactionId(item.transactionId);
  if (gatewayResult && gatewayResult.tran_id === item.transactionId) {
    const gatewayStatus = stringValue(gatewayResult.status).toUpperCase();
    if (["VALID", "VALIDATED"].includes(gatewayStatus)) {
      const valId = stringValue(gatewayResult.val_id);
      if (valId) await markPaymentPaid(item, await validateByValId(valId));
    } else if (["FAILED", "CANCELLED", "EXPIRED", "UNATTEMPTED"].includes(gatewayStatus)) {
      await recordNonSuccess(item.transactionId);
    }
  } else if (!gatewayResult && isStale(item)) {
    await closeUnattempted(item, "CANCELLED");
  }

  const refreshed = await Payment.findById(item._id);
  const request = await CollectionRequest.findById(item.collectionRequest).select("requestNumber status paymentStatus fees.finalCollectionFee fees.currency").lean();
  return res.json({ item: refreshed, request, message: refreshed?.status === "PAID"
    ? "SSLCommerz verified the payment successfully."
    : refreshed?.status === "FAILED" || refreshed?.status === "CANCELLED"
      ? "This payment attempt was not successful. You can retry while the request is awaiting payment."
      : "No final gateway confirmation is available yet. Check again shortly." });
}));

paymentRouter.post("/:id/cancel", asyncRoute(async (req, res) => {
  const item = await Payment.findOne({ _id: objectId(req.params.id), customer: objectId(req.user!.id) });
  if (!item) throw httpError("Payment record not found.", 404);
  if (item.status === "PAID") throw httpError("A paid transaction cannot be cancelled.", 409);
  if (item.status === "PENDING") await recordNonSuccess(item.transactionId);
  const refreshed = await Payment.findById(item._id);
  res.json({ item: refreshed, message: "Payment status checked with SSLCommerz. You can retry if the request remains unpaid." });
}));
