import type { ReactNode } from 'react'; 
import { NavLink } from 'react-router-dom'; 
import { BookOpen, Apple, User, LogOut } from 'lucide-react'; 
import { useAuth } from '../context/AuthContext'; 

export function Layout({ children } : { children: ReactNode }) {
     const { logout } = useAuth(); 

     const linkClass = ({ isActive }:{ isActive : boolean }) => 
        `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${ isActive 
            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
            : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
        }`; 

        return (
            <div className='min-h-screen bg-slate-950 text-white flex flex-col'>
                <header className='border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10 backdrop-blur'>
                    <div className='max-w-4xl mx-auto px-4 h-16 flex items-center justify-between'>
                        <span className='text-xl font-bold text-emerald-400 tracking-tight'>FitFree</span>

                        <nav className='flex items-center gap-1 sm:gap-2'>
                            <NavLink to="/diario" className={linkClass}>
                                <BookOpen className='w-4 h-4' />
                                <span>Diario</span>
                            </NavLink>
                            <NavLink to="/alimentos" className={linkClass}>
                                <BookOpen className='w-4 h-4' />
                                <span>Alimentos</span>
                            </NavLink>
                            <NavLink to="/perfil" className={linkClass}>
                                <BookOpen className='w-4 h-4' />
                                <span>Perfil</span>
                            </NavLink>
                        </nav>

                        <button
                            onClick={logout}
                            title='Cerrar sesión'
                            className='flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-slate-800 transition cursor-pointer'>
                                <LogOut className='w-4 h-4' />
                                <span className='hidden sm:inline'>Salir</span>
                        </button>
                    </div>
                </header>

                <main className=' flex-1 maw-w-4xl w-full mx-auto p-4 sm:p-6'>
                    {children}
                </main>
            </div>
        );
}