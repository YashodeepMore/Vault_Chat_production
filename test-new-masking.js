// test-new-masking.js - Test new masking extraction functions

import EntityExtractor from "./src/masking/masking.js";

const testMessages = [
  "SMS from SBI: Your OTP for transaction is 987654. Valid for 10 minutes.",
  "Your password is MySecure123! Please change it immediately.",
  "Call us at +91-9876543210 or 0123-456-7890 for support.",
  "Contact support@bank.com or help@example.com for assistance.",
  "Your account number 1234567890123456 is active.",
  "Card ending 1234 was used for payment. Full card: 4532-1234-5678-9010",
  "Your PIN is 1234. Do not share it with anyone.",
  "PAN: ABCDE1234F is linked to your account.",
  "Aadhaar number 1234 5678 9012 is verified.",
  "Payment of Rs. 5000 made using card ending 8765",
  "Your verification code: 456789",
  "Password reset link sent to user@email.com"
];

console.log("🔒 Testing New Masking Extraction Functions\n");
console.log("=".repeat(70));

testMessages.forEach((msg, idx) => {
  console.log(`\n📝 Test ${idx + 1}:`);
  console.log(`Original: ${msg}`);
  
  const entities = {
    amount: EntityExtractor.extractAmount(msg),
    date: EntityExtractor.extractDate(msg),
    refid: EntityExtractor.extractRefId(msg),
    receiver: EntityExtractor.extractReceiver(msg),
    source: EntityExtractor.extractSource(msg),
    otp: EntityExtractor.extractOTP(msg),
    password: EntityExtractor.extractPassword(msg),
    phone: EntityExtractor.extractPhone(msg),
    email: EntityExtractor.extractEmail(msg),
    account: EntityExtractor.extractAccountNumber(msg),
    card: EntityExtractor.extractCardNumber(msg),
    pin: EntityExtractor.extractPIN(msg),
    pan: EntityExtractor.extractPAN(msg),
    aadhaar: EntityExtractor.extractAadhaar(msg),
  };

  // Remove nulls
  Object.keys(entities).forEach(
    key => entities[key] === null && delete entities[key]
  );

  if (Object.keys(entities).length > 0) {
    console.log(`Extracted entities:`, entities);
    
    // Test masking
    const placeholders = EntityExtractor.assignPlaceholders(entities, idx + 1);
    const masked = EntityExtractor.maskMessage(msg, placeholders);
    console.log(`Masked: ${masked}`);
    console.log(`Placeholders:`, placeholders);
  } else {
    console.log("No entities extracted");
  }
});

console.log("\n\n🔒 Testing Complete Pipeline:");
console.log("=".repeat(70));

const { masked_messages, placeholder_map } = 
  EntityExtractor.extractEntitiesFromMessages(testMessages.slice(0, 5));

console.log("\n📋 Placeholder Map:");
console.log(JSON.stringify(placeholder_map, null, 2));

console.log("\n🔒 Masked Messages:");
masked_messages.forEach((msg, i) => {
  console.log(`\n${i + 1}. ${msg}`);
});

console.log("\n✅ All tests completed!");

