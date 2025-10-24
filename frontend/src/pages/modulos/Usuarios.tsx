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
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
} from "@ionic/react";
import api from "../../services/api";

interface Usuario {
  id_usuario: number;
  nombre: string;
  email: string;
  rol: string;
}

const Usuarios: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuariosOriginal, setUsuariosOriginal] = useState<Usuario[]>([]);
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    rol: "empleado",
  });
  const [editId, setEditId] = useState<number | null>(null);
  const [alerta, setAlerta] = useState({ show: false, message: "" });
  const [confirmarBorrar, setConfirmarBorrar] = useState<{ show: boolean; id: number | null }>({
    show: false,
    id: null,
  });
  const [isAdmin, setIsAdmin] = useState(false);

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
        cargarUsuarios();
      } else {
        setAlerta({ show: true, message: "Acceso denegado: solo administradores" });
      }
    } catch {
      setAlerta({ show: true, message: "Token inválido o expirado" });
    }
  }, []);

  const cargarUsuarios = async () => {
    try {
      const res = await api.get<Usuario[]>("/usuarios");
      setUsuarios(res.data);
      setUsuariosOriginal(res.data);
    } catch {
      setAlerta({ show: true, message: "Error al cargar usuarios" });
    }
  };

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      if (editId) {
        await api.put(`/usuarios/${editId}`, form);
        setAlerta({ show: true, message: "Usuario actualizado correctamente" });
      } else {
        await api.post("/usuarios", form);
        setAlerta({ show: true, message: "Usuario creado correctamente" });
      }
      setForm({ nombre: "", email: "", password: "", rol: "empleado" });
      setEditId(null);
      cargarUsuarios();
    } catch {
      setAlerta({ show: true, message: "Error al guardar usuario" });
    }
  };

  const handleEdit = (usuario: Usuario) => {
    setEditId(usuario.id_usuario);
    setForm({
      nombre: usuario.nombre,
      email: usuario.email,
      password: "",
      rol: usuario.rol,
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/usuarios/${id}`);
      setAlerta({ show: true, message: "Usuario eliminado correctamente" });
      cargarUsuarios();
    } catch {
      setAlerta({ show: true, message: "Error al eliminar usuario" });
    }
  };

  const handleSearch = (e: any) => {
    const value = (e.detail.value || "").toLowerCase();
    if (value === "") {
      setUsuarios(usuariosOriginal);
    } else {
      const filtrados = usuariosOriginal.filter(
        (u) =>
          u.nombre.toLowerCase().includes(value) ||
          u.email.toLowerCase().includes(value)
      );
      setUsuarios(filtrados);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Usuarios</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {!isAdmin ? (
          <p style={{ color: "red" }}>Acceso restringido solo para administradores.</p>
        ) : (
          <>
            <h2>Gestión de Usuarios</h2>

            <IonItem>
              <IonLabel position="stacked">Nombre</IonLabel>
              <IonInput
                name="nombre"
                value={form.nombre}
                onIonChange={handleChange}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Email</IonLabel>
              <IonInput
                name="email"
                value={form.email}
                onIonChange={handleChange}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Contraseña</IonLabel>
              <IonInput
                type="password"
                name="password"
                value={form.password}
                onIonChange={handleChange}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Rol</IonLabel>
              <select
                name="rol"
                value={form.rol}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "8px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                }}
              >
                <option value="empleado">Empleado</option>
                <option value="admin">Administrador</option>
              </select>
            </IonItem>

            <IonButton expand="block" onClick={handleSubmit} color="primary">
              {editId ? "Actualizar Usuario" : "Registrar Usuario"}
            </IonButton>

            <h3 style={{ marginTop: "20px" }}>Lista de Usuarios</h3>

            {/*  Barra de búsqueda */}
            <IonItem>
              <IonLabel position="stacked">Buscar usuario</IonLabel>
              <IonInput
                placeholder="Escribe un nombre o correo..."
                onIonChange={handleSearch}
              />
            </IonItem>

            {/* Lista con tarjetas */}
            <IonList>
              {usuarios.map((u) => (
                <IonCard key={u.id_usuario}>
                  <IonCardHeader>
                    <IonCardTitle>{u.nombre}</IonCardTitle>
                    <IonCardSubtitle>{u.email}</IonCardSubtitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <p>
                      <strong>Rol:</strong> {u.rol}
                    </p>
                    <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                      <IonButton
                        expand="block"
                        color="warning"
                        onClick={() => handleEdit(u)}
                      >
                        Editar
                      </IonButton>
                      <IonButton
                        expand="block"
                        color="danger"
                        onClick={() =>
                          setConfirmarBorrar({ show: true, id: u.id_usuario })
                        }
                      >
                        Eliminar
                      </IonButton>
                    </div>
                  </IonCardContent>
                </IonCard>
              ))}
            </IonList>
          </>
        )}

        {/* Alerta de mensajes generales */}
        <IonAlert
          isOpen={alerta.show}
          onDidDismiss={() => setAlerta({ ...alerta, show: false })}
          header="Mensaje"
          message={alerta.message}
          buttons={["OK"]}
        />

        {/* Confirmación de eliminación */}
        <IonAlert
          isOpen={confirmarBorrar.show}
          header="Confirmar eliminación"
          message="¿Estás seguro de que deseas eliminar este usuario?"
          buttons={[
            {
              text: "Cancelar",
              role: "cancel",
              handler: () => setConfirmarBorrar({ show: false, id: null }),
            },
            {
              text: "Eliminar",
              role: "confirm",
              handler: async () => {
                if (confirmarBorrar.id) await handleDelete(confirmarBorrar.id);
                setConfirmarBorrar({ show: false, id: null });
              },
            },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Usuarios;
