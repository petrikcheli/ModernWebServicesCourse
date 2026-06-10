import { useState } from "react";
import { Input, Button, Typography, message } from "antd";

const { Title } = Typography;

const API_LOGIN = "http://127.0.0.1:8000/api/token/";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await fetch(API_LOGIN, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        throw new Error("Login failed");
      }

      const data = await res.json();

      // 💾 сохраняем токен
      localStorage.setItem("access", data.access);
      localStorage.setItem("refresh", data.refresh);

      message.success("Вход выполнен");

      // можно редирект:
      window.location.href = "/";
    } catch (e) {
      console.log(e);
      message.error("Ошибка входа");
    }
  };

  return (
    <div style={{ maxWidth: 300, margin: "100px auto" }}>
      <Title level={3}>Вход</Title>

      <Input
        placeholder="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        style={{ marginBottom: 10 }}
      />

      <Input.Password
        placeholder="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ marginBottom: 10 }}
      />

      <Button type="primary" onClick={handleLogin} block>
        Войти
      </Button>
    </div>
  );
}