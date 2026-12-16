import { useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'; 
import api from "../api/client";
import type { Alimento, Macros, RegistroComida } from '../types/api'; 

const COMIDAS = [
    { key: 'DESAYUNO', label: 'Desayuno' },
    { key: 'SNACK', label: 'Snack' },
    { key: 'COMIDA', label: 'Comida' },
    { key: 'MERIENDA', label: 'Merienda' },
    { key: 'CENA', label: 'Cena' },
]

function obtenerFechaHoy(): string {
    const hoy = new Date(); 
    const offset = hoy.getTimezoneOffset() * 60000; 
    return new Date(hoy.getTime() - offset).toISOString().split('T')[0]; 
}

function sumarDias(fechaStr: string, dias: number): string {
    const [y, m, d] = fechaStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + dias)); 
    return dt.toISOString().split('T')[0];
}

export function DiarioPage() {
    const [fecha, setFecha] = useState<string>(obtenerFechaHoy()); 
    const [registros, setRegistros] = useState<RegistroComida[]>([]); 
    const [alimentos, setAlimentos] = useState<Alimento[]>([]); 
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState(''); 

    // Estado para añadir alimento a una sola comida concreta
    const [comidaActiva, setComidaActiva] = useState<string | null>(null); 
    const [busquedaAlimento, setBusquedaAlimento] = useState(''); 
    const [alimentoSeleccionadoId, setAlimentoSeleccionadoId] = useState<number | ''>(''); 
    const [gramos, setGramos] = useState('100'); 
    const [guardando, setGuardando] = useState(false); 

    const cargarRegistros = async (fechaConsulta: string) => {
        try {
            setLoading(true); 
            const { data } = await api.get('/registros/', {
                params: { fecha: fechaConsulta },
            });
            const lista: RegistroComida[] = Array.isArray(data) ? data : data.results ?? [];
            // Filtro adicional en cliente por si el backend devuelve varios días
            setRegistros(lista.filter((r) => r.fecha === fechaConsulta));
        } catch {
            setError('No se pudieron cargar los registros del día'); 
        } finally {
            setLoading(false);
        }
    }; 

    const cargarAlimentos = async () => {
        try {
            const { data } = await api.get('/alimentos/'); 
            setAlimentos(Array.isArray(data) ? data: data.results ?? [] ); 
        } catch {
            // Se muestra vacío si no hay alimentos
        }
    }; 

    useEffect(() => {
        cargarAlimentos();
    },[]); 

    useEffect(() => {
        setComidaActiva(null);
        cargarRegistros(fecha);
    },[fecha]);
    
    //Totales acumulados todo el día
    const totalesDia: Macros = registros.reduce(
        (acc, reg) => ({
            calorias: acc.calorias + Number(reg.totales_comida?.calorias || 0), 
            proteinas: acc.proteinas + Number(reg.totales_comida?.proteinas || 0),
            carbohidratos: acc.carbohidratos + Number(reg.totales_comida?.carbohidratos || 0),
            grasas: acc.grasas + Number(reg.totales_comida?.grasas ||0),
        }),
        { calorias: 0, proteinas: 0, carbohidratos: 0, grasas: 0 }
    );

    //Objetivo provisional hasta conectar PerfilPage con la API
    const objetivo: Macros = {
        calorias: 2200,
        proteinas: 160,
        carbohidratos: 220,
        grasas: 70,
    }
    
    const caloriasRestantes = Math.round(objetivo.calorias - totalesDia.calorias)

    const alimentosFiltrados = alimentos.filter((a) => 
        `${a.nombre} ${a.marca ?? ''}`.toLowerCase().includes(busquedaAlimento.toLowerCase())
    ); 

    const abrirSelector = ( comidaKey: string ) => {
        if (comidaActiva === comidaKey) {
            setComidaActiva(null); 
            return; 
        }
        setComidaActiva(comidaKey);
        setBusquedaAlimento('');
        setAlimentoSeleccionadoId(alimentos[0]?.id ?? ''); 
        setGramos('100'); 
        setError(''); 
    }; 

    const handleAgregarItem = async (e: FormEvent, comidaKey: string) => {
        e.preventDefault(); 
        if (!alimentoSeleccionadoId) return; 

        setGuardando(true); 
        setError(''); 

        try {
            //1. Buscar si ya existe el Registro (fecha + comida); si no, crearlo
            let registro = registros.find((r) => r.comida === comidaKey); 
            if (!registro) {
                const res = await api.post<RegistroComida>('/registros/', {
                    fecha, 
                    comida: comidaKey,
                }); 
                registro = res.data; 
            }

            // 2. Añadir el alimento consumido a ese Registro
            await api.post('/registros/item/', {
                registro: registro.id,
                alimento: Number(alimentoSeleccionadoId),
                cantidad_gramos: Number(gramos),
            }); 

            setComidaActiva(null); 
            await cargarRegistros(fecha); 
        } catch (err: any) {
            const detalle = err.response?.data
            ? JSON.stringify(err.response.data)
            : 'No se pudo añadir el alimento.';
            setError(`Error: ${detalle}`); 
        } finally {
            setGuardando(false);
        }
    }; 

    const handleEliminarItem = async (itemID: number) => {
        try {
            await api.delete(`/registros/item/${itemID}/`); 
            await cargarRegistros(fecha);
        } catch {
            setError('No se pudo eliminar el alimento.'); 
        }
    };

    return (
        <div className="space-y-6">
            {/*Cabecera y selector de fecha */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Diario Nutricional</h1>
                    <p className="text-sm text-slate-400">Registra tus comidas y controla tus macros</p>
                </div>

                <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl p-1.5 self-start">
                    <button 
                        type="button"
                        onClick={() => setFecha(sumarDias(fecha, -1))}
                        className="p-2 rounded-lg texlt-slate-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                        title="Día anterior"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <input 
                        type="date"
                        value={fecha}
                        onChange={(e) => e.target.value && setFecha(e.target.value)}
                        className="bg-transparent text-sm font-medium text-white px-2 focus:outline-none [color-scheme:dark]"                    
                    />
                    <button 
                        type="button"
                        onClick={() => setFecha(sumarDias(fecha, 1))}
                        className="p-2 rounded-lg texlt-slate-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                        title="Día siguiente"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {error && (
                <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-sm">
                    {error}
                </div>
            )}

            {/* Resumen macros del día */}
            <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-4">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-xs text-zinc-400">Calorías del día</p>
                        <p className="text-2xl font.bold text-white mt-0.5">
                            <span className="text-orange-400">{Math.round(totalesDia.calorias)}</span>
                            <span className="text-sm font-normal text-zinc-400"> / {objetivo.calorias} kcal</span>
                        </p>
                    </div>

                    <div className="text-right">
                        <p className="text-xs text-zinc-400">Restantes</p>
                        <p 
                            className={`text-lg font-bold ${caloriasRestantes >= 0 ? 'text-zinc-200' : 'text-red-400'}`}
                        >
                            {caloriasRestantes >= 0
                              ? `${caloriasRestantes} kcal`
                              : `+${Math.abs(caloriasRestantes)}`}
                        </p>
                    </div>
                </div>

                {/* Barra de progreso */}
                <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                        className={`h-full transition-all ${
                            caloriasRestantes >= 0 ? 'bg-orange-500' : 'bg-red-500'
                        }`}
                        style={{
                            width: `${Math.min(100, (totalesDia.calorias / objetivo.calorias) * 100)}%`
                        }}
                    />
                </div>
            {/* Macros: Consumido / Objetivo */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-zinc-800/80 text-sm">
                <div>
                    <p className="text-xs text-zinc-400">Proteínas</p>
                    <p className="font-semibold text-white mt-0.5">
                        {totalesDia.proteinas.toFixed(0)}
                        <span className="text-xs font-normal text-zinc-400">/ {objetivo.proteinas}</span>
                    </p>
                </div>
                <div>
                    <p className="text-xs text-zinc-400">Carbohidratos</p>
                    <p className="font-semibold text-white mt-0.5">
                        {totalesDia.carbohidratos.toFixed(0)}
                        <span className="text-xs font-normal text-zinc-400">/ {objetivo.carbohidratos}</span>
                    </p>
                </div>
                <div>
                    <p className="text-xs text-zinc-400">Grasas</p>
                    <p className="font-semibold text-white mt-0.5">
                        {totalesDia.grasas.toFixed(0)}
                        <span className="text-xs font-normal text-zinc-400">/ {objetivo.grasas}</span>
                    </p>
                </div>
            </div>
            </div>
            {/* Bloques por comida */}
            {loading ? (
                <p className="text-slate-400 text-sm">Cargando diario...</p>
            ) : (
                <div className="space-y-4">
                    {COMIDAS.map(({ key, label }) => {
                        const registro = registros.find((r) => r.comida === key);
                        const items = registro?.alimentos_consumidos ?? []; 
                        const kcalComida = Math.round(Number(registro?.totales_comida?.calorias || 0));

                        return(
                            <section
                                key={key}
                                className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden"
                            >
                                <div className="px-4 py-3 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between">
                                    <div>
                                        <h2 className="font-semibold text-white">{label}</h2>
                                        {items.length > 0 && (
                                            <p className="text-xs text-slate-400">
                                                {kcalComida} kcal · P: {Number(registro?.totales_comida?.proteinas || 0).toFixed(1)}g · C: {''}
                                                {Number(registro?.totales_comida?.carbohidratos || 0).toFixed(1)}g ·G:{''}
                                                {Number(registro?.totales_comida?.grasas || 0).toFixed(1)}g
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => abrirSelector(key)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500/15 hoveer:bg-orange-500/25 text-orange-400
                                                    text-xs font-semibold transition cursor-pointer"   
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Añadir</span>
                                    </button>
                                </div>
                                {/* Formulario desplegable para añadir alimento */}
                                {comidaActiva === key && (
                                    <form
                                     onSubmit={(e) => handleAgregarItem(e, key)}
                                     className="p-4 bg-zinc-950/70 border-b border-zinc-800 space-y-3"
                                    >
                                        {alimentos.length === 0 ? (
                                            <p className="text-xs text-amber-400">
                                                No tienes alimentos creados aún. Ve a la pestaña «Alimentos» para añadir algunos primero.
                                            </p>
                                        ) : (
                                            <>
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                    <div className="sm:col-span-2 space-y-2">
                                                        <input 
                                                            type="text"
                                                            placeholder="Filtrar alimento..."
                                                            value={busquedaAlimento}
                                                            onChange={(e) => {
                                                                setBusquedaAlimento(e.target.value);
                                                                const primero = alimentos.find((a) => 
                                                                `${a.nombre} ${a.marca ?? ''}`
                                                                .toLowerCase()
                                                                .includes(e.target.value.toLowerCase())
                                                            );
                                                            if (primero) setAlimentoSeleccionadoId(primero.id);
                                                            }}
                                                            className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-orange-500 focus:outline-none text-xs"
                                                        />
                                                        <select 
                                                            required
                                                            value={alimentoSeleccionadoId}
                                                            onChange={(e) => setAlimentoSeleccionadoId(Number(e.target.value))}
                                                            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-orange-500 focus:outline-none text-sm"
                                                        >
                                                            {alimentosFiltrados.map((a) => (
                                                                <option key={a.id} value={a.id}>
                                                                    {a.nombre} {a.marca ? `(${a.marca})` : ''} - {a.calorias} kcal/100g
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    <div>
                                                        <label className="block text-xs text-slate-400 mb-1">Gramos</label>
                                                        <input 
                                                            type="number" 
                                                            min="1"
                                                            required
                                                            value={gramos}
                                                            onChange={(e) => setGramos(e.target.value)}
                                                            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 focus:border-orange-500 focus:outline-none text-sm"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setComidaActiva(null)}
                                                        className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white cursor-pointer"
                                                    >
                                                        Cancelar        
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        disabled={guardando}
                                                        className="px-4 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-zinc-950 font-semibold text-xs transition cursor-pointer"
                                                    >
                                                        {guardando ? 'Guarldando...' : 'Guardar'}
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </form>
                                )}
                                 {/* Lista de alimentos consumidos en esta comida */}
                                 {items.length === 0 ? (
                                    <p className="px-4 py-3 texlt-xs text-slate-500">Sin alimentos registrados.</p>
                                 ) : (
                                    <ul className="divide-y divide-zinc-800/70">
                                        {items.map((item) => (
                                            <li
                                                key={item.id}
                                                className="px-4 py-3 flex items-center justify-between gap-3 text-sm"
                                            >
                                                <div>
                                                    <p className="font-medum text-slate-200">
                                                        {(item as any).nombre_alimento || `Alimento #${item.alimento}`}{' '}
                                                        <span className="text-xs text-slate-400">({item.cantidad_gramos} g)</span>
                                                    </p>
                                                    {item.macros_calculados && (
                                                        <p className="text-xs text-slate-400">
                                                            {Math.round(item.macros_calculados.calorias)} kcal · P:{' '}
                                                            {item.macros_calculados.proteinas}g · C:{' '}
                                                            {item.macros_calculados.carbohidratos}g · G:{' '}
                                                            {item.macros_calculados.grasas}g
                                                        </p>
                                                    )}
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>  handleEliminarItem(item.id)}
                                                    title="Eliminar"
                                                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-zinc-800 transition cursor-pointer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                 )}
                            </section>                            
                        );
                    })}
                </div>
            )}
        </div>
    )
}
