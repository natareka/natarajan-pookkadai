import React from 'react';
import { SafeAreaView, StatusBar, StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

// Replace with your live deployed React website URL (e.g. https://natarajan-pookkadai.vercel.app)
// For local Android Emulator testing use: http://10.0.2.2:5173
const WEB_APP_URL = 'https://natarajan-pookkadai.vercel.app';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#881337" />
      <WebView
        source={{ uri: WEB_APP_URL }}
        startInLoadingState={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsBackForwardNavigationGestures={true}
        renderLoading={() => (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#f59e0b" />
            <Text style={styles.loaderText}>நடராஜன் பூக்கடை ஏற்றப்படுகிறது...</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#881337',
  },
  loader: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fffbf2',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '700',
    color: '#881337',
  },
});
