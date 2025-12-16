// messageNormalizer.js

// --------- helpers ---------

function normalizeText(text) {
  return text.replace(/\s+/g, " ").trim();
}

function classifyMessage(text) {
  const lower = text.toLowerCase();

  if (lower.includes("otp")) return "security";
  if (
    lower.includes("credited") ||
    lower.includes("debit") ||
    lower.includes("rs.")
  )
    return "transaction";
  if (lower.includes("delivery") || lower.includes("order"))
    return "order_update";
  if (lower.includes("bill") || lower.includes("due"))
    return "bill";
  if (lower.includes("meeting") || lower.includes("appointment"))
    return "reminder";

  return "general";
}

function extractAmount(text) {
  const match = text.match(/rs\.?\s*([\d,]+)/i);
  if (!match) return null;
  return parseFloat(match[1].replace(/,/g, ""));
}

// --------- SMS ---------

export function normalizeSMS(sms) {
  const { sender, text, timestamp } = sms;

  const cleanText = normalizeText(text);
  const type = classifyMessage(cleanText);
  const amount = extractAmount(cleanText);

  return {
    text: `SMS from ${sender}: ${cleanText}`,
    metadata: {
      source: "sms",
      sender,
      timestamp,
      type,
      details: amount ? { amount } : {},
    },
  };
}

// --------- EMAIL ---------

export function normalizeEmail(email) {
  const { from, subject, body, timestamp } = email;

  const combinedText = `${subject ? subject + ". " : ""}${body}`;
  const cleanText = normalizeText(combinedText);
  const type = classifyMessage(cleanText);
  const amount = extractAmount(cleanText);

  return {
    text: `Email from ${from}: ${cleanText}`,
    metadata: {
      source: "email",
      sender: from,
      timestamp,
      type,
      details: amount ? { amount } : {},
    },
  };
}

// --------- BULK PROCESSOR ---------
// NOTE: no IDs here

export function normalizeAllMessages({ smsList = [], emailList = [] }) {
  const items = [];

  for (const sms of smsList) {
    items.push(normalizeSMS(sms));
  }

  for (const email of emailList) {
    items.push(normalizeEmail(email));
  }

  return items;
}
