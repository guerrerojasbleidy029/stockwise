import React, { useEffect, useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonSelect,
  IonSelectOption,
  IonModal,
  IonToast,
} from "@ionic/react";
import axios from "axios";

const API_URL = "http://localhost:5000/api/movimientos";

interface Movimiento {
  id_movimiento: number;
  producto_id: number;
  bodega_id: number;
  usuario_id: number;
  tipo: string;
  cantidad: number;
  fecha: string;
  motivo: string | null;
  producto?: string;
  bodega?: string;
  usuario?: string;
}

const Movimientos: React.FC = () => {
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<any>({
    id_movimiento: "",
    producto_id: "",
    bodega_id: "",
    usuario_id: "",
    tipo: "",
    cantidad: "",
    motivo: "",
  });
  const [toast, setToast] = useState({ show: false, message: "" });
  const [busqueda, setBusqueda] = useState("");

  const getMovimientos = async () => {
  try {
    const res = await axios.get<Movimiento[]>(API_URL); 
    setMovimientos(res.data);
  } catch (error) {
    console.error("Error al obtener movimientos:", error);
  }
};

  useEffect(() => {
    getMovimientos();
  }, []);

  const handleSave = async () => {
    try {
      const data = {
        producto_id: Number(form.producto_id),
        bodega_id: Number(form.bodega_id),
        usuario_id: Number(form.usuario_id),
        tipo: form.tipo,
        cantidad: Number(form.cantidad),
        motivo: form.motivo,
      };

      if (form.id_movimiento) {
        await axios.put(`${API_URL}/${form.id_movimiento}`, data);
        setToast({ show: true, message: "Movimiento actualizado" });
      } else {
        await axios.post(API_URL, data);
        setToast({ show: true, message: "Movimiento agregado" });
      }

      setModalOpen(false);
      getMovimientos();
    } catch (error) {
      console.error("Error al guardar movimiento:", error);
      setToast({ show: true, message: "Error al guardar" });
    }
  };

  const handleEdit = (item: Movimiento) => {
    setForm({ ...item });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    await axios.delete(`${API_URL}/${id}`);
    setToast({ show: true, message: "Movimiento eliminado" });
    getMovimientos();
  };

  const filtered = movimientos.filter((m) =>
    (m.producto || "")
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Movimientos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonInput
          placeholder="Buscar por producto..."
          value={busqueda}
          onIonChange={(e) => setBusqueda(e.detail.value!)}
        />

        <IonButton expand="block" color="success" onClick={() => {
          setForm({
            id_movimiento: "",
            producto_id: "",
            bodega_id: "",
            usuario_id: "",
            tipo: "",
            cantidad: "",
            motivo: "",
          });
          setModalOpen(true);
        }}>
          Agregar Movimiento
        </IonButton>

        <IonList>
          {filtered.length === 0 ? (
            <IonItem>
              <IonLabel>No hay movimientos registrados</IonLabel>
            </IonItem>
          ) : (
            filtered.map((m) => (
              <IonItem key={m.id_movimiento}>
                <IonLabel>
                  <h2>{m.producto || "Producto " + m.producto_id}</h2>
                  <p>
                    <strong>Tipo:</strong> {m.tipo.toUpperCase()} — <strong>{m.cantidad}</strong> unidades
                  </p>
                  <p><strong>Bodega:</strong> {m.bodega || m.bodega_id}</p>
                  <p><strong>Usuario:</strong> {m.usuario || m.usuario_id}</p>
                  <p><strong>Fecha:</strong> {new Date(m.fecha).toLocaleString()}</p>
                  {m.motivo && <p><strong>Motivo:</strong> {m.motivo}</p>}
                </IonLabel>
                <IonButton color="warning" onClick={() => handleEdit(m)}>Editar</IonButton>
                <IonButton color="danger" onClick={() => handleDelete(m.id_movimiento)}>Eliminar</IonButton>
              </IonItem>
            ))
          )}
        </IonList>

        {/* Modal */}
        <IonModal isOpen={modalOpen} onDidDismiss={() => setModalOpen(false)}>
          <IonContent className="ion-padding">
            <IonInput placeholder="ID Producto" value={form.producto_id}
              onIonChange={(e) => setForm({ ...form, producto_id: e.detail.value! })} />
            <IonInput placeholder="ID Bodega" value={form.bodega_id}
              onIonChange={(e) => setForm({ ...form, bodega_id: e.detail.value! })} />
            <IonInput placeholder="ID Usuario" value={form.usuario_id}
              onIonChange={(e) => setForm({ ...form, usuario_id: e.detail.value! })} />

            <IonSelect placeholder="Tipo" value={form.tipo}
              onIonChange={(e) => setForm({ ...form, tipo: e.detail.value! })}>
              <IonSelectOption value="entrada">Entrada</IonSelectOption>
              <IonSelectOption value="salida">Salida</IonSelectOption>
              <IonSelectOption value="ajuste">Ajuste</IonSelectOption>
              <IonSelectOption value="traslado">Traslado</IonSelectOption>
            </IonSelect>

            <IonInput placeholder="Cantidad" type="number" value={form.cantidad}
              onIonChange={(e) => setForm({ ...form, cantidad: e.detail.value! })} />
            <IonInput placeholder="Motivo (opcional)" value={form.motivo}
              onIonChange={(e) => setForm({ ...form, motivo: e.detail.value! })} />

            <IonButton expand="block" onClick={handleSave}>Guardar</IonButton>
            <IonButton expand="block" color="medium" onClick={() => setModalOpen(false)}>Cancelar</IonButton>
          </IonContent>
        </IonModal>

        <IonToast
          isOpen={toast.show}
          message={toast.message}
          duration={1500}
          onDidDismiss={() => setToast({ ...toast, show: false })}
        />
      </IonContent>
    </IonPage>
  );
};

export default Movimientos;
