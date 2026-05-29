import crypto from "crypto";

export function generatePublishPayload(product: {
  id: string;
  name: string;
  shortDesc: string;
  sku: string;
  price: number;
  stock: number;
  imageUrl: string;
  merchant: {
    id: string;
    name: string;
    shortDesc: string | null;
  };
}) {
  const sku = product.sku;
  return {
    context: {
      version: process.env.ION_VERSION || "2.0.0",
      action: "catalog/publish",
      timestamp: new Date().toISOString(),
      messageId: crypto.randomUUID(),
      transactionId: crypto.randomUUID(),
      bppId: process.env.ION_BPP_ID || "bpp-inotek-dev",
      bppUri: process.env.ION_BPP_URI || "https://api.bpp-dev.example.com/ion/callback",
      ttl: "PT30S",
      networkId: process.env.ION_NETWORK_ID || "ion-sandbox",
    },
    message: {
      catalogs: [
        {
          id: `catalog-${sku}`,
          descriptor: {
            name: product.name,
            shortDesc: product.shortDesc,
          },
          provider: {
            id: product.merchant.id,
            descriptor: {
              name: product.merchant.name,
              shortDesc: product.merchant.shortDesc || "UMKM binaan INOTEK Foundation",
            },
          },
          resources: [
            {
              id: `res-${sku}`,
              descriptor: {
                name: product.name,
                shortDesc: product.shortDesc,
              },
              resourceAttributes: {
                "@context": "https://raw.githubusercontent.com/indonesiaopennetwork/ion-specs/refs/heads/ion-launch/schema/extensions/trade/resource/v1/context.jsonld",
                "@type": "ion:TradeResource",
                quantity: {
                  value: 1,
                  unit: "PIECE",
                },
                resourceStructure: "PLAIN",
                resourceTangibility: "PHYSICAL",
                images: [product.imageUrl],
                logisticsServiceType: "DOMESTIC_SURFACE",
                availability: {
                  status: product.stock > 0 ? "IN_STOCK" : "OUT_OF_STOCK",
                  maxOrderQty: Math.min(product.stock, 10),
                  backorderAllowed: false,
                  substitutionAllowed: false,
                },
                ageRestricted: false,
                countryOfOrigin: "IDN",
              },
            },
          ],
          offers: [
            {
              id: `offer-${sku}`,
              descriptor: {
                name: product.name,
              },
              resourceIds: [`res-${sku}`],
              price: {
                currency: "IDR",
                value: String(product.price),
              },
              offerAttributes: {
                "@context": "https://raw.githubusercontent.com/indonesiaopennetwork/ion-specs/refs/heads/ion-launch/schema/extensions/trade/offer/v1/context.jsonld",
                "@type": "ion:TradeOffer",
                returnable: false,
                returnPolicy: "ion://policy/return.standard.none",
                warrantyPolicy: "ion://policy/warranty.standard.none",
                disputePolicy: "ion://policy/dispute.consumer.bpsk",
                timeToShip: "PT24H",
                availableOnCod: false,
                contactDetailsConsumerCare: "INOTEK Customer Service,cs@inotek.org,08001234567",
                displayLanguage: ["id", "en"],
                cancellationPolicy: "ion://policy/cancel.prepacked.free",
                grievanceSlaPolicy: "ion://policy/grievance-sla.consumer.standard",
                paymentTermsPolicy: "ion://policy/payment-terms.upfront.full",
              },
            },
          ],
        },
      ],
    },
  };
}

export function findResourceItem(payload: any): { resourceId: string; quantity: number } | null {
  try {
    const catalogs = payload?.message?.catalogs || [payload?.message?.catalog].filter(Boolean);
    for (const catalog of catalogs) {
      const resources = catalog?.resources || [];
      for (const res of resources) {
        const resourceId = res?.id;
        const qty = res?.quantity?.value || res?.quantity?.count || 1;
        if (resourceId) return { resourceId, quantity: qty };
      }
      const offers = catalog?.offers || [];
      for (const offer of offers) {
        const resourceIds = offer?.resourceIds || [];
        if (resourceIds.length > 0) {
          return { resourceId: resourceIds[0], quantity: 1 };
        }
      }
    }
    const items = payload?.message?.items || [];
    if (items.length > 0) {
      return { resourceId: items[0]?.id || items[0]?.resourceId, quantity: items[0]?.quantity?.value || 1 };
    }
    const orderItems = payload?.message?.order?.items || [];
    if (orderItems.length > 0) {
      return { resourceId: orderItems[0]?.resourceId || orderItems[0]?.id, quantity: orderItems[0]?.quantity?.value || 1 };
    }
  } catch {
    return null;
  }
  return null;
}

export function findBuyerInfo(payload: any): {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
} {
  try {
    const order = payload?.message?.order || {};
    const buyer = order?.buyer || {};
    const billing = order?.billing || {};
    return {
      name: buyer?.name || billing?.name || "",
      phone: buyer?.phone || billing?.phone || "",
      email: buyer?.email || "",
      address: billing?.address?.formattedAddress || billing?.address?.fullAddress || "",
    };
  } catch {
    return {};
  }
}
