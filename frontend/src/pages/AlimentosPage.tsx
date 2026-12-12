import { useEffect, useState, type FormEvent } from "react";
import { Plus, Search } from 'lucide-react'; 
import api from "../api/client";
import type { Alimento } from '../types/api'; 

export function AlimentosPage() {
    const [alimentos, setAlimentos] = useState<Alimento[]>([]); 
    const [busqueda, setBusqueda] = useState(''); 
    const [mostrarForm, setMostrarForm] = useState(false); 
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState(''); 

    // Campos del formulario nuevo alimento (por 100g)
    const [nombre, setNombre] = useState(''); 
    const [marca, setMarca] = useState(''); 
    const [calorias, setCalorias] = useState(''); 
    const [proteinas, setProteinas] = useState(''); 
    const [carbohidratos, setCarbohidratos] = useState(''); 
    const [grasas, setGrasas] = useState(''); 

    const cargarAlimentos = async (query = '') => {
        try {
            setLoading(true); 
            const { data } = await api.get('/alimentos/', {
                params: query ? { search : query } : {},
            }); 
            // Soporta respuesta directa en array o paginada de DRF
            setAlimentos(Array.isArray(data) ? data : data.results ?? []); 
        } catch {
            setError('No se pudieron cargar los alimentos.'); 
        } finally {
            setLoading(false); 
        }
    }; 

    useEffect(() => {
        const timer = setTimeout(() => {
            cargarAlimentos(busqueda); 
        }, 250);
        return () => clearTimeout(timer); 
    }, [busqueda]); 

    const handleCrear = async (e: FormEvent) => {
        e.preventDefault(); 
        setError(''); 

        try {
            await api.post('/alimentos/', {
                nombre,
                marca: marca.trim() || null,
                calorias: Number(calorias),
                proteinas: Number(proteinas),
                carbohidratos: Number(carbohidratos), 
                grasas: Number(grasas),
            }); 

            //Limpiar formulario y recargar lista
            setNombre(''); 
            setMarca(''); 
            setCalorias(''); 
            setProteinas(''); 
            setCarbohidratos(''); 
            setGrasas('');
            setMostrarForm(false); 
            cargarAlimentos(busqueda); 
        } catch (err: any) {
            const detalle = err.response?.data
            ? JSON.stringify(err.response.data)
            : err.message;
            setError(`Detalle: ${detalle}`); 
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Alimentos</h1>
                    <p className="text-sm text-slate-400">Valores Nutricionales por cada 100 g</p>
                </div>

                <button
                    onClick={() => setMostrarForm(!mostrarForm)}
                    className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    <span>{mostrarForm ? 'Cancelar' : 'Nuevo Alimento'}</span>
                </button>
            </div>

            {error && (
                <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-sm">
                    {error}
                </div>
            )}

            {mostrarForm && (
                <form
                    onSubmit={handleCrear}
                    className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4"
                >
                    <h2 className="font-semibold text-emerald-400">Añadir alimento (por 100g)</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Nombre *</label>
                            <input 
                                type="text"
                                required
                                placeholder="Ej. Pechuga de pollo"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm"
                                 />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Calorías (kcal) *</label>
                            <input 
                                type="number"
                                step="0.1"
                                min="0"
                                required
                                value={calorias}
                                onChange={(e) => setCalorias(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm" 
                                />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Proteinas (g) *</label>
                            <input 
                                type="number"
                                step="0.1"
                                min="0"
                                required
                                value={proteinas}
                                onChange={(e) => setProteinas(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm" 
                                />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Carbohidratos (g) *</label>
                            <input 
                                type="number"
                                step="0.1"
                                min="0"
                                required
                                value={carbohidratos}
                                onChange={(e) => setCarbohidratos(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm" 
                                />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Grasas (g) *</label>
                            <input 
                                type="number"
                                step="0.1"
                                min="0"
                                required
                                value={grasas}
                                onChange={(e) => setGrasas(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm" 
                                />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
                            >
                                Guardar alimento
                        </button>
                    </div>
                </form>
            )}

            {/* Buscador */}
            <div className="relative">
                <Search className="w-4 h-44 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"/>
                <input 
                    type="text"
                    placeholder="Buscar alimento por nombre o marca..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm" 
                    />
            </div>

            {/*Lista de alimentos*/}
            {loading ? (
                <p className="text-slate-400 text-sm">Cargando alimentos...</p> 
            ) : alimentos.length === 0 ? (
                <div className="p-8 rounded-xl bg-slate-900/50 border border-slate-800 text-center text-slate-400 text-sm">
                    No hay alimentos registrados todavía. Pulsa «Nuevo alimento» para añadir el primero.
                </div>
            ) : (
                <div className="grid gap-3">
                    {alimentos.map((item) => (
                        <div
                            key={item.id}
                            className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2
                            ">
                                <div>
                                    <h3 className="font-semibold text-white">
                                        {item.nombre}{' '}
                                        {item.marca && (
                                            <span className="text-xs font-normal text-slate-400">({item.marca})</span>
                                        )}
                                    </h3>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        P: <span className=" text-slate-200">{item.proteinas}g</span> · C:{' '}
                                        <span className=" text-slate-200">{item.carbohidratos}g</span> · G:{' '}
                                        <span className=" text-slate-200">{item.grasas}g</span>
                                    </p>
                                </div>
                                <div className=" text-sm font-bold text-emerald-400">
                                    {item.calorias} kcal
                                </div>
                            </div>
                    ))}
                </div>
            )}
        </div>
    );
}