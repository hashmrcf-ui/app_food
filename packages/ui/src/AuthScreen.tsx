import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { colors, spacing, radius, fontSize } from "./theme";
import { Button } from "./components";

export interface AuthScreenProps {
  title: string;
  accent?: string;
  defaultEmail?: string;
  defaultPassword?: string;
  allowRegister?: boolean;
  allowGuest?: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister?: (email: string, password: string, name: string) => Promise<void>;
  onGuest?: () => void;
}

// شاشة دخول/تسجيل مشتركة بين التطبيقات
export function AuthScreen({
  title,
  accent = colors.primary,
  defaultEmail = "",
  defaultPassword = "",
  allowRegister,
  allowGuest,
  onLogin,
  onRegister,
  onGuest,
}: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState(defaultPassword);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      if (mode === "register" && onRegister) {
        await onRegister(email.trim(), password, name.trim() || "عميل");
      } else {
        await onLogin(email.trim(), password);
      }
    } catch (e: any) {
      setError(String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.root}
    >
      <View style={[styles.logo, { backgroundColor: accent }]}>
        <Text style={styles.logoText}>🚀</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>
        {mode === "login" ? "تسجيل الدخول للمتابعة" : "إنشاء حساب جديد"}
      </Text>

      {mode === "register" && (
        <TextInput
          style={styles.input}
          placeholder="الاسم"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
        />
      )}
      <TextInput
        style={styles.input}
        placeholder="البريد الإلكتروني"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="كلمة المرور"
        placeholderTextColor={colors.textMuted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <Button
        title={mode === "login" ? "دخول" : "تسجيل"}
        onPress={submit}
        loading={busy}
      />

      {allowRegister && onRegister && (
        <TouchableOpacity onPress={() => setMode(mode === "login" ? "register" : "login")}>
          <Text style={[styles.link, { color: accent }]}>
            {mode === "login" ? "ليس لديك حساب؟ سجّل الآن" : "لديك حساب؟ سجّل الدخول"}
          </Text>
        </TouchableOpacity>
      )}
      {allowGuest && onGuest && (
        <TouchableOpacity onPress={onGuest}>
          <Text style={styles.guest}>المتابعة كضيف</Text>
        </TouchableOpacity>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: "center",
    gap: spacing.md,
    backgroundColor: colors.bg,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { fontSize: 36 },
  title: { fontSize: fontSize.xl, fontWeight: "800", color: colors.text, textAlign: "center" },
  subtitle: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: "center", marginBottom: spacing.sm },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.md,
    color: colors.text,
    backgroundColor: colors.surface,
    textAlign: "right",
  },
  error: { color: colors.danger, fontSize: fontSize.sm, textAlign: "center" },
  link: { textAlign: "center", fontWeight: "700", marginTop: spacing.sm },
  guest: { textAlign: "center", color: colors.textMuted, marginTop: spacing.xs },
});
