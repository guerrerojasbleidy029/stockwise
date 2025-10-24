import React, { useEffect, useState } from "react";
import {
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonMenuToggle,
  IonPage,
  IonButtons,
  IonMenuButton,
  IonSpinner,
  IonIcon,
  IonButton,
  IonAlert,
  IonPopover,
} from "@ionic/react";
import axios from "axios";
import "./Home.css";
import { logOutOutline, personCircleOutline,} from "ionicons/icons";

interface Dashboard {
  productos: number;
  proveedores: number;
  bodegas: number;
  alertas: number;
}

interface Movimiento {
  id: number;
  producto: string;
  bodega?: string;
  tipo: string;
  cantidad: number;
  fecha: string;
}

const API_URL = "http://localhost:5000/api/home";

const Home: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [loading, setLoading] = useState(true);

  const getDashboardData = async () => {
    try {
      const res = await axios.get<Dashboard>(`${API_URL}/dashboard`);
      setDashboard(res.data);
    } catch (error) {
      console.error("Error obteniendo datos del dashboard:", error);
    }
  };

  const getUltimosMovimientos = async () => {
    try {
      const res = await axios.get<Movimiento[]>(`${API_URL}/movimientos`);
      setMovimientos(res.data);
    } catch (error) {
      console.error("Error obteniendo movimientos:", error);
    }
  };

  useEffect(() => {
    if (!children) {
      const fetchData = async () => {
        setLoading(true);
        await Promise.all([getDashboardData(), getUltimosMovimientos()]);
        setLoading(false);
      };
      fetchData();
    }
  }, [children]);

  const [showLogoutAlert, setShowLogoutAlert] = useState(false);

const handleLogout = () => {
  setShowLogoutAlert(true);
};

const confirmLogout = () => {
  localStorage.removeItem("token");
  window.location.href = "/login";
};


  return (
    <>
      {/* Menú lateral (sin cambios) */}
      <IonMenu contentId="main-content">
        <IonHeader>
          <IonToolbar color="primary">
            <IonTitle>Menú Principal</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonContent>
          <IonList>
            <IonMenuToggle autoHide={false}>
              <IonItem button routerLink="/Home">
                <IonLabel>Home</IonLabel>
              </IonItem>
              <IonItem button routerLink="/usuarios">
                <IonLabel>Usuarios</IonLabel>
              </IonItem>
              <IonItem button routerLink="/productos">
                <IonLabel>Productos</IonLabel>
              </IonItem>
              <IonItem button routerLink="/categorias">
                <IonLabel>Categorías</IonLabel>
              </IonItem>
              <IonItem button routerLink="/proveedores">
                <IonLabel>Proveedores</IonLabel>
              </IonItem>
              <IonItem button routerLink="/bodegas">
                <IonLabel>Bodegas</IonLabel>
              </IonItem>
              <IonItem button routerLink="/inventario">
                <IonLabel>Inventario</IonLabel>
              </IonItem>
              <IonItem button routerLink="/movimientos">
                <IonLabel>Movimientos</IonLabel>
              </IonItem>
              <IonItem button routerLink="/alertas">
                <IonLabel>Alertas</IonLabel>
              </IonItem>
            </IonMenuToggle>
          </IonList>
        </IonContent>
      </IonMenu>

      {/* Contenido principal */}
      <IonPage id="main-content">
        <IonHeader>
          <IonToolbar>
              <IonButtons slot="start">
               <IonMenuButton />
               </IonButtons>

                 {/* Logo + Título */}
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                 <img
                 src="../public/logop.jpg"   // ruta de la imagen
                 alt="StockWise logo"
                 style={{ width: "35px", height: "35px", borderRadius: "6px" }}
                 />
                <IonTitle>StockWise</IonTitle>
                 </div>

         {/*  Botón de cerrar sesión */}
       <IonButtons slot="end">
        <IonButton color="light" onClick={handleLogout}>
        <IonIcon icon={logOutOutline} />
       </IonButton>
         </IonButtons>
          </IonToolbar>
        </IonHeader>

        <IonContent className="ion-padding">
          {children ? (
            children
          ) : (
            <>
              <h2>Bienvenido a StockWise</h2>
              <p>Selecciona una opción del menú para comenzar.</p>

              {loading ? (
                <div className="ion-text-center ion-padding">
                  <IonSpinner name="crescent" />
                  <p>Cargando datos...</p>
                </div>
              ) : (
                <>
                  <div className="dashboard-cards">
                    <div className="card blue">
                      <h3>Productos</h3>
                      <p>{dashboard?.productos ?? 0}</p>
                    </div>
                    <div className="card green">
                      <h3>Proveedores</h3>
                      <p>{dashboard?.proveedores ?? 0}</p>
                    </div>
                    <div className="card yellow">
                      <h3>Bodegas</h3>
                      <p>{dashboard?.bodegas ?? 0}</p>
                    </div>
                    <div className="card red">
                      <h3>Alertas Activas</h3>
                      <p>{dashboard?.alertas ?? 0}</p>
                    </div>
                  </div>

                  <h3 className="ion-margin-top">Últimos Movimientos</h3>
                  <table className="tabla-movimientos">
                    <thead>
                      <tr>
                        <th>Producto</th>
                        <th>Tipo</th>
                        <th>Cantidad</th>
                        <th>Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {movimientos.length > 0 ? (
                        movimientos.map((mov) => (
                          <tr key={mov.id}>
                            <td>{mov.producto}</td>
                            <td className="capitalize">{mov.tipo}</td>
                            <td>{mov.cantidad}</td>
                            <td>{new Date(mov.fecha).toLocaleDateString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="ion-text-center">
                            No hay movimientos recientes
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </>
              )}
            </>
          )}
        </IonContent>
        <IonAlert
  isOpen={showLogoutAlert}
  onDidDismiss={() => setShowLogoutAlert(false)}
  header="Cerrar sesión"
  message="¿Estás seguro de que deseas cerrar sesión?"
  buttons={[
    {
      text: "Cancelar",
      role: "cancel",
      handler: () => setShowLogoutAlert(false),
    },
    {
      text: "Sí, salir",
      role: "confirm",
      handler: confirmLogout,
    },
  ]}
/>

      </IonPage>
    </>
  );
};

export default Home;
