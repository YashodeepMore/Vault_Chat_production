import fs from "fs";

import { normalizeAllMessages } from "./src/data_processor/messageNormalizer.js";
import { saveMetadataMap } from "./src/utils/jsonStorage.js";
import { initDatabase, insertMessage, closeDatabase } from "./src/storage/sqlite.js";
import { embedText } from "./src/models/embedding.js";

// ---- load JSON safely (Node compatible) ----
const smsData = JSON.parse(
  fs.readFileSync("./src/storage/data/sms.json", "utf-8")
);

const emailData = JSON.parse(
  fs.readFileSync("./src/storage/data/email.json", "utf-8")
);

// ---- main function ----
export async function processAndStore() {
  // Initialize SQLite database
  await initDatabase();
  console.log("SQLite database initialized");

  // normalize messages (NO IDs here)
  const items = normalizeAllMessages({
    smsList: smsData.messages,
    emailList: emailData.emails,
  });

  // metadata map keyed by message_id
  const metadataMap = {};

  for (const item of items) {
    // 1️⃣ generate embedding for the message text
    const embedding = embedText(item.text);
    
    // 2️⃣ insert message text and embedding into SQLite
    const messageId = await insertMessage(item.text, embedding);
    console.log(`Inserted message ID ${messageId} with embedding`);

    // 3️⃣ attach metadata using the same ID
    metadataMap[messageId] = item.metadata;
  }

  // 3️⃣ persist metadata JSON
  await saveMetadataMap(metadataMap);

  // Close database connection
  await closeDatabase();

  console.log(
    `Saved ${Object.keys(metadataMap).length} messages to SQLite and ${Object.keys(metadataMap).length} metadata entries linked to SQLite message IDs`
  );
}

// Execute the function when script runs
processAndStore().catch(console.error);
