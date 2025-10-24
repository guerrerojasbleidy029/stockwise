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
  IonInput,
  IonButton,
  IonToast,
  IonModal,
} from "@ionic/react";
import axios from "axios";

const API_URL = "http://localhost:5000/api/inventario";

interface InventarioItem {
  id_inventario: number;
  producto_id: number;
  bodega_id: number;
  cantidad_actual: number;
  ultima_actualizacion?: string;
}

const Inventario: React.FC = () => {
  const [inventario, setInventario] = useState<InventarioItem[]>([]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    id_inventario: "",
    producto_id: "",
    bodega_id: "",
    cantidad_actual: "",
  });
  const [busqueda, setBusqueda] = useState("");

  //  Cargar inventario desde el backend
  const getInventario = async () => {
    try {
      const res = await axios.get<InventarioItem[]>(API_URL);
      setInventario(res.data);
    } catch (error) {
      console.error("Error al obtener inventario:", error);
    }
  };

  useEffect(() => {
    getInventario();
  }, []);

  //  Guardar o editar inventario
  const handleSave = async () => {
    try {
      const data = {
        producto_id: Number(form.producto_id),
        bodega_id: Number(form.bodega_id),
        cantidad_actual: Number(form.cantidad_actual),
      };

      if (form.id_inventario) {
        await axios.put(`${API_URL}/${form.id_inventario}`, data);
        setToastMessage("Inventario actualizado");
      } else {
        await axios.post(API_URL, data);
        setToastMessage("Inventario agregado");
      }

      setShowToast(true);
      setModalOpen(false);
      getInventario();
    } catch (error) {
      console.error("Error al guardar inventario:", error);
      setToastMessage("Error al guardar inventario");
      setShowToast(true);
    }
  };

  //  Eliminar inventario
  const handleDelete = async (id: number) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setToastMessage("Inventario eliminado");
      setShowToast(true);
      getInventario();
    } catch (error) {
      console.error("Error al eliminar inventario:", error);
      setToastMessage("Error al eliminar inventario");
      setShowToast(true);
    }
  };

  //  Editar inventario
  const handleEdit = (item: InventarioItem) => {
    setForm({
      id_inventario: item.id_inventario.toString(),
      producto_id: item.producto_id.toString(),
      bodega_id: item.bodega_id.toString(),
      cantidad_actual: item.cantidad_actual.toString(),
    });
    setModalOpen(true);
  };

  //  Buscar inventario
  const filtered = inventario.filter(
    (item) =>
      item.producto_id.toString().includes(busqueda) ||
      item.bodega_id.toString().includes(busqueda)
  );

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Inventario</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {/* Buscar */}
        <IonInput
          placeholder="Buscar por producto o bodega..."
          value={busqueda}
          onIonChange={(e) => setBusqueda(e.detail.value!)}
        ></IonInput>

        {/* Botón para abrir modal */}
        <IonButton
          expand="block"
          color="success"
          className="ion-margin-top"
          onClick={() => {
            setForm({
              id_inventario: "",
              producto_id: "",
              bodega_id: "",
              cantidad_actual: "",
            });
            setModalOpen(true);
          }}
        >
          Agregar Inventario
        </IonButton>

        {/*  Lista de inventario */}
        <IonList>
          {filtered.length === 0 ? (
            <IonItem>
              <IonLabel>No hay inventario disponible</IonLabel>
            </IonItem>
          ) : (
            filtered.map((item) => (
              <IonItem key={item.id_inventario}>
                <IonLabel>
                    <p>
                       <strong>Producto ID:</strong> {item.producto_id}
                    </p>
                  <p>
                    <strong>Bodega ID:</strong> {item.bodega_id}
                  </p>
                  <p>
                    <strong>Cantidad:</strong> {item.cantidad_actual}
                  </p>
                  {item.ultima_actualizacion && (
                    <p>
                      <strong>Última actualización:</strong>{" "}
                      {new Date(item.ultima_actualizacion).toLocaleString()}
                    </p>
                  )}
                </IonLabel>
                <IonButton
                  color="warning"
                  onClick={() => handleEdit(item)}
                  className="ion-margin-end"
                >
                  Editar
                </IonButton>
                <IonButton
                  color="danger"
                  onClick={() => handleDelete(item.id_inventario)}
                >
                  Eliminar
                </IonButton>
              </IonItem>
            ))
          )}
        </IonList>

        {/*  Modal para agregar / editar */}
        <IonModal isOpen={modalOpen} onDidDismiss={() => setModalOpen(false)}>
          <IonContent className="ion-padding">
            <IonInput
              placeholder="ID Producto"
              type="number"
              value={form.producto_id}
              onIonChange={(e) =>
                setForm({ ...form, producto_id: e.detail.value! })
              }
            ></IonInput>

            <IonInput
              placeholder="ID Bodega"
              type="number"
              value={form.bodega_id}
              onIonChange={(e) =>
                setForm({ ...form, bodega_id: e.detail.value! })
              }
            ></IonInput>

            <IonInput
              placeholder="Cantidad"
              type="number"
              value={form.cantidad_actual}
              onIonChange={(e) =>
                setForm({ ...form, cantidad_actual: e.detail.value! })
              }
            ></IonInput>

            <IonButton expand="block" onClick={handleSave}>
              Guardar
            </IonButton>
            <IonButton
              expand="block"
              color="medium"
              onClick={() => setModalOpen(false)}
            >
              Cancelar
            </IonButton>
          </IonContent>
        </IonModal>

        {/*  Toasts */}
        <IonToast
          isOpen={showToast}
          message={toastMessage}
          duration={1500}
          onDidDismiss={() => setShowToast(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Inventario;
