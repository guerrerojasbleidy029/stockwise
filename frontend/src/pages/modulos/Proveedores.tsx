import React, { useEffect, useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonModal,
  IonCard,
  IonCardContent,
  IonAlert,
  IonSearchbar,
} from "@ionic/react";
import axios from "axios";

// ✅ Tipo de datos según tu tabla "proveedores"
interface Proveedor {
  id_proveedor?: number;
  nombre: string;
  contacto: string;
  telefono: string;
  direccion: string;
}

const Proveedores: React.FC = () => {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [alert, setAlert] = useState<{ show: boolean; message: string }>({
    show: false,
    message: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [editingProveedor, setEditingProveedor] = useState<Proveedor | null>(null);

  const [nuevoProveedor, setNuevoProveedor] = useState<Proveedor>({
    nombre: "",
    contacto: "",
    telefono: "",
    direccion: "",
  });

  const apiUrl = "http://localhost:5000/api/proveedores";

  // 🔹 Cargar proveedores al iniciar
  useEffect(() => {
    fetchProveedores();
  }, []);

  const fetchProveedores = async () => {
    try {
      const res = await axios.get<Proveedor[]>(apiUrl);
      setProveedores(res.data);
    } catch (error) {
      console.error("Error cargando proveedores:", error);
    }
  };

  // 🔹 Guardar o actualizar proveedor
  const guardarProveedor = async () => {
    if (!nuevoProveedor.nombre) {
      setAlert({ show: true, message: "El nombre del proveedor es obligatorio" });
      return;
    }

    try {
      if (editingProveedor) {
        await axios.put(`${apiUrl}/${editingProveedor.id_proveedor}`, nuevoProveedor);
        setAlert({ show: true, message: "Proveedor actualizado correctamente" });
      } else {
        await axios.post(apiUrl, nuevoProveedor);
        setAlert({ show: true, message: "Proveedor agregado correctamente" });
      }

      setShowModal(false);
      resetForm();
      fetchProveedores();
    } catch (error) {
      console.error("Error al guardar proveedor:", error);
      setAlert({ show: true, message: "Error al guardar proveedor" });
    }
  };

  // 🔹 Eliminar proveedor
  const eliminarProveedor = async (id: number) => {
    try {
      await axios.delete(`${apiUrl}/${id}`);
      setAlert({ show: true, message: "Proveedor eliminado correctamente" });
      fetchProveedores();
    } catch (error) {
      console.error("Error al eliminar proveedor:", error);
    }
  };

  // 🔹 Editar proveedor
  const editarProveedor = (proveedor: Proveedor) => {
    setEditingProveedor(proveedor);
    setNuevoProveedor(proveedor);
    setShowModal(true);
  };

  // 🔹 Reset formulario
  const resetForm = () => {
    setNuevoProveedor({
      nombre: "",
      contacto: "",
      telefono: "",
      direccion: "",
    });
    setEditingProveedor(null);
  };

  // 🔹 Filtro de búsqueda
  const proveedoresFiltrados = proveedores.filter((p) =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Proveedores</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <h2>Bienvenido al sistema ingreso de proveedores</h2>

        {/* 🔹 CRUD de Proveedores */}
        <IonButton expand="block" color="success" onClick={() => setShowModal(true)}>
          Agregar Proveedor
        </IonButton>

        <IonSearchbar
          placeholder="Buscar proveedor por nombre"
          value={searchTerm}
          onIonChange={(e) => setSearchTerm(e.detail.value!)}
        />

        <IonList>
          {proveedoresFiltrados.map((proveedor) => (
            <IonItem key={proveedor.id_proveedor}>
              <IonLabel>
                <h2>{proveedor.nombre}</h2>
                <p>Contacto: {proveedor.contacto}</p>
                <p>Teléfono: {proveedor.telefono}</p>
                <p>Dirección: {proveedor.direccion}</p>
              </IonLabel>
              <IonButton color="warning" onClick={() => editarProveedor(proveedor)}>
                Editar
              </IonButton>
              <IonButton color="danger" onClick={() => eliminarProveedor(proveedor.id_proveedor!)}>
                Eliminar
              </IonButton>
            </IonItem>
          ))}
        </IonList>

        {/* 🔹 Modal de creación / edición */}
        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
          <IonHeader>
            <IonToolbar color="primary">
              <IonTitle>{editingProveedor ? "Editar Proveedor" : "Nuevo Proveedor"}</IonTitle>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding">
            <IonCard>
              <IonCardContent>
                {["nombre", "contacto", "telefono", "direccion"].map((campo) => (
                  <IonItem key={campo}>
                    <IonLabel position="floating">
                      {campo.charAt(0).toUpperCase() + campo.slice(1)}
                    </IonLabel>
                    <IonInput
                      value={(nuevoProveedor as any)[campo]}
                      onIonChange={(e) =>
                        setNuevoProveedor({
                          ...nuevoProveedor,
                          [campo]: e.detail.value!,
                        })
                      }
                    />
                  </IonItem>
                ))}

                <div className="ion-padding-top">
                  <IonButton expand="block" color="success" onClick={guardarProveedor}>
                    Guardar
                  </IonButton>
                  <IonButton
                    expand="block"
                    color="medium"
                    onClick={() => setShowModal(false)}
                  >
                    Cancelar
                  </IonButton>
                </div>
              </IonCardContent>
            </IonCard>
          </IonContent>
        </IonModal>

        {/* 🔹 Alertas */}
        <IonAlert
          isOpen={alert.show}
          onDidDismiss={() => setAlert({ show: false, message: "" })}
          header="Aviso"
          message={alert.message}
          buttons={["OK"]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Proveedores;
