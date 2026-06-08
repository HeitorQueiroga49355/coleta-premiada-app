import React, { createContext, useMemo } from 'react';
import { AuthService } from '@/services/AuthService';

const makeServices = () =>
  ({
    authService: new AuthService(),
  }) as const;

type Services = ReturnType<typeof makeServices>;

export const ServicesContext = createContext<Services | null>(null);

type Props = { children: React.ReactNode };

export function ServicesProvider({ children }: Props) {
  const services = useMemo(makeServices, []);

  return (
    <ServicesContext.Provider value={services}>
      {children}
    </ServicesContext.Provider>
  );
}
