// test-retriever.js - Test semantic search retriever

import { retrieveSimilarMessages, retrieveWithMetadata } from "./src/vector/retriever.js";
import { loadMetadataMap } from "./src/utils/jsonStorage.js";
import { closeDatabase } from "./src/storage/sqlite.js";

async function testRetriever() {
  console.log("Testing Semantic Search Retriever...\n");

  // Test queries
  const testQueries = [
    "i paid some amount to ravi",
    "delivery order",
    "meeting appointment",
    "bill due"
  ];

  for (const query of testQueries) {
    console.log(`\n🔍 Query: "${query}"`);
    console.log("─".repeat(50));

    try {
      const results = await retrieveSimilarMessages(query, 3);

      if (results.length === 0) {
        console.log("No results found.");
      } else {
        results.forEach((result, index) => {
          console.log(`\n${index + 1}. [Score: ${result.score.toFixed(4)}]`);
          console.log(`   ID: ${result.id}`);
          console.log(`   Text: ${result.text.substring(0, 100)}...`);
        });
      }
    } catch (error) {
      console.error(`Error searching for "${query}":`, error.message);
    }
  }

  // Test with metadata
  console.log("\n\n📋 Testing with Metadata...");
  console.log("─".repeat(50));

  try {
    const metadataMap = await loadMetadataMap();
    const getMetadata = (id) => Promise.resolve(metadataMap[id.toString()] || null);

    const results = await retrieveWithMetadata("payment transaction", 2, getMetadata);

    results.forEach((result, index) => {
      console.log(`\n${index + 1}. [Score: ${result.score.toFixed(4)}]`);
      console.log(`   ID: ${result.id}`);
      console.log(`   Text: ${result.text.substring(0, 80)}...`);
      if (result.metadata) {
        console.log(`   Metadata:`, {
          source: result.metadata.source,
          type: result.metadata.type,
          sender: result.metadata.sender
        });
      }
    });
  } catch (error) {
    console.error("Error testing with metadata:", error.message);
  }

  // Close database
  await closeDatabase();
  console.log("\n✅ Test completed!");
}

testRetriever().catch(console.error);

