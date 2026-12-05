import { doc, onSnapshot, type DocumentData } from "firebase/firestore";
import { db } from "../firebase";

const PROPERTY_ID = "prop_astha_01";
const TAX_RULE_ID = "tax_rule_india_gst";
const LEGACY_GST_RATE = 18;

export interface TaxSlab {
  min: number;
  max: number | null;
  rate: number;
}

export interface TaxSplit {
  name: string;
  share: number;
}

export interface TaxSettings {
  gstRate: number;
  hotelGstin: string;
  presentationLabel: string;
  priceInclusion: "EXCLUSIVE" | "INCLUSIVE";
  useSlabs: boolean;
  slabs: TaxSlab[];
  splits: TaxSplit[];
}

export const DEFAULT_TAX_SETTINGS: TaxSettings = {
  gstRate: LEGACY_GST_RATE,
  hotelGstin: "",
  presentationLabel: "GST",
  priceInclusion: "EXCLUSIVE",
  useSlabs: false,
  slabs: [],
  splits: [],
};

type PartialTaxSettings = Partial<TaxSettings>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstValue(...values: unknown[]): unknown {
  return values.find((value) => value !== undefined && value !== null && value !== "");
}

function validRate(value: unknown): number | undefined {
  const rate = Number(value);
  return Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : undefined;
}

function parseLegacyTaxSettings(data: DocumentData): PartialTaxSettings {
  const details = [data.taxSettings, data.taxDetails, data.taxes, data.tax].find(isRecord) || {};
  const gst = isRecord(details.gst) ? details.gst : {};
  const rawRate = firstValue(
    details.gstRatePercent,
    details.gstRate,
    details.gstPercentage,
    details.taxRatePercent,
    details.taxRate,
    details.taxPercentage,
    gst.ratePercent,
    gst.rate,
    data.gstRatePercent,
    data.gstRate,
    data.gstPercentage,
    data.taxRatePercent,
    data.taxRate,
    data.taxPercentage
  );
  const parsedRate = Number(rawRate);
  const gstRate =
    rawRate !== undefined && Number.isFinite(parsedRate)
      ? validRate(parsedRate > 0 && parsedRate <= 1 ? parsedRate * 100 : parsedRate)
      : undefined;
  const rawGstin = firstValue(
    details.hotelGstin,
    details.gstin,
    details.gstNumber,
    details.gstRegistrationNumber,
    gst.gstin,
    gst.number,
    data.hotelGstin,
    data.gstin,
    data.gstNumber,
    data.gstRegistrationNumber
  );

  return {
    ...(gstRate !== undefined ? { gstRate } : {}),
    ...(typeof rawGstin === "string" ? { hotelGstin: rawGstin.trim() } : {}),
  };
}

function parseTaxRule(data: DocumentData): PartialTaxSettings {
  const status = String(data.status || "").toLowerCase();
  const categoryType = String(data.categoryType || "").toUpperCase();
  const propertyId = String(data.propertyId || "");
  const calculationMode = String(data.calculationMode || "").toLowerCase();
  if (
    (status && status !== "active") ||
    (categoryType && categoryType !== "GST") ||
    (propertyId && propertyId !== PROPERTY_ID) ||
    (calculationMode && calculationMode !== "percentage")
  ) {
    return {};
  }

  const rate = validRate(data.rate);
  const slabs = Array.isArray(data.slabs)
    ? data.slabs.flatMap((value): TaxSlab[] => {
        if (!isRecord(value)) return [];
        const min = Number(value.min);
        const slabRate = validRate(value.rate);
        const max = value.max === null ? null : Number(value.max);
        if (
          !Number.isFinite(min) ||
          min < 0 ||
          slabRate === undefined ||
          (max !== null && (!Number.isFinite(max) || max < min))
        ) {
          return [];
        }
        return [{ min, max, rate: slabRate }];
      })
    : [];
  const splits = Array.isArray(data.splits)
    ? data.splits.flatMap((value): TaxSplit[] => {
        if (!isRecord(value) || typeof value.name !== "string") return [];
        const share = Number(value.share);
        return Number.isFinite(share) && share > 0 ? [{ name: value.name, share }] : [];
      })
    : [];
  const inclusion = String(data.priceInclusion || "").toUpperCase();
  const priceInclusion =
    inclusion === "INCLUSIVE" || inclusion === "EXCLUSIVE" ? inclusion : undefined;

  return {
    ...(rate !== undefined ? { gstRate: rate } : {}),
    ...(typeof data.presentationLabel === "string" && data.presentationLabel.trim()
      ? { presentationLabel: data.presentationLabel.trim() }
      : {}),
    ...(priceInclusion ? { priceInclusion } : {}),
    ...(typeof data.useSlabs === "boolean" ? { useSlabs: data.useSlabs } : {}),
    ...(slabs.length ? { slabs } : {}),
    ...(splits.length ? { splits } : {}),
  };
}

