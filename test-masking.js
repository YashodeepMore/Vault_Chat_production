// test-masking.js - Test masking and demasking functionality

import { retrieveSimilarMessages } from "./src/vector/retriever.js";
import { 
  maskRetrievedMessages, 
  demaskResponse, 
  retrieveAndMask,
  retrieveMaskDemaskPipeline 
} from "./src/masking/maskRetriever.js";
import { closeDatabase } from "./src/storage/sqlite.js";

// Mock LLM function for testing
async function mockLLM(maskedMessages, query) {
  // Simulate LLM processing masked messages
  const context = maskedMessages.join("\n\n");
  return `Based on the query "${query}", here are the relevant details:
  
${context}

The total amount is #amount_1 and the date is #date_1. Please process the payment for #amount_2 by #date_2.`;
}

async function testMasking() {
  console.log("🔒 Testing Masking and Demasking\n");
  console.log("=".repeat(60));

  try {
    // Test 1: Retrieve and mask messages
    console.log("\n📝 Test 1: Retrieve and Mask Messages");
    console.log("-".repeat(60));
    
    const query = "payment transaction";
    const retrieved = await retrieveSimilarMessages(query, 3);
    
    console.log(`\nRetrieved ${retrieved.length} messages:`);
    retrieved.forEach((msg, i) => {
      console.log(`\n${i + 1}. ${msg.text.substring(0, 80)}...`);
    });

    const { masked_messages, placeholder_map } = maskRetrievedMessages(retrieved);
    
    console.log("\n\n🔒 Masked Messages:");
    masked_messages.forEach((msg, i) => {
      console.log(`\n${i + 1}. ${msg.substring(0, 80)}...`);
    });

    console.log("\n\n🗺️  Placeholder Map:");
    console.log(JSON.stringify(placeholder_map, null, 2));

    // Test 2: Demask LLM response
    console.log("\n\n📝 Test 2: Demask LLM Response");
    console.log("-".repeat(60));
    
    const mockLLMResponse = `Based on your query about payments, I found:
    
Message 1: The amount #amount_1 was processed on #date_1.
Message 2: Payment of #amount_2 is due by #date_2.
Message 3: Reference ID #refid_1 was used for transaction.`;

    console.log("\n🔒 Masked LLM Response:");
    console.log(mockLLMResponse);

    const demasked = demaskResponse(mockLLMResponse, placeholder_map);
    
    console.log("\n✅ Demasked LLM Response:");
    console.log(demasked);

    // Test 3: Complete pipeline
    console.log("\n\n📝 Test 3: Complete Pipeline (Retrieve → Mask → LLM → Demask)");
    console.log("-".repeat(60));
    
    const pipelineResult = await retrieveMaskDemaskPipeline(
      retrieveSimilarMessages,
      mockLLM,
      "bill payment",
      2
    );

    console.log("\n🔍 Query:", pipelineResult.query);
    console.log("\n📨 Retrieved Messages:");
    pipelineResult.retrieved_messages.forEach((msg, i) => {
      console.log(`\n${i + 1}. ${msg.text.substring(0, 70)}...`);
    });

    console.log("\n🔒 Masked Messages:");
    pipelineResult.masked_messages.forEach((msg, i) => {
      console.log(`\n${i + 1}. ${msg.substring(0, 70)}...`);
    });

    console.log("\n🤖 Masked LLM Response:");
    console.log(pipelineResult.masked_llm_response);

    console.log("\n✅ Demasked LLM Response:");
    console.log(pipelineResult.demasked_llm_response);

  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error(error.stack);
  } finally {
    await closeDatabase();
    console.log("\n" + "=".repeat(60));
    console.log("✅ Test completed!");
  }
}

testMasking().catch(console.error);

