// test-search.js - Simple interactive test for semantic search

import { retrieveSimilarMessages } from "./src/vector/retriever.js";
import { closeDatabase } from "./src/storage/sqlite.js";

async function testSearch() {
  console.log("🔍 Semantic Search Test\n");
  console.log("=".repeat(60));

  // Test your own queries here
  const queries = [
    "payment",
    "delivery",
    "meeting",
    "bill",
    "otp",
    "order"
  ];

  for (const query of queries) {
    console.log(`\n📝 Searching for: "${query}"`);
    console.log("-".repeat(60));

    try {
      const results = await retrieveSimilarMessages(query, 3);

      if (results.length === 0) {
        console.log("❌ No results found");
      } else {
        console.log(`✅ Found ${results.length} results:\n`);
        results.forEach((result, i) => {
          console.log(`${i + 1}. Score: ${(result.score * 100).toFixed(2)}%`);
          console.log(`   Message: ${result.text.substring(0, 70)}...`);
          console.log(`   ID: ${result.id}\n`);
        });
      }
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
  }

  await closeDatabase();
  console.log("\n" + "=".repeat(60));
  console.log("✅ Test completed!");
}

testSearch().catch(console.error);