export function getTaxRateForAmount(settings: TaxSettings, amount: number): number {
  if (settings.useSlabs) {
    const slab = settings.slabs.find(
      ({ min, max }) => amount >= min && (max === null || amount <= max)
    );
    if (slab) return slab.rate;
  }
  return settings.gstRate;
}

export function calculateTaxAmount(
  amount: number,
  gstRate: number,
  priceInclusion: TaxSettings["priceInclusion"]
): number {
  if (amount <= 0) return 0;
  return priceInclusion === "INCLUSIVE"
    ? Math.round((amount * gstRate) / (100 + gstRate))
    : Math.round((amount * gstRate) / 100);
}

export function calculatePayableAmount(
  amount: number,
  taxAmount: number,
  priceInclusion: TaxSettings["priceInclusion"]
): number {
  return priceInclusion === "INCLUSIVE" ? amount : amount + taxAmount;
}

export function splitTaxAmount(amount: number, splits: TaxSplit[]) {
  const totalShare = splits.reduce((total, split) => total + split.share, 0);
  if (amount <= 0 || totalShare <= 0 || splits.length === 0) return [];

  let allocated = 0;
  return splits.map((split, index) => {
    const splitAmount =
      index === splits.length - 1
        ? amount - allocated
        : Math.round((amount * split.share) / totalShare);
    allocated += splitAmount;
    return {
      name: split.name,
      rate: (split.share / totalShare) * 100,
      amount: splitAmount,
    };
  });
}

/**
 * Subscribes to the property and its GST tax rule, preferring the property rule
 * over the shared taxRules document when both are available.
 */
export function subscribeToTaxSettings(onUpdate: (settings: TaxSettings) => void): () => void {
  if (!db) {
    console.warn("Firestore is not configured; retaining the legacy GST settings.");
    onUpdate(DEFAULT_TAX_SETTINGS);
    return () => {};
  }

  let propertySettings: PartialTaxSettings = {};
  let sharedTaxRule: PartialTaxSettings = {};
  let propertyTaxRule: PartialTaxSettings = {};
  let sharedRuleLoaded = false;
  let propertyRuleLoaded = false;
  let missingRuleWarned = false;

  const emitSettings = () => {
    onUpdate({
      ...DEFAULT_TAX_SETTINGS,
      ...propertySettings,
      ...sharedTaxRule,
      ...propertyTaxRule,
    });

    if (
      sharedRuleLoaded &&
      propertyRuleLoaded &&
      sharedTaxRule.gstRate === undefined &&
      propertyTaxRule.gstRate === undefined &&
      !missingRuleWarned
    ) {
      console.warn("No active Firestore GST tax rule found; retaining the legacy rate.");
      missingRuleWarned = true;
    }
  };

  const onError = (scope: string) => (error: Error) => {
    console.warn(`Firestore ${scope} tax settings subscription error:`, error);
  };

  const unsubscribeProperty = onSnapshot(
    doc(db, "properties", PROPERTY_ID),
    (snapshot) => {
      propertySettings = snapshot.exists() ? parseLegacyTaxSettings(snapshot.data()) : {};
      emitSettings();
    },
    onError("property")
  );
  const unsubscribeSharedRule = onSnapshot(
    doc(db, "taxRules", TAX_RULE_ID),
    (snapshot) => {
      sharedTaxRule = snapshot.exists() ? parseTaxRule(snapshot.data()) : {};
      sharedRuleLoaded = true;
      emitSettings();
    },
    onError("shared tax rule")
  );
  const unsubscribePropertyRule = onSnapshot(
    doc(db, "properties", PROPERTY_ID, "taxRules", TAX_RULE_ID),
    (snapshot) => {
      propertyTaxRule = snapshot.exists() ? parseTaxRule(snapshot.data()) : {};
      propertyRuleLoaded = true;
      emitSettings();
    },
    onError("property tax rule")
  );

  return () => {
    unsubscribeProperty();
    unsubscribeSharedRule();
    unsubscribePropertyRule();
  };
}
