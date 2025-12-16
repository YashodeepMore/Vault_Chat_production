// sqlite.js - Works in both Node.js and Expo environments

const isNode = typeof process !== "undefined" && process.versions?.node;

let dbInstance = null;
let dbType = null;

// Initialize database
export async function initDatabase() {
  if (isNode) {
    // Node.js: use better-sqlite3
    const Database = (await import("better-sqlite3")).default;
    const path = (await import("path")).default;
    const fs = (await import("fs")).default;
    
    const dbPath = path.join(process.cwd(), "src/storage/n_data/messages.db");
    const dbDir = path.dirname(dbPath);
    
    // Ensure directory exists
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    
    dbInstance = new Database(dbPath);
    dbType = "better-sqlite3";
    
    // Create messages table if it doesn't exist
    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        embedding TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Add embedding column if it doesn't exist (for existing databases)
    try {
      dbInstance.exec(`ALTER TABLE messages ADD COLUMN embedding TEXT`);
    } catch (e) {
      // Column already exists, ignore
    }
    
    return dbInstance;
  } else {
    // Expo: use expo-sqlite
    const SQLite = await import("expo-sqlite");
    dbInstance = await SQLite.openDatabaseAsync("messages.db");
    dbType = "expo-sqlite";
    
    // Create messages table if it doesn't exist
    await dbInstance.execAsync(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        embedding TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Add embedding column if it doesn't exist (for existing databases)
    try {
      await dbInstance.execAsync(`ALTER TABLE messages ADD COLUMN embedding TEXT`);
    } catch (e) {
      // Column already exists, ignore
    }
    
    return dbInstance;
  }
}

// Get database instance (initialize if needed)
async function getDb() {
  if (!dbInstance) {
    await initDatabase();
  }
  return dbInstance;
}

// Insert a message with optional embedding and return its ID
export async function insertMessage(text, embedding = null) {
  const db = await getDb();
  
  const embeddingJson = embedding ? JSON.stringify(Array.from(embedding)) : null;
  
  if (dbType === "better-sqlite3") {
    // Node.js: synchronous API
    const stmt = db.prepare("INSERT INTO messages (text, embedding) VALUES (?, ?)");
    const result = stmt.run(text, embeddingJson);
    return result.lastInsertRowid;
  } else {
    // Expo: async API
    const result = await db.runAsync("INSERT INTO messages (text, embedding) VALUES (?, ?)", [text, embeddingJson]);
    return result.lastInsertRowId;
  }
}

// Get message by ID
export async function getMessageById(id) {
  const db = await getDb();
  
  if (dbType === "better-sqlite3") {
    const stmt = db.prepare("SELECT * FROM messages WHERE id = ?");
    return stmt.get(id);
  } else {
    const result = await db.getFirstAsync("SELECT * FROM messages WHERE id = ?", [id]);
    return result;
  }
}

// Get all messages
export async function getAllMessages() {
  const db = await getDb();
  
  if (dbType === "better-sqlite3") {
    const stmt = db.prepare("SELECT * FROM messages ORDER BY id");
    return stmt.all();
  } else {
    return await db.getAllAsync("SELECT * FROM messages ORDER BY id");
  }
}

// Get all messages with embeddings (for vector search)
export async function getAllMessagesWithEmbeddings() {
  const messages = await getAllMessages();
  return messages.filter(msg => msg.embedding !== null && msg.embedding !== undefined);
}

// Close database connection
export async function closeDatabase() {
  if (dbInstance && dbType === "better-sqlite3") {
    dbInstance.close();
    dbInstance = null;
  } else if (dbInstance && dbType === "expo-sqlite") {
    await dbInstance.closeAsync();
    dbInstance = null;
  }
}

