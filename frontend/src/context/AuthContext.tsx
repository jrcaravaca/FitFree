import { createContext, useContext, useState, type ReactNode } from "react";
import api from '../api/client'; 
import type { AuthTokens } from "../types/api";

interface AuthContextType {
    isAuthenticated: boolean; 
    login: (username: string, password:string) => Promise<void>; 
    register: (username:string, email:string, password:string) => Promise<void>; 
    logout: () => void; 
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode}) {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
        () => Boolean(localStorage.getItem('access_token'))
    );

    const login = async (username: string, password: string) => {
        const { data } = await api.post<AuthTokens>('/token/', {
            username,
            password
        }); 
        localStorage.setItem('access_token', data.access); 
        localStorage.setItem('refresh_token', data.refresh); 
        setIsAuthenticated(true);
    };

    const register = async (username: string, email: string, password: string) => {
        await api.post('/usuarios/registro/', {
            username,
            email,
            password,
        }); 
        // Iniciamos sesión automáticamente tras crear la cuenta
        await login(username, password); 
    }; 

    const logout = () => {
        localStorage.removeItem('access_token'); 
        localStorage.removeItem('refresh_token'); 
        setIsAuthenticated(false); 
    }; 

    return(
        <AuthContext.Provider value={{ isAuthenticated, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext); 
    if (!context) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider'); 
    }; 
    return context; 
}