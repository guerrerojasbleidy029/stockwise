import { Redirect, Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';

/* Páginas principales */
import Login from "./pages/Login";
import Home from "./pages/Home";

/* Módulos */
import Usuarios from "./pages/modulos/Usuarios";
import Productos from "./pages/modulos/Productos";
import Categorias from "./pages/modulos/Categorias";
import Proveedores from "./pages/modulos/Proveedores";
import Bodegas from "./pages/modulos/Bodegas";
import Inventario from "./pages/modulos/Inventario";
import Movimientos from "./pages/modulos/Movimientos";
import Alertas from "./pages/modulos/Alertas";

/* CSS */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import './theme/variables.css';


setupIonicReact();

const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <IonRouterOutlet>
        {/* Página de Login */}
        <Route exact path="/login" component={Login} />

        {/* Página principal */}
        <Route
          exact
          path="/Home"
          render={() =>
            isAuthenticated() ? <Home /> : <Redirect to="/login" />
          }
        />

        {/* Rutas internas con layout Home */}
        <Route path="/usuarios" render={() => isAuthenticated() ? <Home><Usuarios /></Home> : <Redirect to="/login" />} />
        <Route path="/productos" render={() => isAuthenticated() ? <Home><Productos /></Home> : <Redirect to="/login" />} />
        <Route path="/categorias" render={() => isAuthenticated() ? <Home><Categorias /></Home> : <Redirect to="/login" />} />
        <Route path="/proveedores" render={() => isAuthenticated() ? <Home><Proveedores /></Home> : <Redirect to="/login" />} />
        <Route path="/bodegas" render={() => isAuthenticated() ? <Home><Bodegas /></Home> : <Redirect to="/login" />} />
        <Route path="/inventario" render={() => isAuthenticated() ? <Home><Inventario /></Home> : <Redirect to="/login" />} />
        <Route path="/movimientos" render={() => isAuthenticated() ? <Home><Movimientos /></Home> : <Redirect to="/login" />} />
        <Route path="/alertas" render={() => isAuthenticated() ? <Home><Alertas /></Home> : <Redirect to="/login" />} />

        {/* Redirección raíz */}
        <Redirect exact from="/" to="/login" />
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;
