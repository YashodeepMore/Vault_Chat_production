# Masking and Demasking for LLM Privacy

This module provides functions to mask private data in retrieved messages before sending to LLM, and demask the response after receiving it.

## Functions

### `maskRetrievedMessages(retrievedMessages)`
Masks private entities (amounts, dates, sources, etc.) in retrieved messages.

**Parameters:**
- `retrievedMessages`: Array of message objects with `text` property

**Returns:**
```javascript
{
  masked_messages: ["masked text 1", "masked text 2"],
  placeholder_map: { "amount_1": "500", "source_1": "SBI", ... },
  original_messages: [original message objects]
}
```

### `demaskResponse(llmResponse, placeholderMap)`
Replaces placeholders in LLM response with actual values.

**Parameters:**
- `llmResponse`: String response from LLM containing placeholders
- `placeholderMap`: Map of placeholders to actual values

**Returns:** Demasked response string

### `retrieveAndMask(retrieveFunction, queryText, k)`
Convenience function to retrieve and mask in one step.

### `retrieveMaskDemaskPipeline(retrieveFunction, llmFunction, queryText, k)`
Complete pipeline: retrieve → mask → LLM → demask.

## Usage Examples

### Basic Usage

```javascript
import { retrieveSimilarMessages } from "./src/vector/retriever.js";
import { maskRetrievedMessages, demaskResponse } from "./src/masking/maskRetriever.js";

// 1. Retrieve messages
const messages = await retrieveSimilarMessages("payment", 3);

// 2. Mask messages before sending to LLM
const { masked_messages, placeholder_map } = maskRetrievedMessages(messages);

// 3. Send masked messages to LLM
const llmResponse = await yourLLMFunction(masked_messages);

// 4. Demask the response
const finalResponse = demaskResponse(llmResponse, placeholder_map);
```

### Using the Complete Pipeline

```javascript
import { retrieveSimilarMessages } from "./src/vector/retriever.js";
import { retrieveMaskDemaskPipeline } from "./src/masking/maskRetriever.js";

async function yourLLMFunction(maskedMessages, query) {
  // Send masked messages to your LLM API
  // Return the response
  return await callLLMAPI(maskedMessages, query);
}

const result = await retrieveMaskDemaskPipeline(
  retrieveSimilarMessages,
  yourLLMFunction,
  "payment transaction",
  5
);

// result.demasked_llm_response contains the final response with actual values
```

### Using the Integrated Function

```javascript
import { retrieveAndMaskForLLM } from "./src/vector/retriever.js";
import { demaskResponse } from "./src/masking/maskRetriever.js";

// Retrieve and mask in one step
const { masked_messages, placeholder_map } = await retrieveAndMaskForLLM("payment", 5);

// Send to LLM
const llmResponse = await yourLLMFunction(masked_messages);

// Demask
const finalResponse = demaskResponse(llmResponse, placeholder_map);
```

## Masked Entities

The following entities are automatically extracted and masked:
- **Amounts**: Rs. 500 → `#amount_1`
- **Dates**: 05-Nov-2025 → `#date_1`
- **Reference IDs**: Ref ID: ABC123 → `#refid_1`
- **Sources**: SMS from SBI → `#source_1`
- **Receivers**: to John Doe → `#receiver_1`

## Security Note

Private data (amounts, dates, sources, etc.) never leaves your local machine. Only masked placeholders are sent to the LLM, and actual values are restored locally after receiving the response.

