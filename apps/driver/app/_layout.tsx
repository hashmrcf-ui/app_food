import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { roleAccent, colors } from "@superapp/ui";
import { StoreProvider } from "../lib/store";
import { AuthProvider } from "../lib/auth";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
      <StoreProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: roleAccent.driver },
            headerTintColor: "#fff",
            headerShadowVisible: false,
            headerTitleStyle: { fontWeight: "900" },
            headerTitleAlign: "center",
            contentStyle: { backgroundColor: colors.surface },
          }}
        >
          <Stack.Screen name="index" options={{ title: "التوصيلات" }} />
        </Stack>
      </StoreProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
