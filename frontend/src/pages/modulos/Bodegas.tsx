import React, { useEffect, useState } from "react";
import {
  IonPage,
  IonHeader,
  IonTitle,
  IonContent,
  IonToolbar,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonList,
  IonAlert,
  IonSearchbar,
} from "@ionic/react";
import api from "../../services/api";

interface Bodega {
  id_bodega: number;
  nombre: string;
  direccion: string;
  descripcion: string;
}

const Bodegas: React.FC = () => {
  const [bodegas, setBodegas] = useState<Bodega[]>([]);
  const [form, setForm] = useState({
    nombre: "",
    direccion: "",
    descripcion: "",
  });
  const [editId, setEditId] = useState<number | null>(null);
  const [alerta, setAlerta] = useState({ show: false, message: "" });
  const [confirmarEliminar, setConfirmarEliminar] = useState<{ show: boolean; id?: number }>({ show: false });
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    cargarBodegas();
  }, []);

  const cargarBodegas = async () => {
    try {
      const res = await api.get<Bodega[]>("/bodegas");
      setBodegas(res.data);
    } catch {
      setAlerta({ show: true, message: "Error al cargar las bodegas." });
    }
  };

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.nombre.trim() || !form.direccion.trim() || !form.descripcion.trim()) {
      setAlerta({ show: true, message: "Por favor completa todos los campos." });
      return;
    }

    try {
      if (editId) {
        await api.put(`/bodegas/${editId}`, form);
        setAlerta({ show: true, message: "✅ Bodega actualizada correctamente." });
      } else {
        await api.post("/bodegas", form);
        setAlerta({ show: true, message: "🎉 Bodega creada correctamente." });
      }
      setForm({ nombre: "", direccion: "", descripcion: "" });
      setEditId(null);
      cargarBodegas();
    } catch {
      setAlerta({ show: true, message: "❌ Error al guardar la bodega." });
    }
  };

  const handleEdit = (bodega: Bodega) => {
    setEditId(bodega.id_bodega);
    setForm({ nombre: bodega.nombre, direccion: bodega.direccion, descripcion: bodega.descripcion });
  };

  const confirmarEliminacion = (id: number) => {
    setConfirmarEliminar({ show: true, id });
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    try {
      await api.delete(`/bodegas/${id}`);
      setAlerta({ show: true, message: "🗑️ Bodega eliminada correctamente." });
      setConfirmarEliminar({ show: false });
      cargarBodegas();
    } catch {
      setAlerta({ show: true, message: "❌ Error al eliminar la bodega." });
    }
  };

  const bodegasFiltradas = bodegas.filter((b) =>
    b.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Bodegas</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <h2>Gestión de Bodegas</h2>

        <IonItem>
          <IonLabel position="stacked">Nombre</IonLabel>
          <IonInput name="nombre" value={form.nombre} onIonChange={handleChange} />
        </IonItem>

        <IonItem>
          <IonLabel position="stacked">Dirección</IonLabel>
          <IonInput name="direccion" value={form.direccion} onIonChange={handleChange} />
        </IonItem>

        <IonItem>
          <IonLabel position="stacked">Descripción</IonLabel>
          <IonInput name="descripcion" value={form.descripcion} onIonChange={handleChange} />
        </IonItem>

        <IonButton expand="block" onClick={handleSubmit} color="primary">
          {editId ? "Actualizar Bodega" : "Registrar Bodega"}
        </IonButton>

        <IonSearchbar
          placeholder="Buscar bodega..."
          value={busqueda}
          onIonInput={(e) => setBusqueda(e.detail.value!)}
        ></IonSearchbar>

        <h3>Lista de Bodegas</h3>
        <IonList>
          {bodegasFiltradas.map((b) => (
            <IonItem key={b.id_bodega}>
              <IonLabel>
                <h2>{b.nombre}</h2>
                <p>{b.direccion}</p>
                <p>{b.descripcion}</p>
              </IonLabel>
              <IonButton onClick={() => handleEdit(b)} color="warning">
                Editar
              </IonButton>
              <IonButton onClick={() => confirmarEliminacion(b.id_bodega)} color="danger">
                Eliminar
              </IonButton>
            </IonItem>
          ))}
        </IonList>

        <IonAlert
          isOpen={alerta.show}
          onDidDismiss={() => setAlerta({ ...alerta, show: false })}
          header="Mensaje"
          message={alerta.message}
          buttons={["OK"]}
        />

        <IonAlert
          isOpen={confirmarEliminar.show}
          header="Confirmar eliminación"
          message="¿Estás seguro de eliminar esta bodega?"
          buttons={[
            { text: "Cancelar", role: "cancel", handler: () => setConfirmarEliminar({ show: false }) },
            { text: "Eliminar", role: "destructive", handler: () => handleDelete(confirmarEliminar.id) },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Bodegas;
