import React, { useState } from "react";
import {
  IonPage,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonInput,
  IonButton,
  IonText,
  IonImg,
} from "@ionic/react";
import axios from "axios";
import "./Login.css";

interface LoginResponse {
  token: string;
  message: string;
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post<LoginResponse>(
        "http://localhost:5000/api/auth/login",
        { email, password }
      );

      localStorage.setItem("token", res.data.token);
      alert(res.data.message || "Login exitoso");
      window.location.href = "/Home";
    } catch (err: any) {
      setError(err.response?.data?.message || "Error en login");
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="login-background">
        <div className="login-container">
          <IonCard className="login-card">
            <IonCardHeader>
              {/* 🔹 Logo opcional */}
              <IonImg
                src="logo.png"
                alt="Logo"
                className="login-logo"
              />
              <IonCardTitle>Iniciar Sesión</IonCardTitle>
            </IonCardHeader>

            <IonCardContent>
              <form onSubmit={handleLogin}>
                <IonInput
                  placeholder="Correo electrónico"
                  type="email"
                  value={email}
                  onIonChange={(e) => setEmail(e.detail.value!)}
                  className="input-style"
                  required
                />
                <IonInput
                  placeholder="Contraseña"
                  type="password"
                  value={password}
                  onIonChange={(e) => setPassword(e.detail.value!)}
                  className="input-style"
                  required
                />

                <IonButton 
                expand="block" 
                type="submit" 
                className="ion-button">
                  Ingresar
                </IonButton>
              </form>

              {error && <IonText color="danger">{error}</IonText>}
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
}
