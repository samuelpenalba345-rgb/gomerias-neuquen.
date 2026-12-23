import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Search, Store, Wrench, MapPin, Phone,
  LogIn, LogOut, UserPlus, Truck, RefreshCw
} from "lucide-react";
import { supabase } from "./src/supabase.js";
import "./style.css";

function App() {
  const [session, setSession] = useState(null);
  const [gomerias, setGomerias] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [modo, setModo] = useState("buscar");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [descripcion, setDescripcion] = useState("");

  async function cargarGomerias() {
    setCargando(true);

    const { data, error } = await supabase
      .from("gomerias")
      .select("*")
      .eq("activo", true)
      .order("nombre");

    if (error) {
      setMensaje("No se pudieron cargar las gomerías.");
    } else {
      setGomerias(data || []);
    }

    setCargando(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

    cargarGomerias();

    return () => listener.subscription.unsubscribe();
  }, []);

  async function acceder(e) {
    e.preventDefault();
    setCargando(true);
    setMensaje("");

    const { error } = modo === "registro"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({
          email, password
        });

    setCargando(false);

    if (error) {
      setMensaje(error.message);
    } else if (modo === "registro") {
      setMensaje("Cuenta creada. Revisá tu correo si solicita confirmación.");
    } else {
      setMensaje("Sesión iniciada correctamente.");
      setModo("buscar");
    }
  }

  async function registrarGomeria(e) {
    e.preventDefault();

    if (!session) {
      setMensaje("Primero iniciá sesión.");
      return;
    }

    setCargando(true);
    setMensaje("");

    const { error } = await supabase
      .from("gomerias")
      .insert({
        usuario_id: session.user.id,
        nombre,
        telefono,
        direccion,
        descripcion,
        ciudad: "Neuquén",
        activo: false
      });

    setCargando(false);

    if (error) {
      setMensaje("Error al registrar: " + error.message);
    } else {
      setMensaje("¡Gomería registrada! Está pendiente de aprobación.");
      setNombre("");
      setTelefono("");
      setDireccion("");
      setDescripcion("");
      setModo("buscar");
    }
  }

  async function salir() {
    await supabase.auth.signOut();
    setMensaje("Sesión cerrada.");
  }

  const resultados = gomerias.filter(g =>
    (g.nombre || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (g.direccion || "").toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <>
      <header>
        <div style={{fontSize:35}}>🚗</div>
        <h1>GOMERÍAS NEUQUÉN</h1>
        <p>Todas las gomerías en un solo lugar</p>
      </header>

      <main>
        <section className="card">
          <h2>¿Necesitás una gomería?</h2>
          <p>Encontrá servicios de neumáticos en Neuquén capital.</p>

          <button onClick={() => {
            setModo("buscar");
            cargarGomerias();
          }}>
            <Search size={18} /> Buscar gomerías
          </button>
        </section>

        <section className="card">
          <h2><Truck size={22} /> Auxilio de gomería</h2>
          <p>Contactá una gomería para consultar por auxilio a domicilio.</p>
          <button onClick={() => {
            setBusqueda("");
            setModo("buscar");
            document.getElementById("listado")?.scrollIntoView();
          }}>
            Encontrar auxilio
          </button>
        </section>

        <section className="card">
          <h2><Store size={22} /> ¿Tenés una gomería?</h2>
          <p>Registrá tu negocio y conseguí nuevos clientes.</p>
          <button onClick={() => setModo("negocio")}>
            Registrar mi gomería
          </button>
        </section>

        {mensaje && (
          <section className="card">
            {mensaje}
          </section>
        )}

        {modo === "login" || modo === "registro" ? (
          <section className="card">
            <h2>{modo === "registro" ? "Crear cuenta" : "Iniciar sesión"}</h2>
            <form onSubmit={acceder}>
              <label>Correo electrónico</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <label>Contraseña</label>
              <input
                type="password"
                minLength="6"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              <button disabled={cargando}>
                {cargando ? "Procesando..." : "Continuar"}
              </button>
            </form>
            <button onClick={() => setModo(
              modo === "registro" ? "login" : "registro"
            )}>
              {modo === "registro"
                ? "Ya tengo cuenta"
                : "Crear una cuenta"}
            </button>
          </section>
        ) : null}

        {modo === "negocio" && (
          <section className="card">
            <h2>Registrar mi gomería</h2>

            {!session ? (
              <>
                <p>Necesitás una cuenta para publicar tu negocio.</p>
                <button onClick={() => setModo("registro")}>
                  <UserPlus size={18} /> Crear cuenta
                </button>
                <button onClick={() => setModo("login")}>
                  <LogIn size={18} /> Ya tengo cuenta
                </button>
              </>
            ) : (
              <form onSubmit={registrarGomeria}>
                <label>Nombre de la gomería</label>
                <input value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  required />

                <label>Teléfono o WhatsApp</label>
                <input value={telefono}
                  onChange={e => setTelefono(e.target.value)}
                  required />

                <label>Dirección</label>
                <input value={direccion}
                  onChange={e => setDireccion(e.target.value)}
                  required />

                <label>Servicios que ofrecés</label>
                <textarea value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  placeholder="Parches, balanceo, auxilio, neumáticos..."
                />

                <button disabled={cargando}>
                  {cargando ? "Guardando..." : "Registrar gomería"}
                </button>
              </form>
            )}
          </section>
        )}

        <section className="card" id="listado">
          <h2><Wrench size={22} /> Gomerías disponibles</h2>

          <input
            placeholder="Buscar por nombre o dirección..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />

          <button onClick={cargarGomerias}>
            <RefreshCw size={17} /> Actualizar
          </button>

          {cargando && <p>Cargando...</p>}

          {!cargando && resultados.length === 0 && (
            <p>Todavía no hay gomerías publicadas. ¡Pronto habrá novedades!</p>
          )}

          {resultados.map(g => (
            <div className="card" key={g.id}>
              <h3>{g.nombre}</h3>
              <p><MapPin size={16} /> {g.direccion}</p>
              <p>{g.descripcion}</p>
              <a href={
                "https://wa.me/" + (g.telefono || "").replace(/\D/g, "")
              } target="_blank" rel="noreferrer">
                <Phone size={17} /> Contactar por WhatsApp
              </a>
            </div>
          ))}
        </section>

        <section className="card">
          {session ? (
            <>
              <p>Sesión: {session.user.email}</p>
              <button onClick={salir}>
                <LogOut size={18} /> Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setModo("login")}>
                <LogIn size={18} /> Iniciar sesión
              </button>
              <button onClick={() => setModo("registro")}>
                <UserPlus size={18} /> Registrarse
              </button>
            </>
          )}
        </section>
      </main>

      <footer>
        Gomerías Neuquén © 2026
        <p>Todos los servicios de gomería en un solo lugar.</p>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
