import React, { useEffect, useState } from "react";
import {
  IonPage,
  IonHeader,
  IonTitle,
  IonContent,
  IonToolbar,
  IonInput,
  IonButton,
  IonItem,
  IonLabel,
  IonList,
  IonAlert,
  IonSearchbar,
} from "@ionic/react";
import api from "../../services/api";

interface Categoria {
  id_categoria: number;
  nombre: string;
  descripcion: string;
}

const Categorias: React.FC = () => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
  });
  const [editId, setEditId] = useState<number | null>(null);
  const [alerta, setAlerta] = useState({ show: false, message: "" });
  const [confirmarEliminar, setConfirmarEliminar] = useState<{
    show: boolean;
    id?: number;
  }>({ show: false });
  const [isAdmin, setIsAdmin] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setAlerta({ show: true, message: "No tienes permisos para acceder" });
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload.rol === "admin") {
        setIsAdmin(true);
      }
      cargarCategorias();
    } catch {
      setAlerta({ show: true, message: "Token inválido o expirado" });
    }
  }, []);

  const cargarCategorias = async () => {
    try {
      const res = await api.get<Categoria[]>("/categorias");
      setCategorias(res.data);
    } catch {
      setAlerta({ show: true, message: "Error al cargar las categorías." });
    }
  };

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    // Validación básica
    if (!form.nombre.trim() || !form.descripcion.trim()) {
      setAlerta({
        show: true,
        message: "Por favor completa todos los campos antes de continuar.",
      });
      return;
    }

    try {
      if (editId) {
        await api.put(`/categorias/${editId}`, form);
        setAlerta({
          show: true,
          message: `✅ La categoría "${form.nombre}" fue actualizada correctamente.`,
        });
      } else {
        await api.post("/categorias", form);
        setAlerta({
          show: true,
          message: `🎉 La categoría "${form.nombre}" fue creada exitosamente.`,
        });
      }
      setForm({ nombre: "", descripcion: "" });
      setEditId(null);
      cargarCategorias();
    } catch {
      setAlerta({
        show: true,
        message: "❌ Ocurrió un error al guardar la categoría.",
      });
    }
  };

  const handleEdit = (categoria: Categoria) => {
    setEditId(categoria.id_categoria);
    setForm({
      nombre: categoria.nombre,
      descripcion: categoria.descripcion,
    });
  };

  const confirmarEliminacion = (id: number) => {
    setConfirmarEliminar({ show: true, id });
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    try {
      await api.delete(`/categorias/${id}`);
      setAlerta({
        show: true,
        message: "🗑️ Categoría eliminada correctamente.",
      });
      setConfirmarEliminar({ show: false });
      cargarCategorias();
    } catch {
      setAlerta({
        show: true,
        message: "❌ Error al eliminar la categoría.",
      });
    }
  };

  const categoriasFiltradas = categorias.filter((c) =>
    c.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Categorías</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <h2>Gestión de Categorías</h2>

        {isAdmin && (
          <>
            <IonItem>
              <IonLabel position="stacked">Nombre</IonLabel>
              <IonInput
                name="nombre"
                value={form.nombre}
                onIonChange={handleChange}
                placeholder="Ej: Lácteos"
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Descripción</IonLabel>
              <IonInput
                name="descripcion"
                value={form.descripcion}
                onIonChange={handleChange}
                placeholder="Ej: Productos derivados de la leche"
              />
            </IonItem>

            <IonButton expand="block" onClick={handleSubmit} color="primary">
              {editId ? "Actualizar Categoría" : "Registrar Categoría"}
            </IonButton>
          </>
        )}

        <IonSearchbar
          placeholder="Buscar categoría..."
          value={busqueda}
          onIonInput={(e) => setBusqueda(e.detail.value!)}
        ></IonSearchbar>

        <h3>Lista de Categorías</h3>
        <IonList>
          {categoriasFiltradas.map((c) => (
            <IonItem key={c.id_categoria}>
              <IonLabel>
                <h2>{c.nombre}</h2>
                <p>{c.descripcion}</p>
              </IonLabel>
              {isAdmin && (
                <>
                  <IonButton onClick={() => handleEdit(c)} color="warning">
                    Editar
                  </IonButton>
                  <IonButton
                    onClick={() => confirmarEliminacion(c.id_categoria)}
                    color="danger"
                  >
                    Eliminar
                  </IonButton>
                </>
              )}
            </IonItem>
          ))}
        </IonList>

        {/* Mensajes informativos */}
        <IonAlert
          isOpen={alerta.show}
          onDidDismiss={() => setAlerta({ ...alerta, show: false })}
          header="Mensaje"
          message={alerta.message}
          buttons={["OK"]}
        />

        {/* Confirmación antes de eliminar */}
        <IonAlert
          isOpen={confirmarEliminar.show}
          header="Confirmar eliminación"
          message="¿Estás seguro de que deseas eliminar esta categoría? Esta acción no se puede deshacer."
          buttons={[
            {
              text: "Cancelar",
              role: "cancel",
              handler: () => setConfirmarEliminar({ show: false }),
            },
            {
              text: "Eliminar",
              role: "destructive",
              handler: () => handleDelete(confirmarEliminar.id),
            },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Categorias;
