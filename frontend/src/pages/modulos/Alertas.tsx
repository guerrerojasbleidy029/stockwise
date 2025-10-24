import React, { useEffect, useState } from "react";
import {
  IonPage,
  IonHeader,
  IonTitle,
  IonContent,
  IonToolbar,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  IonIcon,
  IonButton,
  IonRefresher,
  IonRefresherContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
} from "@ionic/react";
import { alertCircleOutline, checkmarkCircleOutline } from "ionicons/icons";
import axios from "axios";
import "./Alertas.css"; 

interface Alerta {
  id_alerta: number;
  producto: string;
  tipo_alerta: string;
  mensaje: string;
  fecha_generada: string;
  estado: string;
}

const API_URL = "http://localhost:5000/api/alertas";

const Alertas: React.FC = () => {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const getAlertas = async () => {
    try {
      const res = await axios.get<Alerta[]>(API_URL);
      setAlertas(res.data);
    } catch (error) {
      console.error("❌ Error al obtener alertas:", error);
    } finally {
      setLoading(false);
    }
  };

  const marcarAtendida = async (id: number) => {
    try {
      await axios.put(`${API_URL}/${id}`, { estado: "atendida" });
      setAlertas((prev) =>
        prev.map((a) =>
          a.id_alerta === id ? { ...a, estado: "atendida" } : a
        )
      );
    } catch (error) {
      console.error("❌ Error al marcar como atendida:", error);
    }
  };

  const handleRefresh = async (event: CustomEvent) => {
    await getAlertas();
    (event.target as HTMLIonRefresherElement).complete();
  };

  useEffect(() => {
    getAlertas();
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle> Alertas </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent pullingText="Desliza para actualizar..." />
        </IonRefresher>

        {loading ? (
          <p>Cargando alertas...</p>
        ) : alertas.length === 0 ? (
          <p className="texto-vacio">✅ No hay alertas registradas</p>
        ) : (
          <IonGrid>
            <IonRow>
              {alertas.map((alerta) => (
                <IonCol size="12" sizeMd="6" key={alerta.id_alerta}>
                  <IonCard
                    className={`alerta-card ${
                      alerta.estado === "pendiente" ? "pendiente" : "atendida"
                    }`}
                  >
                    <IonCardHeader>
                      <IonCardTitle>
                        <IonIcon
                          icon={
                            alerta.estado === "pendiente"
                              ? alertCircleOutline
                              : checkmarkCircleOutline
                          }
                          color={
                            alerta.estado === "pendiente"
                              ? "warning"
                              : "success"
                          }
                          style={{ marginRight: "8px" }}
                        />
                        {alerta.tipo_alerta === "stock_bajo"
                          ? "⚠️ Stock Bajo"
                          : alerta.tipo_alerta === "vencimiento"
                          ? "🕒 Vencimiento Próximo"
                          : "📦 Exceso de Stock"}
                      </IonCardTitle>
                    </IonCardHeader>

                    <IonCardContent>
                      <p className="mensaje">{alerta.mensaje}</p>

                      <div className="detalles">
                        <p>
                          <strong>Producto:</strong> {alerta.producto}
                        </p>
                        <p>
                          <strong>Fecha:</strong>{" "}
                          {new Date(
                            alerta.fecha_generada
                          ).toLocaleString("es-CO")}
                        </p>
                      </div>

                      <div className="acciones">
                        <IonBadge
                          color={
                            alerta.estado === "pendiente" ? "warning" : "success"
                          }
                        >
                          {alerta.estado.toUpperCase()}
                        </IonBadge>

                        {alerta.estado === "pendiente" && (
                          <IonButton
                            color="success"
                            fill="solid"
                            size="small"
                            onClick={() => marcarAtendida(alerta.id_alerta)}
                          >
                            Marcar atendida
                          </IonButton>
                        )}
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              ))}
            </IonRow>
          </IonGrid>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Alertas;
