import { useState, type FormEvent } from 'react'; 
import { useNavigate } from 'react-router-dom'; 
import { useAuth } from '../context/AuthContext'; 

export function AuthPage() {
    const [isLogin, setIsLogin] = useState(true); 
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState(''); 
    const [password, setPassword] = useState('');
    const [error, setError] = useState(''); 
    const [loading, setLoading] = useState(false);
    
    const { login, register } = useAuth(); 
    const navigate = useNavigate(); 

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault(); 
        setError(''); 
        setLoading(true);

        try {
            if (isLogin) {
                await login(username, password); 
            } else {
                await register(username, email, password); 
            }
            navigate('/diario'); 
        } catch (err: any){
            if (err.response?.data) {
                const mensajes = Object.values(err.response.data).flat().join(' ');
                setError(mensajes || 'Revisa los datos introducidos.');
            } else {
                setError('No se pudo conectar con el servidor.');
            }
        } finally {
            setLoading(false)
        }
    };

    return(
        <div className='min-h-screen bg-slate-950 text-white flex items-center justify-center p-4'>
            <div className='w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl'>
                <h1 className='text-2xl font-bold text-emerald-400'>FitFree</h1>
                <p className="text-slate-400 text-sm mt-1">
                    {isLogin ? 'Inicia sesión en tu diario nutricional' : 'Crea tu cuenta gratuita'}
                </p>

                {error && (
                    <div className='mt-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-sm'>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className='mt-6 space-y-4'>
                    <div>
                        <label className='block text-sm text-slate-300 mb-1'>Usuario</label>
                        <input 
                            type="text"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className='w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:outline-none'
                             />
                    </div>

                    {!isLogin && (
                        <div>
                            <label className='block text-sm text-slate-300 mb-1'>Email (opcional)</label>
                            <input 
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className='w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:outline-none'
                                 />
                        </div>
                    )}

                    <div>
                        <label className='block text-sm text-slate-300 mb-1'>Contraseña</label>
                        <input 
                            type='password'
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className='w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:outline-none'
                             />
                    </div>

                    <button
                        type='submit'
                        disabled={loading}
                        className='w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition disabled:opacity:50 cursor-pointer'
                        >
                            {loading ? 'Cargando....' : isLogin ? 'Entrar' : 'Crear cuenta'}
                    </button>
                </form>

                <button
                    type='button'
                    onClick={() => {
                        setIsLogin(!isLogin);
                        setError('');
                    }}
                    className='mt-4 w-full text-center text-sm text-slate-400 hover:text-emerald-400 cursor-pointer'
                    >
                        {isLogin ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes una cuenta? Inicia sesión'}
                </button>
            </div>
        </div>
    );
}