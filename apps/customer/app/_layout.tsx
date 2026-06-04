import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { colors } from "@superapp/ui";
import { CartProvider } from "../lib/cart";
import { AuthProvider } from "../lib/auth";
import { useOrderNotifications } from "../lib/notifications";

function NotificationsRunner() {
  useOrderNotifications();
  return null;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
      <CartProvider>
        <NotificationsRunner />
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerTintColor: colors.text,
            headerShadowVisible: false,
            headerTitleStyle: { fontWeight: "800" },
            headerTitleAlign: "center",
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="merchant/[id]" options={{ title: "المتجر" }} />
          <Stack.Screen name="cart" options={{ title: "السلة" }} />
          <Stack.Screen name="orders" options={{ title: "طلباتي" }} />
          <Stack.Screen name="track/[orderId]" options={{ title: "تتبّع الطلب" }} />
        </Stack>
      </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
