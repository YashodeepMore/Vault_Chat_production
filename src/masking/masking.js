// entityExtractor.js

class EntityExtractor {
    // -----------------------------
    // REGEX PATTERNS
    // -----------------------------
    static AMOUNT_REGEX = /(?:Rs\.?|₹)\s?(\d[\d,]*)/i;
  
    static DATE_REGEX =
      /\b(\d{1,2}\s?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s?\d{0,4})\b/i;
  
    static REFID_REGEX =
      /(?:Ref(?:erence)?(?:\sID)?\s?:?\s?)([A-Za-z0-9]+)/i;
  
    static SOURCE_REGEX =
      /\b(?:SMS|Email)\s+from\s+([^:]+)/i;
  
    static RECEIVER_REGEX =
      /\bto\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*)\b/;

    // OTP patterns (always 6 digits, must be preceded by OTP/code keywords, can have words in between)
    static OTP_REGEX = /(?:OTP|otp|(?:verification\s+)?code|verification\s+pin)(?:\s+\w+)*\s*(?:is|:)?\s*(\d{6})\b/i;

    // Password patterns (mentioned explicitly, capture up to next word boundary or punctuation)
    static PASSWORD_REGEX = /(?:password|pwd|pass|passcode)\s*:?\s*([A-Za-z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{6,20})(?:\s|$|\.|,|;)/i;

    // Phone numbers (10-15 digits, with or without country code, avoid matching card numbers)
    static PHONE_REGEX = /(?:\+?\d{1,3}[\s\-]?)?\(?\d{3,4}\)?[\s\-]?\d{3,4}[\s\-]?\d{4,6}(?![\d\-])/;

    // Email addresses (more comprehensive than just source)
    static EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;

    // Account numbers (typically 8-20 digits, must have "account" keyword)
    static ACCOUNT_REGEX = /(?:account\s+(?:no|number|#)?\s*:?\s*|acc\s+(?:no|#)?\s*:?\s*)(\d{8,20})\b/i;

    // Card numbers (16 digits with spaces/dashes, or "card ending" with 4 digits)
    static CARD_REGEX = /(?:card\s+(?:no|number|#)?\s*:?\s*(\d{4}[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4})|card\s+ending\s+(\d{4}))/i;

    // PIN codes (4-6 digits, must be preceded by PIN keyword, not part of card number)
    static PIN_REGEX = /(?:PIN|pin|personal\s+identification\s+number)\s*(?:is|:)?\s*(\d{4,6})\b(?![\d\-])/i;

    // PAN numbers (Indian context: 10 alphanumeric characters)
    static PAN_REGEX = /[A-Z]{5}\d{4}[A-Z]{1}/;

    // Aadhaar numbers (Indian context: 12 digits, often with spaces)
    static AADHAAR_REGEX = /\b\d{4}\s?\d{4}\s?\d{4}\b/;
  
    // -----------------------------
    // EXTRACTION FUNCTIONS
    // -----------------------------
    static extractAmount(msg) {
      const match = msg.match(this.AMOUNT_REGEX);
      return match ? match[1].replace(/,/g, "") : null;
    }
  
    static extractDate(msg) {
      const match = msg.match(this.DATE_REGEX);
      return match ? match[1] : null;
    }
  
    static extractRefId(msg) {
      const match = msg.match(this.REFID_REGEX);
      return match ? match[1] : null;
    }
  
    static extractReceiver(msg) {
      const match = msg.match(this.RECEIVER_REGEX);
      return match ? match[1] : null;
    }
  
    static extractSource(msg) {
      const match = msg.match(this.SOURCE_REGEX);
      return match ? match[1].trim() : null;
    }

    static extractOTP(msg) {
      const match = msg.match(this.OTP_REGEX);
      return match ? match[1] : null;
    }

    static extractPassword(msg) {
      const match = msg.match(this.PASSWORD_REGEX);
      return match ? match[1] : null;
    }

    static extractPhone(msg) {
      // Avoid matching card numbers or account numbers
      const match = msg.match(this.PHONE_REGEX);
      if (!match) return null;
      
      const phone = match[0].trim();
      // Don't extract if it looks like a card number (16 digits) or account number (too long)
      const digitsOnly = phone.replace(/[\s\-\(\)]/g, '');
      if (digitsOnly.length > 15 || digitsOnly.length < 10) return null;
      
      return phone;
    }

    static extractEmail(msg) {
      // Extract all emails, but prioritize ones not already captured as source
      const matches = msg.match(this.EMAIL_REGEX);
      if (!matches) return null;
      
      // Return first email that's not in the "SMS from X" or "Email from X" pattern
      for (const email of matches) {
        if (!msg.match(new RegExp(`(?:SMS|Email)\\s+from\\s+${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, 'i'))) {
          return email;
        }
      }
      return matches[0];
    }

    static extractAccountNumber(msg) {
      const match = msg.match(this.ACCOUNT_REGEX);
      return match ? match[1] : null;
    }

    static extractCardNumber(msg) {
      const match = msg.match(this.CARD_REGEX);
      if (!match) return null;
      
      // Match[1] is full card, match[2] is last 4 digits
      if (match[1]) {
        // Full 16-digit card number
        const cardNum = match[1].replace(/[\s\-]/g, '');
        return cardNum.length === 16 ? cardNum : null;
      } else if (match[2]) {
        // Last 4 digits
        return match[2];
      }
      return null;
    }

    static extractPIN(msg) {
      const match = msg.match(this.PIN_REGEX);
      return match ? match[1] : null;
    }

    static extractPAN(msg) {
      const match = msg.match(this.PAN_REGEX);
      return match ? match[0] : null;
    }

    static extractAadhaar(msg) {
      const match = msg.match(this.AADHAAR_REGEX);
      if (!match) return null;
      
      // Verify it's 12 digits total (with or without spaces)
      const aadhaar = match[0].replace(/\s/g, '');
      return aadhaar.length === 12 ? aadhaar : null;
    }
  
    // -----------------------------
    // ASSIGN PLACEHOLDERS
    // -----------------------------
    static assignPlaceholders(entities, idx) {
      const map = {};
      for (const [key, value] of Object.entries(entities)) {
        map[`${key}_${idx}`] = value;
      }
      return map;
    }
  
    // -----------------------------
    // SAFE MASKING (REGEX-BASED)
    // -----------------------------
    static maskMessage(msg, placeholders) {
      let masked = msg;
  
      for (const [key, value] of Object.entries(placeholders)) {
        const placeholder = `#${key}`;
  
        // escape value for regex safety
        const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  
        // exact number replacement
        masked = masked.replace(
          new RegExp(`\\b${escaped}\\b`, "g"),
          placeholder
        );
  
        // comma formatted number replacement
        if (/^\d+$/.test(value)) {
          const commaValue = Number(value).toLocaleString("en-IN");
          masked = masked.replace(
            new RegExp(`\\b${commaValue}\\b`, "g"),
            placeholder
          );
        }
      }
  
      return masked;
    }
  
    // -----------------------------
    // MAIN PIPELINE
    // -----------------------------
    static extractEntitiesFromMessages(messages) {
      const allPlaceholders = {};
      const maskedMessages = [];
  
      messages.forEach((msg, idx) => {
        const index = idx + 1;
  
        const entities = {
          amount: this.extractAmount(msg),
          date: this.extractDate(msg),
          refid: this.extractRefId(msg),
          receiver: this.extractReceiver(msg),
          source: this.extractSource(msg),
          otp: this.extractOTP(msg),
          password: this.extractPassword(msg),
          phone: this.extractPhone(msg),
          email: this.extractEmail(msg),
          account: this.extractAccountNumber(msg),
          card: this.extractCardNumber(msg),
          pin: this.extractPIN(msg),
          pan: this.extractPAN(msg),
          aadhaar: this.extractAadhaar(msg),
        };
  
        // remove nulls
        Object.keys(entities).forEach(
          key => entities[key] === null && delete entities[key]
        );
  
        const placeholders = this.assignPlaceholders(entities, index);
        Object.assign(allPlaceholders, placeholders);
  
        const masked = this.maskMessage(msg, placeholders);
        maskedMessages.push(masked);
      });
  
      return {
        masked_messages: maskedMessages,
        placeholder_map: allPlaceholders
      };
    }
  }
  
  export default EntityExtractor;
  