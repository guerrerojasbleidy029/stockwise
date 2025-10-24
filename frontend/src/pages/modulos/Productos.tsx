import React, { useEffect, useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonModal,
  IonCard,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonList,
  IonAlert,
  IonImg,
} from "@ionic/react";
import axios from "axios";
import "./Productos.css";

interface Producto {
  id_producto?: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria_id: number;
  unidad_medida: string;
  stock_minimo: number;
  estado: string;
  precio_venta: number;
  fecha_vencimiento: string;
  stock_max: number;
  marca: string;
  imagen: string;
}

interface Categoria {
  id_categoria: number;
  nombre: string;
}

interface UploadResponse {
  imageUrl: string;
}

const Productos: React.FC = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  const [alert, setAlert] = useState<{ show: boolean; message: string }>({
    show: false,
    message: "",
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string>("");

  const [nuevoProducto, setNuevoProducto] = useState<Producto>({
    codigo: "",
    nombre: "",
    descripcion: "",
    categoria_id: 0,
    unidad_medida: "",
    stock_minimo: 0,
    estado: "activo",
    precio_venta: 0,
    fecha_vencimiento: "",
    stock_max: 0,
    marca: "",
    imagen: "",
  });

  useEffect(() => {
    obtenerProductos();
    obtenerCategorias();
  }, []);

  const obtenerProductos = async () => {
    try {
      const res = await axios.get<Producto[]>("http://localhost:5000/api/productos");
      setProductos(res.data);
    } catch (error) {
      console.error("Error al obtener productos:", error);
    }
  };

  const obtenerCategorias = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/categorias");
      setCategorias(res.data as Categoria[]);
    } catch (error) {
      console.error("Error al obtener categorías:", error);
    }
  };

  // Subir imagen antes de guardar el producto
    const subirImagen = async (): Promise<string> => {
       if (!selectedImage) return nuevoProducto.imagen;
        const formData = new FormData();
        formData.append("imagen", selectedImage);

        const res = await axios.post<UploadResponse>(
        "http://localhost:5000/api/upload", // ✅ ruta correcta
         formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );

    const data = res.data as { imageUrl: string };
    return `http://localhost:5000${data.imageUrl}`; // 🔹 devolvemos URL completa
    };


  const guardarProducto = async () => {
    if (!nuevoProducto.nombre || !nuevoProducto.codigo || !nuevoProducto.categoria_id) {
      setAlert({ show: true, message: "Por favor completa todos los campos obligatorios" });
      return;
    }

    try {
      const imageUrl = await subirImagen();
      const productoFinal = { ...nuevoProducto, imagen: imageUrl };

      if (editingProduct) {
        await axios.put(
          `http://localhost:5000/api/productos/${editingProduct.id_producto}`,
          productoFinal
        );
        setAlert({ show: true, message: "Producto actualizado correctamente" });
      } else {
        await axios.post("http://localhost:5000/api/productos", productoFinal);
        setAlert({ show: true, message: "Producto agregado correctamente" });
      }

      setShowModal(false);
      obtenerProductos();
      resetForm();
    } catch (error) {
      console.error("Error al guardar producto:", error);
      setAlert({ show: true, message: "Error al guardar producto" });
    }
  };

  const resetForm = () => {
    setNuevoProducto({
      codigo: "",
      nombre: "",
      descripcion: "",
      categoria_id: 0,
      unidad_medida: "",
      stock_minimo: 0,
      estado: "activo",
      precio_venta: 0,
      fecha_vencimiento: "",
      stock_max: 0,
      marca: "",
      imagen: "",
    });
    setSelectedImage(null);
    setPreviewImage("");
    setEditingProduct(null);
  };

  const editarProducto = (producto: Producto) => {
    setEditingProduct(producto);
    setNuevoProducto(producto);
    setPreviewImage(`http://localhost:5000${producto.imagen}`);
    setShowModal(true);
  };

  const eliminarProducto = async (id: number) => {
    try {
      await axios.delete(`http://localhost:5000/api/productos/${id}`);
      setAlert({ show: true, message: "Producto eliminado correctamente" });
      obtenerProductos();
    } catch (error) {
      console.error("Error al eliminar producto:", error);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Gestión de Productos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonButton expand="block" onClick={() => setShowModal(true)}>
          Agregar Producto
        </IonButton>

        <IonList>
          {productos.map((producto) => (
            <IonItem key={producto.id_producto}>
              <IonLabel>
                <h2>{producto.nombre}</h2>
                <p>Código: {producto.codigo}</p>
                <p>Precio: ${producto.precio_venta}</p>
                <p>Marca: {producto.marca}</p>
                <p>Stock: {producto.stock_minimo} / {producto.stock_max}</p>
                <p>Estado: {producto.estado}</p>
              </IonLabel>
              {producto.imagen && (
                <IonImg
                  src={
                    producto.imagen?.startsWith("http")
                    ? producto.imagen
                     : `http://localhost:5000${producto.imagen.startsWith("/") ? producto.imagen : "/" + producto.imagen}`
                  }
                  alt={producto.nombre}
                  className="producto-imagen"
                />
              )}
              <IonButton color="warning" onClick={() => editarProducto(producto)}>
                Editar
              </IonButton>
              <IonButton color="danger" onClick={() => eliminarProducto(producto.id_producto!)}>
                Eliminar
              </IonButton>
            </IonItem>
          ))}
        </IonList>

        {/*  Modal con selector de imagen */}
        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
          <IonHeader>
            <IonToolbar color="primary">
              <IonTitle>{editingProduct ? "Editar Producto" : "Nuevo Producto"}</IonTitle>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding" scrollY={true}>
            <IonCard>
              <IonCardContent>
                <IonItem>
                  <IonLabel>Imagen</IonLabel>
                  <input type="file" accept="image/*" onChange={handleImageChange} />
                </IonItem>

                {previewImage && (
                  <IonImg
                    src={previewImage}
                    style={{
                      width: "20%",
                      height: "20px",
                      objectFit: "contain",
                      borderRadius: "5px",
                      marginTop: "5px",
                    }}
                  />
                )}

                {[ 
                  { label: "Código", key: "codigo" },
                  { label: "Nombre", key: "nombre" },
                  { label: "Descripción", key: "descripcion" },
                  { label: "Unidad de medida", key: "unidad_medida" },
                  { label: "Marca", key: "marca" },
                ].map(({ label, key }) => (
                  <IonItem key={key}>
                    <IonLabel position="floating">{label}</IonLabel>
                    <IonInput
                      value={(nuevoProducto as any)[key]}
                      onIonChange={(e) =>
                        setNuevoProducto({ ...nuevoProducto, [key]: e.detail.value! })
                      }
                    />
                  </IonItem>
                ))}

                <IonItem>
                  <IonLabel>Categoría</IonLabel>
                  <IonSelect
                    value={nuevoProducto.categoria_id}
                    onIonChange={(e) =>
                      setNuevoProducto({ ...nuevoProducto, categoria_id: e.detail.value! })
                    }
                  >
                    {categorias.map((cat) => (
                      <IonSelectOption key={cat.id_categoria} value={cat.id_categoria}>
                        {cat.nombre}
                      </IonSelectOption>
                    ))}
                  </IonSelect>
                </IonItem>

                <IonItem>
                  <IonLabel position="floating">Stock mínimo</IonLabel>
                  <IonInput
                    type="number"
                    value={nuevoProducto.stock_minimo}
                    onIonChange={(e) =>
                      setNuevoProducto({
                        ...nuevoProducto,
                        stock_minimo: parseInt(e.detail.value!, 10),
                      })
                    }
                  />
                </IonItem>

                <IonItem>
                  <IonLabel position="floating">Stock máximo</IonLabel>
                  <IonInput
                    type="number"
                    value={nuevoProducto.stock_max}
                    onIonChange={(e) =>
                      setNuevoProducto({
                        ...nuevoProducto,
                        stock_max: parseInt(e.detail.value!, 10),
                      })
                    }
                  />
                </IonItem>

                <IonItem>
                  <IonLabel position="floating">Precio de venta</IonLabel>
                  <IonInput
                    type="number"
                    value={nuevoProducto.precio_venta}
                    onIonChange={(e) =>
                      setNuevoProducto({
                        ...nuevoProducto,
                        precio_venta: parseFloat(e.detail.value!),
                      })
                    }
                  />
                </IonItem>

                <IonItem>
                  <IonLabel position="floating">Fecha de vencimiento</IonLabel>
                  <IonInput
                    type="date"
                    value={nuevoProducto.fecha_vencimiento}
                    onIonChange={(e) =>
                      setNuevoProducto({
                        ...nuevoProducto,
                        fecha_vencimiento: e.detail.value!,
                      })
                    }
                  />
                </IonItem>

                <IonItem>
                  <IonLabel>Estado</IonLabel>
                  <IonSelect
                    value={nuevoProducto.estado}
                    onIonChange={(e) =>
                      setNuevoProducto({ ...nuevoProducto, estado: e.detail.value! })
                    }
                  >
                    <IonSelectOption value="activo">Activo</IonSelectOption>
                    <IonSelectOption value="inactivo">Inactivo</IonSelectOption>
                  </IonSelect>
                </IonItem>

                <div className="ion-padding-top">
                  <IonButton expand="block" color="success" onClick={guardarProducto}>
                    Guardar
                  </IonButton>
                  <IonButton expand="block" color="medium" onClick={() => setShowModal(false)}>
                    Cancelar
                  </IonButton>
                </div>
              </IonCardContent>
            </IonCard>
          </IonContent>
        </IonModal>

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

export default Productos;
