import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet
} from "react-native";
import { docs } from "./src/data/docs";
import { search } from "./src/vector/search";

export default function App() {
  const [query, setQuery] = useState("What is gradient descent?");
  const [results, setResults] = useState(() => search("What is gradient descent?", docs, 1));
  const suggestionChips = ["Summarize", "Explain", "Translate", "Help me"];

  const handleSearch = () => {
    const effectiveQuery = query.trim() || "What is gradient descent?";
    const topResults = search(effectiveQuery, docs, 1);
    setResults(topResults);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.mainArea}>
          <Text style={styles.title}>Your AI Assistant</Text>
          <Text style={styles.subtitle}>
            Ask anything and get a focused, personal response.
          </Text>

          <View style={styles.resultContainer}>
            <Text style={styles.resultLabel}>Top Result</Text>
            <Text style={styles.resultText}>
              {results[0]?.text || "Your answer will appear here once you ask something."}
            </Text>
          </View>

          <View style={styles.suggestionsRow}>
            {suggestionChips.map((chip) => (
              <TouchableOpacity
                key={chip}
                style={styles.chip}
                activeOpacity={0.8}
                onPress={() => {
                  setQuery(chip);
                  const topResults = search(chip, docs, 1);
                  setResults(topResults);
                }}
              >
                <Text style={styles.chipText}>{chip}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.waveformContainer}>
            <View style={styles.waveDotLarge} />
            <View style={styles.waveDotMedium} />
            <View style={styles.waveDotSmall} />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Ask me anything..."
              placeholderTextColor="#9e9e9e"
              value={query}
              onChangeText={setQuery}
              returnKeyType="send"
              onSubmitEditing={handleSearch}
            />
            <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
              <Text style={styles.iconText}>⌨️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, styles.micPrimary]}
              onPress={handleSearch}
              activeOpacity={0.7}
            >
              <Text style={[styles.iconText, styles.micIconText]}>🎤</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7fb"
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16
  },
  mainArea: {
    flex: 1,
    justifyContent: "flex-start"
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#212121",
    marginBottom: 8
  },
  subtitle: {
    fontSize: 14,
    color: "#757575",
    marginTop: 4,
    marginBottom: 24
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#e3e4f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#212121",
    paddingVertical: 8,
    paddingRight: 12
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f1f2fb",
    marginLeft: 6
  },
  iconText: {
    fontSize: 18
  },
  micPrimary: {
    backgroundColor: "#3f51b5"
  },
  micIconText: {
    color: "#ffffff"
  },
  resultContainer: {
    marginTop: 8,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#ececf5",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2
  },
  resultLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#424242",
    marginBottom: 8
  },
  resultText: {
    fontSize: 15,
    color: "#212121",
    lineHeight: 20
  },
  suggestionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 16
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#e3f2fd",
    marginRight: 8,
    marginBottom: 8
  },
  chipText: {
    fontSize: 13,
    color: "#1565c0"
  },
  waveformContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    marginTop: 48,
    marginBottom: 16
  },
  waveDotLarge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#c5cae9",
    marginHorizontal: 4
  },
  waveDotMedium: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#9fa8da",
    marginHorizontal: 4
  },
  waveDotSmall: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#7986cb",
    marginHorizontal: 4
  }
});
