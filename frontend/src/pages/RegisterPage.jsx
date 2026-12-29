import React from "react";
import LoginPage from "./LoginPage";

export default function RegisterPage({
  onBackToLogin,
  onRegisterSuccess,
  darkMode = false,
  ui = {},
}) {
  return (
    <LoginPage
      initialMode="register"
      onAuthModeChange={(nextMode) => {
        if (nextMode === "login") {
          onBackToLogin?.();
        }
      }}
      onRegisterSuccess={onRegisterSuccess}
      darkMode={darkMode}
      ui={ui}
    />
  );
}
